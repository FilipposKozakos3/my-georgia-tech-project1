from django.contrib import admin
from .models import User, UserProfile, Wrap
# Register your models here.
admin.site.register(UserProfile)
admin.site.register(Wrap)