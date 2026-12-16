import json
import secrets
import logging

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.contrib.auth.hashers import make_password, check_password
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.core.validators import validate_email
from django.http import JsonResponse
from django.conf import settings
from django.utils import timezone
from datetime import timedelta
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_protect
from django.views.decorators.http import require_GET, require_POST, require_http_methods

from .models import UserProfile, PasswordResetCode

User = get_user_model()
logger = logging.getLogger(__name__)


def _json_body(request):
    try:
        return json.loads(request.body or '{}')
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None


def _profile_data(user):
    profile, _ = UserProfile.objects.get_or_create(user=user)
    return {
        'username': user.username,
        'email': user.email,
        'fullName': profile.full_name,
        'address': profile.address,
        'postalCode': profile.postal_code,
        'phone': profile.phone,
        'isComplete': all([profile.full_name, profile.address, profile.postal_code, profile.phone]),
    }


@ensure_csrf_cookie
@require_GET
def csrf_token(request):
    return JsonResponse({'detail': 'CSRF cookie set'})


@csrf_protect
@require_POST
def register(request):
    data = _json_body(request)
    if data is None:
        return JsonResponse({'detail': 'درخواست نامعتبر است.'}, status=400)
    username = str(data.get('username', '')).strip()
    email = str(data.get('email', '')).strip().lower()
    password = str(data.get('password', ''))
    if not username or not email or not password:
        return JsonResponse({'detail': 'نام کاربری، ایمیل و رمز عبور الزامی هستند.'}, status=400)
    try:
        validate_email(email)
    except ValidationError:
        return JsonResponse({'detail': 'ایمیل وارد شده صحیح نیست.'}, status=400)
    if User.objects.filter(username__iexact=username).exists():
        return JsonResponse({'detail': 'این نام کاربری قبلاً ثبت شده است.'}, status=400)
    if User.objects.filter(email__iexact=email).exists():
        return JsonResponse({'detail': 'این ایمیل قبلاً ثبت شده است.'}, status=400)
    try:
        validate_password(password)
    except ValidationError as error:
        return JsonResponse({'detail': list(error.messages)}, status=400)
    user = User.objects.create_user(username=username, email=email, password=password)
    UserProfile.objects.create(user=user)
    login(request, user)
    return JsonResponse({'user': _profile_data(user)}, status=201)


@csrf_protect
@require_POST
def sign_in(request):
    data = _json_body(request)
    if data is None:
        return JsonResponse({'detail': 'درخواست نامعتبر است.'}, status=400)
    username = str(data.get('username', '')).strip()
    password = str(data.get('password', ''))
    user = authenticate(request, username=username, password=password)
    if user is None:
        return JsonResponse({'detail': 'نام کاربری یا رمز عبور صحیح نیست.'}, status=400)
    login(request, user)
    return JsonResponse({'user': _profile_data(user)})


@require_GET
def current_user(request):
    if not request.user.is_authenticated:
        return JsonResponse({'authenticated': False})
    return JsonResponse({'authenticated': True, 'user': _profile_data(request.user)})


@csrf_protect
@require_http_methods(['PUT'])
def update_profile(request):
    if not request.user.is_authenticated:
        return JsonResponse({'detail': 'ابتدا وارد حساب شوید.'}, status=401)
    data = _json_body(request)
    if data is None:
        return JsonResponse({'detail': 'درخواست نامعتبر است.'}, status=400)
    fields = ['fullName', 'address', 'postalCode', 'phone']
    if any(not str(data.get(field, '')).strip() for field in fields):
        return JsonResponse({'detail': 'تکمیل همهٔ اطلاعات پروفایل الزامی است.'}, status=400)
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    profile.full_name = str(data['fullName']).strip()
    profile.address = str(data['address']).strip()
    profile.postal_code = str(data['postalCode']).strip()
    profile.phone = str(data['phone']).strip()
    profile.save()
    return JsonResponse({'user': _profile_data(request.user)})


@csrf_protect
@require_POST
def sign_out(request):
    logout(request)
    return JsonResponse({'detail': 'از حساب خارج شدید.'})


@csrf_protect
@require_POST
def password_reset_request_code(request):
    data = _json_body(request)
    if data is None:
        return JsonResponse({'detail': 'درخواست نامعتبر است.'}, status=400)
    username = str(data.get('username', '')).strip()
    if not username:
        return JsonResponse({'detail': 'نام کاربری را وارد کنید.'}, status=400)

    user = User.objects.filter(username__iexact=username, is_active=True).first()
    if user and user.email:
        now = timezone.now()
        PasswordResetCode.objects.filter(user=user, consumed_at__isnull=True).delete()
        code = f'{secrets.randbelow(10000):04d}'
        PasswordResetCode.objects.create(
            user=user,
            code_hash=make_password(code),
            expires_at=now + timedelta(minutes=10),
        )
        try:
            send_mail(
                'کد بازیابی رمز عبور OnlineShop',
                f'کد بازیابی رمز عبور شما: {code}\nاین کد تا ۱۰ دقیقه اعتبار دارد.',
                settings.DEFAULT_FROM_EMAIL,
                [user.email],
                fail_silently=False,
            )
        except Exception:
            logger.exception('Could not send password recovery code email')
            return JsonResponse(
                {'detail': 'ارسال ایمیل انجام نشد. تنظیمات Gmail و App Password را بررسی کنید و سرور Django را دوباره راه‌اندازی کنید.'},
                status=503,
            )
    detail = 'اگر نام کاربری ثبت‌شده باشد، کد بازیابی به ایمیل آن ارسال می‌شود.'
    if settings.EMAIL_BACKEND.endswith('.console.EmailBackend'):
        detail += ' در حالت توسعه، کد در ترمینال Django چاپ می‌شود.'
    return JsonResponse({'detail': detail})


@csrf_protect
@require_POST
def password_reset_verify_code(request):
    data = _json_body(request)
    if data is None:
        return JsonResponse({'detail': 'درخواست نامعتبر است.'}, status=400)
    username = str(data.get('username', '')).strip()
    code = str(data.get('code', '')).strip()
    reset_code = PasswordResetCode.objects.filter(
        user__username__iexact=username,
        user__is_active=True,
        consumed_at__isnull=True,
    ).first()
    if reset_code is None or reset_code.expires_at <= timezone.now() or reset_code.attempts >= 5:
        return JsonResponse({'detail': 'کد نامعتبر یا منقضی شده است. دوباره درخواست کد بدهید.'}, status=400)
    if len(code) != 4 or not code.isdigit() or not check_password(code, reset_code.code_hash):
        reset_code.attempts += 1
        reset_code.save(update_fields=['attempts'])
        return JsonResponse({'detail': 'کد واردشده صحیح نیست.'}, status=400)
    reset_code.verified_at = timezone.now()
    reset_code.save(update_fields=['verified_at'])
    return JsonResponse({'detail': 'کد تأیید شد.'})


@csrf_protect
@require_POST
def password_reset_set_password(request):
    data = _json_body(request)
    if data is None:
        return JsonResponse({'detail': 'درخواست نامعتبر است.'}, status=400)
    username = str(data.get('username', '')).strip()
    code = str(data.get('code', '')).strip()
    password = str(data.get('password', ''))
    reset_code = PasswordResetCode.objects.filter(
        user__username__iexact=username,
        user__is_active=True,
        consumed_at__isnull=True,
    ).first()
    if (reset_code is None or reset_code.verified_at is None or reset_code.expires_at <= timezone.now()
            or reset_code.attempts >= 5 or not check_password(code, reset_code.code_hash)):
        return JsonResponse({'detail': 'کد تأییدشده نامعتبر یا منقضی شده است.'}, status=400)
    try:
        validate_password(password, reset_code.user)
    except ValidationError as error:
        return JsonResponse({'detail': list(error.messages)}, status=400)
    user = reset_code.user
    user.set_password(password)
    user.save(update_fields=['password'])
    reset_code.consumed_at = timezone.now()
    reset_code.save(update_fields=['consumed_at'])
    login(request, user)
    return JsonResponse({'detail': 'رمز عبور تغییر کرد.', 'user': _profile_data(user)})
