import time
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Lead
from .serializers import LeadSerializer, InteractionSerializer
from .utils import normalize_phone


@api_view(["GET"])
def lookup_caller(request):
    phone_raw = request.query_params.get("phone", "").strip()
    phone_norm = normalize_phone(phone_raw)

    if not phone_norm:
        return Response(
            {"error": "Please provide a valid phone number."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    start = time.perf_counter()
    lead = Lead.objects.filter(phone_normalized=phone_norm).first()
    lookup_ms = round((time.perf_counter() - start) * 1000, 2)

    if not lead:
        return Response({
            "status": "new",
            "phone": phone_norm,
            "lookup_ms": lookup_ms,
        })

    recent_interactions = lead.interactions.all()[:5]
    return Response({
        "status": "existing",
        "lead": LeadSerializer(lead).data,
        "recent_interactions": InteractionSerializer(recent_interactions, many=True).data,
        "lookup_ms": lookup_ms,
    })


@api_view(["POST"])
def create_lead(request):
    serializer = LeadSerializer(data=request.data)
    if serializer.is_valid():
        lead = serializer.save()
        return Response(LeadSerializer(lead).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
def create_interaction(request):
    serializer = InteractionSerializer(data=request.data)
    if serializer.is_valid():
        interaction = serializer.save()
        return Response(
            InteractionSerializer(interaction).data,
            status=status.HTTP_201_CREATED,
        )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(["GET"])
def list_leads(request):
    search = request.query_params.get("q", "").strip()
    leads = Lead.objects.all().order_by("-created_at")
    if search:
        leads = leads.filter(name__icontains=search) | leads.filter(phone_normalized__icontains=search)
    return Response(LeadSerializer(leads, many=True).data)