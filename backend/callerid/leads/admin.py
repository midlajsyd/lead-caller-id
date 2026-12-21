from django.contrib import admin
from .models import Lead, Interaction


class InteractionInline(admin.TabularInline):
    model = Interaction
    extra = 1


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ("name", "phone_normalized", "location", "pipeline_source", "assigned_agent")
    list_filter = ("pipeline_source", "assigned_agent")
    search_fields = ("name", "phone_raw", "phone_normalized", "location")
    inlines = [InteractionInline]


@admin.register(Interaction)
class InteractionAdmin(admin.ModelAdmin):
    list_display = ("lead", "agent_name", "created_at")
    search_fields = ("lead__name", "summary", "agent_name")