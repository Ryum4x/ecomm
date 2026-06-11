from django.db import migrations, models


def backfill_order_snapshots(apps, schema_editor):
    Order = apps.get_model("orders", "Order")
    for order in Order.objects.select_related("user").all():
        updated = False
        if order.user_id and not order.buyer_username:
            order.buyer_username = order.user.username
            updated = True
        if not order.shipping_line1:
            order.shipping_line1 = order.shipping_address or "Legacy address"
            updated = True
        if not order.shipping_city:
            order.shipping_city = "-"
            updated = True
        if not order.shipping_postal_code:
            order.shipping_postal_code = "-"
            updated = True
        if not order.shipping_country:
            order.shipping_country = "-"
            updated = True
        if updated:
            order.save()


class Migration(migrations.Migration):

    dependencies = [
        ("orders", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="order",
            name="buyer_phone",
            field=models.CharField(blank=True, default="", max_length=20),
        ),
        migrations.AddField(
            model_name="order",
            name="buyer_username",
            field=models.CharField(blank=True, default="", max_length=150),
        ),
        migrations.AddField(
            model_name="order",
            name="shipping_city",
            field=models.CharField(blank=True, default="", max_length=100),
        ),
        migrations.AddField(
            model_name="order",
            name="shipping_country",
            field=models.CharField(blank=True, default="", max_length=100),
        ),
        migrations.AddField(
            model_name="order",
            name="shipping_line1",
            field=models.CharField(blank=True, default="", max_length=200),
        ),
        migrations.AddField(
            model_name="order",
            name="shipping_line2",
            field=models.CharField(blank=True, default="", max_length=200),
        ),
        migrations.AddField(
            model_name="order",
            name="shipping_postal_code",
            field=models.CharField(blank=True, default="", max_length=20),
        ),
        migrations.AddField(
            model_name="order",
            name="shipping_state",
            field=models.CharField(blank=True, default="", max_length=100),
        ),
        migrations.AlterField(
            model_name="order",
            name="shipping_address",
            field=models.TextField(blank=True, default=""),
        ),
        migrations.RunPython(backfill_order_snapshots, migrations.RunPython.noop),
    ]
