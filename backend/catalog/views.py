from rest_framework import permissions, viewsets

from orders.permissions import IsAdminUser

from .models import Product
from .serializers import AdminProductSerializer, ProductSerializer


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    """Shop list: read-only for customers."""

    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]
    queryset = Product.objects.filter(is_active=True)
    search_fields = ["name", "description", "category"]
    filterset_fields = ["category"]
    ordering_fields = ["name", "price", "created_at"]


class AdminProductViewSet(viewsets.ModelViewSet):
    """Staff CRUD; DELETE soft-deactivates (keeps order history intact)."""

    serializer_class = AdminProductSerializer
    permission_classes = [IsAdminUser]
    queryset = Product.objects.all().order_by("name")
    search_fields = ["name", "description"]
    ordering_fields = ["name", "price", "stock_quantity", "created_at"]

    def perform_destroy(self, instance):
        instance.is_active = False
        instance.save()
