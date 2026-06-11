from decimal import Decimal

from django.db import transaction
from django.db.models import F

from cart.models import Cart
from catalog.models import Product

from .models import Order, OrderItem, OrderStatus


class CheckoutError(Exception):
    def __init__(self, message, code="checkout_error"):
        self.message = message
        self.code = code
        super().__init__(message)


def _save_profile_from_checkout(user, data: dict) -> None:
    user.phone_number = data["phone_number"]
    user.address_line1 = data["shipping_line1"]
    user.address_line2 = data.get("shipping_line2", "")
    user.city = data["shipping_city"]
    user.state = data.get("shipping_state", "")
    user.postal_code = data["shipping_postal_code"]
    user.country = data["shipping_country"]
    user.save(
        update_fields=[
            "phone_number",
            "address_line1",
            "address_line2",
            "city",
            "state",
            "postal_code",
            "country",
        ]
    )


@transaction.atomic
def checkout(user, shipping_data: dict) -> Order:
    """
    Atomic checkout: validate cart, snapshot buyer + shipping + line items, clear cart.
    """
    try:
        cart = Cart.objects.select_related("user").prefetch_related("items__product").get(
            user=user
        )
    except Cart.DoesNotExist:
        raise CheckoutError("Cart is empty.", "empty_cart")

    items = list(cart.items.select_related("product").all())
    if not items:
        raise CheckoutError("Cart is empty.", "empty_cart")

    total = Decimal("0")
    for item in items:
        product = Product.objects.select_for_update().get(pk=item.product_id)
        if item.quantity > product.stock_quantity:
            raise CheckoutError(
                f"Not enough stock for {product.name}.",
                "insufficient_stock",
            )
        total += product.price * item.quantity

    order = Order(
        user=user,
        buyer_username=user.username,
        buyer_phone=shipping_data["phone_number"],
        shipping_line1=shipping_data["shipping_line1"],
        shipping_line2=shipping_data.get("shipping_line2", ""),
        shipping_city=shipping_data["shipping_city"],
        shipping_state=shipping_data.get("shipping_state", ""),
        shipping_postal_code=shipping_data["shipping_postal_code"],
        shipping_country=shipping_data["shipping_country"],
        total=total,
        status=OrderStatus.PENDING,
    )
    order.save()

    for item in items:
        product = Product.objects.select_for_update().get(pk=item.product_id)
        OrderItem.objects.create(
            order=order,
            product=product,
            product_name=product.name,
            quantity=item.quantity,
            unit_price=product.price,
        )
        Product.objects.filter(pk=product.pk).update(
            stock_quantity=F("stock_quantity") - item.quantity
        )

    cart.items.all().delete()

    if shipping_data.get("save_to_profile"):
        _save_profile_from_checkout(user, shipping_data)

    return order
