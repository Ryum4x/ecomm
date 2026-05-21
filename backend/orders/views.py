from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Order
from .permissions import IsAdminUser
from .serializers import (
    AdminOrderStatusSerializer,
    CheckoutSerializer,
    OrderSerializer,
)
from .services import CheckoutError, checkout


class CheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            order = checkout(request.user, serializer.validated_data["shipping_address"])
        except CheckoutError as exc:
            return Response(
                {"detail": exc.message, "code": exc.code},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderHistoryView(generics.ListAPIView):
    """User purchase history."""

    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related("items")


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related("items")


class AdminOrderListView(generics.ListAPIView):
    """Staff dashboard: all orders with customer info."""

    serializer_class = OrderSerializer
    permission_classes = [IsAdminUser]
    queryset = Order.objects.select_related("user").prefetch_related("items")
    filterset_fields = ["status"]
    search_fields = ["user__username", "user__email", "shipping_address"]
    ordering_fields = ["created_at", "total", "status"]


class AdminOrderStatusView(generics.UpdateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminOrderStatusSerializer
    queryset = Order.objects.all()
    http_method_names = ["patch", "put"]
