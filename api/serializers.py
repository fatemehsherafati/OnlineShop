from rest_framework import serializers
from .models import Product, ProductImage


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ('id', 'image')


class ProductSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)

    def validate(self, attrs):
        request = self.context.get('request')
        if request and request.method == 'POST':
            uploads = request.FILES.getlist('images')
            legacy_image = request.FILES.get('image')
            if not uploads and not legacy_image:
                raise serializers.ValidationError({'images': 'حداقل یک تصویر برای محصول انتخاب کنید.'})
        return attrs

    def create(self, validated_data):
        product = super().create(validated_data)
        request = self.context.get('request')
        if request:
            for image in request.FILES.getlist('images'):
                ProductImage.objects.create(product=product, image=image)
        return product

    class Meta:
        model = Product
        fields = '__all__'
