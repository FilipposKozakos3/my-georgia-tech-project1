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

def index(request):
    return render(request, 'index.html')

def generate(request):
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
def get_user_accessToken(request):
    user_profile = request.user.profile
    accessToken = user_profile.accessToken
    print(request.user.profile.accessToken)
    return JsonResponse({'accessToken': accessToken})

@ensure_csrf_cookie
def get_api_key(request):
    if request.user.is_authenticated:  # Optional: Add user authentication check
        return JsonResponse({'apiKey': settings.API_KEY})
    return JsonResponse({'error': 'Unauthorized'}, status=401)
