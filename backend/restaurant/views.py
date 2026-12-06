from decimal import Decimal
from uuid import uuid4
from django.contrib.auth import authenticate
from django.db import transaction
from django.db.models import Sum
from django.utils import timezone
from rest_framework import generics, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from .models import Category, FoodItem, RestaurantTable, CartItem, Order, OrderItem
from .serializers import (
    RegisterSerializer,
    CategorySerializer,
    FoodSerializer,
    TableSerializer,
    CartSerializer,
    OrderSerializer,
)
from .permissions import IsManager


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {
                "token": Token.objects.create(user=user).key,
                "username": user.username,
                "is_staff": user.is_staff,
            },
            status=201,
        )


@api_view(["POST"])
@permission_classes([AllowAny])
def login_view(request):
    user = authenticate(
        username=request.data.get("username"), password=request.data.get("password")
    )
    if not user:
        return Response({"detail": "Username or password is incorrect."}, status=400)
    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {"token": token.key, "username": user.username, "is_staff": user.is_staff}
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout_view(request):
    request.user.auth_token.delete()
    return Response(status=204)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategorySerializer

    def get_permissions(self):
        return (
            [IsManager()]
            if self.action in ("create", "update", "partial_update", "destroy")
            else [AllowAny()]
        )


class FoodViewSet(viewsets.ModelViewSet):
    queryset = FoodItem.objects.select_related("category").all().order_by("name")
    serializer_class = FoodSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if not (self.request.user and self.request.user.is_staff):
            qs = qs.filter(is_available=True)
        category = self.request.query_params.get("category")
        return qs.filter(category_id=category) if category else qs

    def get_permissions(self):
        return (
            [IsManager()]
            if self.action in ("create", "update", "partial_update", "destroy")
            else [AllowAny()]
        )


class TableViewSet(viewsets.ModelViewSet):
    queryset = RestaurantTable.objects.all().order_by("number")
    serializer_class = TableSerializer

    def get_permissions(self):
        return [IsManager()]


class CartView(generics.ListAPIView):
    serializer_class = CartSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(user=self.request.user).select_related(
            "food", "food__category"
        )

    def list(self, request, *args, **kwargs):
        items = list(self.get_queryset())
        subtotal = sum((x.food.price * x.quantity for x in items), Decimal("0.00"))
        return Response(
            {"items": self.get_serializer(items, many=True).data, "total": subtotal}
        )


@api_view(["POST", "PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def cart_item_view(request, food_id):
    if request.method == "DELETE":
        CartItem.objects.filter(user=request.user, food_id=food_id).delete()
        return Response(status=204)
    try:
        food = FoodItem.objects.get(pk=food_id, is_available=True)
    except FoodItem.DoesNotExist:
        return Response({"detail": "Food item is unavailable."}, status=404)
    quantity = int(request.data.get("quantity", 1))
    if quantity < 1:
        return Response({"detail": "Quantity must be at least 1."}, status=400)
    item, _ = CartItem.objects.get_or_create(
        user=request.user, food=food, defaults={"quantity": quantity}
    )
    if request.method == "POST" and item.quantity != quantity:
        item.quantity += quantity
    elif request.method == "PATCH":
        item.quantity = quantity
    item.save()
    return Response(CartSerializer(item).data)


class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = (
            Order.objects.prefetch_related("items")
            .select_related("user")
            .order_by("-created_at")
        )
        return qs if self.request.user.is_staff else qs.filter(user=self.request.user)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def checkout_view(request):
    method = request.data.get("payment_method", "cash")
    if method not in Order.PaymentMethod.values:
        return Response({"detail": "Choose cash, card or mobile_banking."}, status=400)
    items = list(CartItem.objects.filter(user=request.user).select_related("food"))
    if not items:
        return Response({"detail": "Your cart is empty."}, status=400)
    if any(not item.food.is_available for item in items):
        return Response(
            {"detail": "Remove unavailable items before checkout."}, status=400
        )
    with transaction.atomic():
        order = Order.objects.create(
            user=request.user,
            number="ORD-" + uuid4().hex[:8].upper(),
            payment_method=method,
        )
        total = Decimal("0.00")
        for item in items:
            OrderItem.objects.create(
                order=order,
                food=item.food,
                food_name=item.food.name,
                unit_price=item.food.price,
                quantity=item.quantity,
            )
            total += item.food.price * item.quantity
        order.total = total
        order.save(update_fields=["total"])
        CartItem.objects.filter(user=request.user).delete()
    return Response(OrderSerializer(order).data, status=201)


@api_view(["PATCH"])
@permission_classes([IsManager])
def order_status_view(request, pk):
    try:
        order = Order.objects.get(pk=pk)
    except Order.DoesNotExist:
        return Response({"detail": "Order not found."}, status=404)
    value = request.data.get("status")
    if value not in Order.Status.values:
        return Response({"detail": "Invalid order status."}, status=400)
    order.status = value
    if "is_paid" in request.data:
        order.is_paid = bool(request.data["is_paid"])
    order.save()
    return Response(OrderSerializer(order).data)


@api_view(["GET"])
@permission_classes([IsManager])
def dashboard_view(request):
    today = timezone.localdate()
    orders = Order.objects.all()
    return Response(
        {
            "food_items": FoodItem.objects.count(),
            "categories": Category.objects.count(),
            "customers": __import__("django.contrib.auth", fromlist=["get_user_model"])
            .get_user_model()
            .objects.filter(is_staff=False)
            .count(),
            "orders": orders.count(),
            "today_orders": orders.filter(created_at__date=today).count(),
            "sales": orders.filter(status=Order.Status.COMPLETED).aggregate(
                s=Sum("total")
            )["s"]
            or 0,
            "recent_orders": OrderSerializer(
                orders.select_related("user")
                .prefetch_related("items")
                .order_by("-created_at")[:6],
                many=True,
            ).data,
        }
    )
