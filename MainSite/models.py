from django.db import models
from django.contrib.auth.models import User
import json
from django.dispatch import receiver
from django.db.models.signals import post_save


# Create your models here.

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile', unique= True)
    accessToken = models.TextField(blank=True, null=True)
    refreshToken = models.TextField(blank=True, null=True)

    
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
            generatedText= data['generatedText']
        )

    def __str__(self):
        return f"wrap of id {self.id}"
    
## Define Wrap model
class DuoWrap(models.Model):
    wrap1 = models.ForeignKey(
        'Wrap', on_delete=models.CASCADE, related_name='duo_wraps1', null=True, blank=True
    )
    wrap2 = models.ForeignKey(
        'Wrap', on_delete=models.CASCADE, related_name='duo_wraps2', null=True, blank=True
    )
    to_display = models.BooleanField(default=False)
    user_profile1 = models.ForeignKey(
        'UserProfile', on_delete=models.CASCADE, related_name='duo_wraps_profile1', null=True, blank=True
    )
    user_profile2 = models.ForeignKey(
        'UserProfile', on_delete=models.CASCADE, related_name='duo_wraps_profile2', null=True, blank=True
    )

    def serialize(self):
        return {
            'user_profile1': json.loads(self.user_profile1.serialize()) if self.user_profile1 else None,
            'user_profile2': json.loads(self.user_profile2.serialize()) if self.user_profile2 else None,
            'wrap1': self.wrap1.serialize() if self.wrap1 else None,
            'wrap2': self.wrap2.serialize() if self.wrap2 else None,
            'to_display': self.to_display,
        }

    @classmethod
    def deserialize(cls, data):
        return cls(
            user_profile1_id=data.get('user_profile1'),
            user_profile2_id=data.get('user_profile2'),
            wrap1_id=data.get('wrap1'),
            wrap2_id=data.get('wrap2'),
            to_display=data.get('to_display', False),
        )

    def __str__(self):
        return f"wrap of id {self.id}"
    
