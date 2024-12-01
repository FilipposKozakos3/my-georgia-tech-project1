from django.contrib import admin
from .models import User, UserProfile, Wrap, DuoWrap
# Register your models here.
admin.site.register(UserProfile)
admin.site.register(Wrap)
admin.site.register(DuoWrap)