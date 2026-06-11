from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from catalog.models import Product

User = get_user_model()

# name, description, category, image, price, stock
DEMO_PRODUCTS = [
    (
        "Essential White Tee",
        "Premium organic cotton. Relaxed fit, everyday essential.",
        "tops",
        "/images/tee-white.png",
        "32.00",
        80,
    ),
    (
        "Midnight Hoodie",
        "Heavyweight fleece hoodie. Soft brushed interior.",
        "tops",
        "/images/hoodie-black.png",
        "78.00",
        45,
    ),
    (
        "Vintage Denim Jacket",
        "Classic indigo wash. Structured shoulders, timeless cut.",
        "outerwear",
        "/images/denim-jacket.png",
        "120.00",
        30,
    ),
    (
        "Linen Resort Shirt",
        "Breathable linen blend. Perfect for warm days.",
        "tops",
        "/images/linen-shirt.png",
        "68.00",
        50,
    ),
    (
        "Camel Wool Coat",
        "Double-breasted wool blend. Winter statement piece.",
        "outerwear",
        "/images/wool-coat.png",
        "245.00",
        20,
    ),
    (
        "Sage Midi Dress",
        "Flowing silhouette in soft sage green. Effortless elegance.",
        "dresses",
        "/images/midi-dress.png",
        "95.00",
        35,
    ),
    (
        "Utility Cargo Pants",
        "Relaxed tapered fit. Durable cotton twill.",
        "bottoms",
        "/images/cargo-pants.png",
        "72.00",
        40,
    ),
    (
        "Heritage Leather Belt",
        "Full-grain leather. Brushed brass buckle.",
        "accessories",
        "/images/leather-belt.png",
        "48.00",
        60,
    ),
]

ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin-change-me"


class Command(BaseCommand):
    help = "Seed Loom clothing catalog and admin user."

    def handle(self, *args, **options):
        for name, desc, category, image, price, stock in DEMO_PRODUCTS:
            Product.objects.update_or_create(
                name=name,
                defaults={
                    "description": desc,
                    "category": category,
                    "image_url": image,
                    "price": Decimal(price),
                    "stock_quantity": stock,
                    "is_active": True,
                },
            )
        self.stdout.write(self.style.SUCCESS(f"Seeded {len(DEMO_PRODUCTS)} products."))

        admin, created = User.objects.get_or_create(
            username=ADMIN_USERNAME,
            defaults={
                "is_staff": True,
                "is_superuser": True,
                "is_active": True,
            },
        )
        admin.is_staff = True
        admin.is_superuser = True
        admin.is_active = True
        admin.set_password(ADMIN_PASSWORD)
        admin.save()

        if created:
            self.stdout.write(
                self.style.SUCCESS(
                    f"Created staff user '{ADMIN_USERNAME}' / '{ADMIN_PASSWORD}'"
                )
            )
        else:
            self.stdout.write(
                self.style.SUCCESS(
                    f"Reset staff user '{ADMIN_USERNAME}' password to '{ADMIN_PASSWORD}'"
                )
            )
