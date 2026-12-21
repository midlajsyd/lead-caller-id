from django.db import models
from .utils import normalize_phone


class Lead(models.Model):
    PIPELINE_CHOICES = [
        ("seminar", "Seminar"),
        ("webinar", "Webinar"),
        ("college", "College Data"),
        ("ads", "Ads"),
        ("other", "Other"),
    ]

    name = models.CharField(max_length=120)
    phone_raw = models.CharField(max_length=25)
    phone_normalized = models.CharField(max_length=15, db_index=True, unique=True)
    location = models.CharField(max_length=120, blank=True)
    father_name = models.CharField(max_length=120, blank=True)
    mother_name = models.CharField(max_length=120, blank=True)
    pipeline_source = models.CharField(max_length=30, choices=PIPELINE_CHOICES, default="other")
    assigned_agent = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        self.phone_normalized = normalize_phone(self.phone_raw)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.phone_normalized})"


class Interaction(models.Model):
    lead = models.ForeignKey(Lead, on_delete=models.CASCADE, related_name="interactions")
    agent_name = models.CharField(max_length=100)
    summary = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.lead.name} - {self.agent_name}"