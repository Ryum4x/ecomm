from rest_framework import permissions


class IsAdminUser(permissions.BasePermission):
    """Staff-only endpoints for the admin dashboard API."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )
