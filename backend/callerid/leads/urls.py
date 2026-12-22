from django.urls import path
from . import views

urlpatterns = [
    path("lookup/", views.lookup_caller, name="lookup-caller"),
    path("leads/", views.create_lead, name="create-lead"),
    path("leads/all/", views.list_leads, name="list-leads"),
    path("interactions/", views.create_interaction, name="create-interaction"),
]