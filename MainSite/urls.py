from django.urls import path
from . import views
from .views import DeleteUserView

urlpatterns = [
    path('', views.index),
    path('generate/', views.generate),
    path('link/', views.link),
    path('delete/', DeleteUserView.as_view(), name='delete_user'),
    path('save_wrap/', views.save_wrap, name='save_wrap'),
    path('get_wrap/', views.get_user_wraps, name='get_wrap'),
]