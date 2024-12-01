from django.shortcuts import render
from django.contrib.auth.models import User
from django.shortcuts import redirect
from django.contrib import messages
from django.urls import reverse_lazy
from django.contrib.auth.mixins import LoginRequiredMixin
from django.views.generic import DeleteView
from allauth.account.views import LogoutView
from django.contrib.auth.models import User
from django.http import JsonResponse
from .models import Wrap
from django.views.decorators.csrf import csrf_exempt
import json
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.conf import settings
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views import View
from django.contrib.auth.forms import SetPasswordForm
from django.utils.http import urlsafe_base64_decode
from django.contrib.auth.tokens import default_token_generator
import http.client
import urllib.parse
import ssl
from .models import DuoWrap, Wrap, UserProfile

CLIENT_ID = 'cb674e12b17446e48403ead881e48763'
CLIENT_SECRET = '97f73be3ce154662a9080f8c4f3520de'
REDIRECT_URI = 'http://localhost:8000/link'

def index(request):
    return render(request, 'index.html')

@login_required
def generate(request):
     if request.user.profile.refreshToken == None:
        return render(request, 'cantGenerate.html')
     return render(request, 'generate.html')

@login_required
def link(request):
     print(request.user.profile.accessToken)
     print("view requested")
     if request.user.profile.accessToken == None:
          return render(request, 'link.html')
     return render(request, 'unlink.html')

def profile(request):
     return render(request, 'profile.html')

@login_required
def wraps(request):
     return render(request, 'wraps.html')


class DirectPasswordResetView(View):
    def get(self, request, *args, **kwargs):
        # Render a password reset form
        form = SetPasswordForm(user=None)
        return render(request, "account/password_reset_form.html", {"form": form})

    def post(self, request, *args, **kwargs):
        # Skip email verification and directly allow password reset
        email = request.POST.get("email")  # Get the email address from the form
        user = User.objects.filter(email=email).first()  # Use `.filter()` to locate user by email
        
        if not user:  # Handle case where no user is found
            return render(request, "account/password_reset_form.html", {
                "form": SetPasswordForm(user=None),
                "error": "No user found with that email address. Please try again."
            })
        
        # Create a password reset form for the identified user
        form = SetPasswordForm(user, data=request.POST)
        if form.is_valid():
            form.save()  # Save the new password for the user
            return redirect("account_login")  # Redirect to login after success
        
        # If form is invalid, re-render the template with errors
        return render(request, "account/password_reset_form.html", {"form": form})


class DeleteUserView(LoginRequiredMixin, DeleteView):
     model = User
     success_url = reverse_lazy('account_login')
     template_name = 'account/userDelete.html'
     success_message = "Your account has been deleted."

     def get_object(self, queryset=None):
          return self.request.user
    
     def delete(self, request, *args, **kwargs):
          # Delete the user's account
          try:
               user = self.get_object()
               user.is_active = False
               user.save()
               messages.success(request, self.success_message)
          except Exception as e:
               messages.error(request, "Error deleting account.")

          # Log out the user
          return LogoutView.as_view()(request)

     def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['user'] = self.request.user
        return context

@login_required
@csrf_exempt    
def save_wrap(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        wrap = Wrap.deserialize(data)
        wrap.save()
        request.user.profile.wraps.add(wrap)
        return JsonResponse({'message': 'Wrap saved successfully'})
    return JsonResponse({'message': 'Invalid request'}, status=400)

@login_required
@csrf_exempt   
def save_accessToken(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        print(request.user.profile.accessToken)
        request.user.profile.accessToken = data
        request.user.profile.save()
        print(request.user.profile.accessToken)
        return JsonResponse({'message': 'Access Token saved successfully'})
    return JsonResponse({'message': 'Invalid request'}, status=400)


@login_required
@csrf_exempt   
def reset_accessToken(request):
    if request.method == 'POST':
        request.user.profile.accessToken = None
        request.user.profile.refreshToken = None
        request.user.profile.save()
        return JsonResponse({'message': 'Access Token reset successfully'})
    return JsonResponse({'message': 'Invalid request'}, status=400)


@login_required
def get_user_wraps(request):
    user_profile = request.user.profile
    wraps = user_profile.wraps.all()
    serialized_wraps = [wrap.serialize() for wrap in wraps]
    print(serialized_wraps)
    return JsonResponse({'wraps': serialized_wraps})

@login_required
def get_wrapsFromDuoWrap(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        wrapId = int(data.get('id'))
        wrap = DuoWrap.objects.get(id=wrapId)
        wrap1 = wrap.wrap1.serialize()
        wrap2 = wrap.wrap1.serialize()
        return JsonResponse({'success': True, 'wrap1': wrap1, 'wrap2': wrap2})
    return JsonResponse({'success': False, 'message': 'Invalid request method'}, status=405)


@login_required
def get_user_duoWraps(request):
    user_profile = request.user.profile
    wraps1 = user_profile.duo_wraps_profile1.all()
    wraps2 = user_profile.duo_wraps_profile2.all()
    wrapsId = [wrap.id for wrap in wraps1]
    wrapsId += [wrap.id for wrap in wraps2]
    print(wrapsId)
    return JsonResponse({'wraps': wrapsId})


@login_required
def get_user_wrapsId(request):
    user_profile = request.user.profile
    wraps = user_profile.wraps.all()
    id_wraps = [wrap.id for wrap in wraps]
    return JsonResponse({'wraps': id_wraps})

@login_required
def get_user_invites(request):
    user_profile = request.user.profile
    DuoWraps = user_profile.duo_wraps_profile2.all()
    invites = [
        {'id': wrap.id, 'username': wrap.user_profile1.user.username}
        for wrap in DuoWraps if not wrap.to_display
    ]
    print(invites)
    return JsonResponse({'invites': invites})

@login_required
def decline_invite(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        wrapId = int(data.get('id'))
        wrap = DuoWrap.objects.get(id=wrapId)
        if wrap.user_profile2 != request.user.profile:
                return JsonResponse({'success': False, 'message': 'Unauthorized action'}, status=403)
        
        wrap.delete()  # Delete the invite

        return JsonResponse({'success': True, 'message': 'Invite declined successfully'})
    return JsonResponse({'success': False, 'message': 'Invalid request method'}, status=405)

@login_required
def accept_invite(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        duoWrapId = int(data.get('inviteId'))
        wrapId = int(data.get('wrapId'))
        wrap = Wrap.objects.get(id=wrapId)
        duoWrap = DuoWrap.objects.get(id=duoWrapId)
        if duoWrap.user_profile2 != request.user.profile:
                return JsonResponse({'success': False, 'message': 'Unauthorized action'}, status=403)
        
        duoWrap.to_display = True
        duoWrap.wrap2 = wrap
        duoWrap.save()
        print(duoWrap)
        return JsonResponse({'success': True, 'message': 'Invite accepted successfully'})
    return JsonResponse({'success': False, 'message': 'Invalid request method'}, status=405)



@login_required
def get_user_accessToken(request):
    user_profile = request.user.profile
    accessToken = user_profile.accessToken
    refresh_token = user_profile.refreshToken
    # If no access token, refresh using the refresh token
    if refresh_token:
        try:
            # Set up the connection to Spotify
            context = ssl._create_unverified_context()
            conn = http.client.HTTPSConnection("accounts.spotify.com", context=context)

            # Prepare the body for the request
            body = urllib.parse.urlencode({
                'grant_type': 'refresh_token',
                'refresh_token': refresh_token,
                'client_id': CLIENT_ID,
                'client_secret': CLIENT_SECRET,
            })

            # Send the request to exchange the refresh token for a new access token
            headers = {'Content-Type': 'application/x-www-form-urlencoded'}
            conn.request("POST", "/api/token", body, headers)
            response = conn.getresponse()
            data = response.read()
            conn.close()

            if response.status == 200:
                # If the response is successful, parse the data to get the new access token
                token_data = json.loads(data)
                new_access_token = token_data.get('access_token')
                # If the new access token is returned, save it to the user's profile
                if new_access_token:
                    user_profile.accessToken = new_access_token
                    user_profile.save()
                    print("epic")
                    return JsonResponse({'accessToken': new_access_token})
                else:
                    print("couldnt get the token")
                    return JsonResponse({'error': 'Failed to get new access token'}, status=400)
            else:
                print("the response from spotify was bad")
                return JsonResponse({'error': 'Failed to refresh access token'}, status=400)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    else:
        return JsonResponse({'error': 'no refresh token for user'}, status = 400)
        
    #print(request.user.profile.accessToken)
    #return JsonResponse({'accessToken': accessToken})

@ensure_csrf_cookie
def get_api_key(request):
    if request.user.is_authenticated:  # Optional: Add user authentication check
        return JsonResponse({'apiKey': settings.API_KEY})
    return JsonResponse({'error': 'Unauthorized'}, status=401)


def refresh_access_token(refresh_token):
    conn = http.client.HTTPSConnection("accounts.spotify.com")
    headers = {'Content-Type': 'application/x-www-form-urlencoded'}
    body = urllib.parse.urlencode({
        'grant_type': 'refresh_token',
        'refresh_token': refresh_token,
        'client_id': CLIENT_ID,
        'client_secret': CLIENT_SECRET,
    })

    conn.request("POST", "/api/token", body, headers)
    response = conn.getresponse()
    data = response.read()
    conn.close()

    if response.status == 200:
        return json.loads(data)  # New tokens
    else:
        print(f"Error: {response.status}, {data}")
        return None

@login_required
def refresh_token_view(request):
    refresh_token = request.user.profile.refreshToken
    if not refresh_token:
        return JsonResponse({'error': 'No refresh token available'}, status=400)

    tokens = refresh_access_token(refresh_token)
    if tokens:
        request.user.profile.accessToken = tokens.get('access_token')
        request.user.profile.save()
        return JsonResponse({'message': 'Access token refreshed successfully'})
    return JsonResponse({'error': 'Failed to refresh access token'}, status=400)

@csrf_exempt
@login_required
def save_tokens(request):
    if request.method == 'POST':
        # Get the incoming JSON data from the request
        try:
            body = json.loads(request.body)
            auth_code = body.get('code')  # Extract 'code' from the request body
        except (json.JSONDecodeError, TypeError):
            return JsonResponse({'error': 'Invalid JSON in request body'}, status=400)
        
        if not auth_code:
            return JsonResponse({'error': 'Authorization code is missing'}, status=400)

        # Make the POST request to Spotify's token API to exchange the auth code for tokens
        context = ssl._create_unverified_context()

        conn = http.client.HTTPSConnection("accounts.spotify.com", context=context)
        headers = {'Content-Type': 'application/x-www-form-urlencoded'}
        body = urllib.parse.urlencode({
            'grant_type': 'authorization_code',
            'code': auth_code,
            'redirect_uri': REDIRECT_URI,
            'client_id': CLIENT_ID,
            'client_secret': CLIENT_SECRET,
        })

        try:
            # Send the request
            conn.request("POST", "/api/token", body, headers)
            response = conn.getresponse()
            data = response.read()
            conn.close()

            if response.status == 200:
                tokens = json.loads(data)  # Parse the response as JSON
                access_token = tokens.get('access_token')
                refresh_token = tokens.get('refresh_token')

                # Ensure both tokens are present
                if not access_token or not refresh_token:
                    return JsonResponse({'error': 'Failed to get tokens from Spotify'}, status=400)

                # Save tokens in the user's profile (ensure you have a Profile model)
                profile = request.user.profile  # Assuming the user has a profile model
                profile.access_token = access_token
                profile.refresh_token = refresh_token
                request.user.profile.accessToken = access_token
                request.user.profile.save()
                print("SAVING SAVING SAVING SAVING SAVING SAVING")
                print(request.user.profile.accessToken)
                request.user.profile.refreshToken = refresh_token
                request.user.profile.save()
                print(request.user.profile.refreshToken)
                profile.save()

                return JsonResponse({'message': 'Tokens saved successfully'})
            else:
                return JsonResponse({'error': 'Failed to exchange authorization code for tokens'}, status=400)
        
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

    return JsonResponse({'error': 'Invalid request method'}, status=405)

@login_required
@csrf_exempt
def create_duowrap(request):
    if request.method == 'POST':
        data = json.loads(request.body)

        user_profile1 = request.user.profile
        user_profile2Id = int(data.get('userProfile2Id'))
        if user_profile1.id == user_profile2Id:
            return JsonResponse({'success': False, 'message': 'Cannot invite yourself to a Duo Wrap'}, status=400)
        # Validate UserProfiles
        try:
            user_profile2 = UserProfile.objects.get(id=user_profile2Id)
        except UserProfile.DoesNotExist:
            return JsonResponse({'success': False, 'message': 'Invalid user profile'})

        # Retrieve or create Wrap objects for each user
        wrap1ID = data.get('wrap1')
        try:
              wrap1 = Wrap.objects.get(id = wrap1ID)
        except UserProfile.DoesNotExist:
            return JsonResponse({'success': False, 'message': 'Invalid wrap'})
        
        # Create the DuoWrap object
        duo_wrap = DuoWrap.objects.create(
            wrap1=wrap1,
            wrap2= None,
            user_profile1=user_profile1,
            user_profile2=user_profile2,
            to_display=False
        )

        return JsonResponse({'success': True, 'duowrap_id': duo_wrap.id})

 
def user_selection_view(request):
    users = UserProfile.objects.all()  # Get all users from UserProfile model
    return render(request, 'duoWrap.html', {'users': users})

def get_users(request):
    users = UserProfile.objects.all()
    users_list = [{'id': user.id, 'name': user.user.username} for user in users]  # Adjust attributes
    return JsonResponse(users_list, safe=False)
