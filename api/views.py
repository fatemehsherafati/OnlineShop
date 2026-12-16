from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import BasePermission
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.db.models import Case, When, Value, IntegerField
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework.authentication import SessionAuthentication

from .models import Product
from .serializers import ProductSerializer


class AdminWritePermission(BasePermission):
    def has_permission(self, request, view):
        return request.method in ('GET', 'HEAD', 'OPTIONS') or bool(
            request.user and request.user.is_authenticated and request.user.is_staff
        )


@api_view(['GET'])
def home_api(request):
    return Response({
        'message': 'Hello from Django'
    })


@api_view(['GET', 'POST'])
@permission_classes([AdminWritePermission])
@authentication_classes([SessionAuthentication])
def products_api(request):
    if request.method == 'POST':
        serializer = ProductSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    products = Product.objects.all()

    search = request.query_params.get('search', '').strip()
    category = request.query_params.get('category', '').strip()

    if search:
        products = products.filter(name__icontains=search)

    if category:
        products = products.filter(category=category)

    ordering = request.query_params.get('ordering', '-created_at')
    allowed_orderings = {'price', '-price', 'created_at', '-created_at'}
    if ordering not in allowed_orderings:
        ordering = '-created_at'
    products = products.order_by(
        Case(
            When(stock__gt=0, then=Value(0)),
            default=Value(1),
            output_field=IntegerField(),
        ),
        ordering,
    )

    serializer = ProductSerializer(
        products,
        many=True
    )

    return Response(serializer.data)


@ensure_csrf_cookie
@api_view(['GET'])
def admin_status_api(request):
    user = request.user
    return Response({'is_admin': bool(user.is_authenticated and user.is_staff)})


@api_view(['GET'])
def product_detail_api(request, product_id):
    product = get_object_or_404(Product, id=product_id)
    serializer = ProductSerializer(product)
    return Response(serializer.data)
