from rest_framework import serializers

from .models import Order, OrderItem, OrderStatus


class OrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = (
            "id",
            "product",
            "product_name",
            "quantity",
            "unit_price",
            "line_total",
        )
        read_only_fields = fields


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user_username = serializers.CharField(source="buyer_username", read_only=True)

    class Meta:
        model = Order
        fields = (
            "id",
            "user",
            "user_username",
            "buyer_username",
            "buyer_phone",
            "status",
            "total",
            "shipping_line1",
            "shipping_line2",
            "shipping_city",
            "shipping_state",
            "shipping_postal_code",
            "shipping_country",
            "shipping_address",
            "items",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields


class CheckoutSerializer(serializers.Serializer):
    phone_number = serializers.CharField(max_length=20)
    shipping_line1 = serializers.CharField(max_length=200)
    shipping_line2 = serializers.CharField(max_length=200, required=False, allow_blank=True)
    shipping_city = serializers.CharField(max_length=100)
    shipping_state = serializers.CharField(max_length=100, required=False, allow_blank=True)
    shipping_postal_code = serializers.CharField(max_length=20)
    shipping_country = serializers.CharField(max_length=100)
    save_to_profile = serializers.BooleanField(default=False)

    def validate_phone_number(self, value):
        if len(value.strip()) < 7:
            raise serializers.ValidationError("Enter a valid phone number.")
        return value.strip()


class AdminOrderStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ("status",)

    def validate_status(self, value):
        if value == OrderStatus.CANCELLED and self.instance.status == OrderStatus.DELIVERED:
            raise serializers.ValidationError("Cannot cancel a delivered order.")
        return value
