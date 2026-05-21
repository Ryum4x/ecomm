from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Extend Django's user so we can add fields later (phone, address)
    without migrating away from built-in auth permissions.
    """

    # Optional; registration uses username only (NULL avoids duplicate '' issues).
    email = models.EmailField(blank=True, null=True)

    class Meta:
        ordering = ["username"]

    def __str__(self):
        return self.username
