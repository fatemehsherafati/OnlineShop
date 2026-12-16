from django.urls import path
from .views import home_api, products_api, product_detail_api, admin_status_api
from .auth_views import csrf_token, register, sign_in, sign_out, current_user, update_profile, password_reset_request_code, password_reset_verify_code, password_reset_set_password


urlpatterns = [
    path('', home_api, name='home_api'),

    path('products/', products_api, name='products_api'),
    path('admin-status/', admin_status_api, name='admin_status_api'),
    path('auth/csrf/', csrf_token, name='auth_csrf'),
    path('auth/register/', register, name='auth_register'),
    path('auth/login/', sign_in, name='auth_login'),
    path('auth/logout/', sign_out, name='auth_logout'),
    path('auth/me/', current_user, name='auth_me'),
    path('auth/profile/', update_profile, name='auth_profile'),
    path('auth/password-reset/request-code/', password_reset_request_code, name='password_reset_request_code'),
    path('auth/password-reset/verify-code/', password_reset_verify_code, name='password_reset_verify_code'),
    path('auth/password-reset/set-password/', password_reset_set_password, name='password_reset_set_password'),
    path('products/<int:product_id>/', product_detail_api, name='product_detail_api'),
]
