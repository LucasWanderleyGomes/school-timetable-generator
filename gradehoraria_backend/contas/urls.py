from django.urls import path
from . import views

urlpatterns = [
    path("registrar/", views.RegistroView.as_view(), name="registrar"),
    path("token/", views.LoginView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", views.RefreshView.as_view(), name="token_refresh"),
    path("eu/", views.EuView.as_view(), name="eu"),
]
