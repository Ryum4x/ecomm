from django.urls import path

from .views import (
    AdminOrderListView,
    AdminOrderStatusView,
    CheckoutView,
    OrderDetailView,
    OrderHistoryView,
)

urlpatterns = [
    path("checkout/", CheckoutView.as_view(), name="checkout"),
    path("", OrderHistoryView.as_view(), name="order-history"),
    path("<int:pk>/", OrderDetailView.as_view(), name="order-detail"),
    path("admin/", AdminOrderListView.as_view(), name="admin-orders"),
    path("admin/<int:pk>/status/", AdminOrderStatusView.as_view(), name="admin-order-status"),
]
