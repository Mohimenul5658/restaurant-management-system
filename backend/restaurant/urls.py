from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    RegisterView,
    login_view,
    logout_view,
    CategoryViewSet,
    FoodViewSet,
    TableViewSet,
    CartView,
    cart_item_view,
    OrderListView,
    checkout_view,
    order_status_view,
    dashboard_view,
)

router = DefaultRouter()
router.register("categories", CategoryViewSet)
router.register("foods", FoodViewSet)
router.register("tables", TableViewSet)
urlpatterns = [
    path("register/", RegisterView.as_view()),
    path("login/", login_view),
    path("logout/", logout_view),
    path("cart/", CartView.as_view()),
    path("cart/<int:food_id>/", cart_item_view),
    path("orders/", OrderListView.as_view()),
    path("orders/checkout/", checkout_view),
    path("orders/<int:pk>/status/", order_status_view),
    path("dashboard/", dashboard_view),
    path("", include(router.urls)),
]
