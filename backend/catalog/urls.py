from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import AdminProductViewSet, ProductViewSet

router = DefaultRouter()
router.register("", ProductViewSet, basename="product")

admin_router = DefaultRouter()
admin_router.register("", AdminProductViewSet, basename="admin-product")

urlpatterns = [
    path("admin/", include(admin_router.urls)),
    path("", include(router.urls)),
]
