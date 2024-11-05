from django.shortcuts import render
from django.contrib.auth.models import User
from django.shortcuts import render, redirect
from django.contrib import messages

def index(request):
    return render(request, 'index.html')

def generate(request):
     return render(request, 'generate.html')

def link(request):
     return render(request, 'link.html')
