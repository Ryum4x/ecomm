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


@transaction.atomic
def checkout(user, shipping_address: str) -> Order:
    """
    Atomic checkout: lock stock, create order snapshots, clear cart.
    select_for_update prevents overselling when two checkouts race.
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

    order = Order.objects.create(
        user=user,
        total=total,
        shipping_address=shipping_address.strip(),
        status=OrderStatus.PENDING,
    )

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
    return order
