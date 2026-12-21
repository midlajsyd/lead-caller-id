from django.core.management.base import BaseCommand
from leads.models import Lead, Interaction


SAMPLE_LEADS = [
    {
        "name": "Rahul Nair",
        "phone_raw": "+91 98470 11223",
        "location": "Kochi",
        "father_name": "Suresh Nair",
        "mother_name": "Latha Nair",
        "pipeline_source": "seminar",
        "assigned_agent": "Priya",
        "notes": [
            ("Priya", "Attended Kochi career seminar. Interested in full-stack batch starting next month."),
            ("Anjali", "Asked about installment fee options. Promised to confirm with parents."),
        ],
    },
    {
        "name": "Aiswarya Menon",
        "phone_raw": "98951-22334",
        "location": "Kozhikode",
        "father_name": "Ramesh Menon",
        "mother_name": "Meera Menon",
        "pipeline_source": "webinar",
        "assigned_agent": "Arjun",
        "notes": [
            ("Arjun", "Joined Sunday webinar. Wants weekend classes due to college exams."),
        ],
    },
    {
        "name": "Mohammed Fahad",
        "phone_raw": "097450 33445",
        "location": "Malappuram",
        "father_name": "Abdul Rahman",
        "mother_name": "Fathima",
        "pipeline_source": "college",
        "assigned_agent": "Neha",
        "notes": [
            ("Neha", "Collected from MES College final-year data drive."),
            ("Neha", "Very interested in placement assistance. Follow up after semester results."),
        ],
    },
    {
        "name": "Sneha Thomas",
        "phone_raw": "94471 44556",
        "location": "Thrissur",
        "father_name": "Thomas Joseph",
        "mother_name": "Elsy Thomas",
        "pipeline_source": "ads",
        "assigned_agent": "Priya",
        "notes": [],
    },
    {
        "name": "Akash Krishnan",
        "phone_raw": "+91-96330-55667",
        "location": "Thiruvananthapuram",
        "father_name": "Krishnan Kutty",
        "mother_name": "Sandhya",
        "pipeline_source": "seminar",
        "assigned_agent": "Arjun",
        "notes": [
            ("Arjun", "Met at Trivandrum seminar. Comparing Python vs Data Science track."),
            ("Priya", "Sent syllabus PDF on WhatsApp. Waiting for reply."),
        ],
    },
    {
        "name": "Fathima Zahra",
        "phone_raw": "90371 66778",
        "location": "Kannur",
        "father_name": "Basheer",
        "mother_name": "Suhara",
        "pipeline_source": "webinar",
        "assigned_agent": "Neha",
        "notes": [
            ("Neha", "Attended Q&A session. Father asked about hostel facility in Kochi."),
        ],
    },
]


class Command(BaseCommand):
    help = "Seed sample leads and interaction history"

    def handle(self, *args, **options):
        created_count = 0
        for item in SAMPLE_LEADS:
            notes = item.pop("notes")
            lead, created = Lead.objects.get_or_create(
                phone_raw=item["phone_raw"],
                defaults=item,
            )
            item["notes"] = notes
            if created:
                created_count += 1
                for agent, summary in notes:
                    Interaction.objects.create(
                        lead=lead,
                        agent_name=agent,
                        summary=summary,
                    )
        self.stdout.write(self.style.SUCCESS(f"Seeded {created_count} new leads (total: {Lead.objects.count()})."))