from rest_framework import serializers
from .models import Lead, Interaction


class InteractionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Interaction
        fields = ["id", "lead", "agent_name", "summary", "created_at"]
        read_only_fields = ["id", "created_at"]


class LeadSerializer(serializers.ModelSerializer):
    pipeline_source_display = serializers.CharField(
        source="get_pipeline_source_display", read_only=True
    )

    class Meta:
        model = Lead
        fields = [
            "id",
            "name",
            "phone_raw",
            "phone_normalized",
            "location",
            "father_name",
            "mother_name",
            "pipeline_source",
            "pipeline_source_display",
            "assigned_agent",
            "created_at",
        ]
        read_only_fields = ["id", "phone_normalized", "created_at"]