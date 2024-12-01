from django.urls import path
from . import views
from .views import DeleteUserView, DirectPasswordResetView
from .views import get_api_key

urlpatterns = [
    path('', views.index),
    path('generate/', views.generate),
    path('duoWrap/', views.user_selection_view, name="duo_wraps"),
    path('link/', views.link, name='link'),
    path('delete/', DeleteUserView.as_view(), name='delete_user'),
    path('profile/', views.profile, name='user_profile'),
    path('wraps/', views.wraps, name='user_wraps'),
    path('save_wrap/', views.save_wrap, name='save_wrap'),
    path('get_users/', views.get_users, name='get_users'),
    path('save_tokens/', views.save_tokens, name='save_tokens'),
    path('save_accessToken/', views.save_accessToken, name='save_accessToken'),
    path('reset_accessToken/', views.reset_accessToken, name='reset_accessToken'),
    path('get_wrap/', views.get_user_wraps, name='get_wrap'),
    path('get_accessToken/', views.get_user_accessToken, name='get_accessToken'),
    path('api/get-api-key/', get_api_key, name='get-api-key'),
    path("accounts/password/reset/", DirectPasswordResetView.as_view(), name="account_reset_password"),
]