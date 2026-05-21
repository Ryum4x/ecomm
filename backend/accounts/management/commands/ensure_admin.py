from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

User = get_user_model()

ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin-change-me"


class Command(BaseCommand):
    help = "Create or reset the local admin staff account (login for React admin UI)."

    def handle(self, *args, **options):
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

        verb = "Created" if created else "Updated"
        self.stdout.write(
            self.style.SUCCESS(
                f"{verb} staff user — username: {ADMIN_USERNAME}  password: {ADMIN_PASSWORD}"
            )
        )
