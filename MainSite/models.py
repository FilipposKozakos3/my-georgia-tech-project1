from django.db import models
from django.contrib.auth.models import User
import json
from django.dispatch import receiver
from django.db.models.signals import post_save


# Create your models here.

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile', unique= True)
    accessToken = models.TextField(blank=True, null=True)
    refreshToken = models.TextField(blank=True, null=True)  # Changed to TextField

    
    def __str__(self):
        return f"Profile of {self.user.username}"
    
@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.create(user=instance)


## Define Wrap model
class Wrap(models.Model):
    generatedText = models.TextField()
    user_profile = models.TextField()
    top_artists = models.TextField()
    top_tracks = models.TextField()
    userProfile = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='wraps', null=True, blank=True)

    def serialize(self):
        return {
            'user_profile': json.loads(self.user_profile),
            'top_artists': json.loads(self.top_artists),
            'top_tracks': json.loads(self.top_tracks),
            'generatedText': self.generatedText, 
        }

    @classmethod
    def deserialize(cls, data):
        return cls(
            user_profile=json.dumps(data['user_profile']),
            top_artists=json.dumps(data['top_artists']),
            top_tracks=json.dumps(data['top_tracks']),
            generatedText= data.generatedText
        )

    def __str__(self):
        return f"wrap of id {self.id}"
    
