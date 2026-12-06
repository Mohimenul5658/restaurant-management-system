from django.contrib import admin
from .models import Category, FoodItem, RestaurantTable, CartItem, Order, OrderItem

admin.site.register([Category, FoodItem, RestaurantTable, CartItem, Order, OrderItem])
