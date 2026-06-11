from django.contrib import admin

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product_name", "unit_price", "quantity")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "buyer_username", "buyer_phone", "status", "total", "created_at")
    list_filter = ("status",)
    search_fields = ("buyer_username", "buyer_phone", "shipping_address")
    inlines = [OrderItemInline]
