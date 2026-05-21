from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from catalog.models import Product

User = get_user_model()

DEMO_PRODUCTS = [
    ("Wireless Mouse", "Ergonomic wireless mouse with long battery life.", "24.99", 50),
    ("Mechanical Keyboard", "RGB mechanical keyboard, blue switches.", "89.99", 30),
    ("USB-C Hub", "7-in-1 USB-C hub with HDMI and SD card.", "45.00", 40),
    ("Monitor Stand", "Aluminum monitor stand with cable management.", "32.50", 25),
    ("Webcam HD", "1080p webcam with built-in microphone.", "59.99", 20),
    ("Desk Lamp", "LED desk lamp with adjustable brightness.", "28.00", 35),
    ("Laptop Sleeve", "13-inch padded laptop sleeve.", "19.99", 60),
    ("Noise Cancelling Headphones", "Over-ear ANC headphones.", "149.99", 15),
]

ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin-change-me"


class Command(BaseCommand):
    help = "Seed demo products and an admin user for local development."

    def handle(self, *args, **options):
        for name, desc, price, stock in DEMO_PRODUCTS:
            Product.objects.update_or_create(
                name=name,
                defaults={
                    "description": desc,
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
        # Always sync staff flags and password (fixes "already exists" with no password).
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
