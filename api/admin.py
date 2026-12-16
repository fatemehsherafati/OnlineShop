from django.contrib import admin
from .models import Product, ProductImage, UserProfile, PasswordResetCode


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    inlines = [ProductImageInline]


admin.site.register(UserProfile)
admin.site.register(PasswordResetCode)
