# Sales Caller ID

A lightweight CRM-style caller ID web app built for a sales team. When a call arrives (10–20 second ringing window), it instantly looks up the normalized phone number and opens a **caller context popup** so the sales rep can greet the caller like someone they already know.

## Live Links
- **Live Demo (Frontend):** https://lead-caller-id.vercel.app
- **Backend API:** https://lead-caller-id.onrender.com/api

## Features
- **Instant Incoming Call Popup:** Opens over a blurred backdrop with a **20-second ringing countdown** (blue → amber → red) and live lookup speed (`lookup_ms`).
- **Existing Lead Context:** Displays caller initials avatar, name, **pipeline source** (Seminar, Webinar, College Data, Ads), location, assigned agent, quick opener script, parents' names, and recent call history.
- **New Caller Detection:** Unknown numbers trigger a green **`NEW`** caller popup with a quick form to save name, location, father's name, mother's name, source, and agent.
- **Post-Call Notes:** Add interaction notes directly from the popup so the next agent sees the latest update.
- **All Leads Directory:** Search leads by name or phone and trigger a simulated call popup with one tap.
- **Phone Normalization:** Strips spaces, dashes, and country codes (`+91`, `0`, etc.) to match the last 10 digits reliably.

## Tech Stack
- **Backend:** Django, Django REST Framework, django-cors-headers, SQLite, Gunicorn (deployed on Render)
- **Frontend:** React, Vite, Bootstrap 5, Lucide Icons (deployed on Vercel)

## API Endpoints
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/lookup/?phone=...` | Normalized lookup; returns `existing` or `new`, recent interactions, and `lookup_ms` |
| `GET` | `/api/leads/all/?q=...` | List or search all leads by name or phone |
| `POST` | `/api/leads/` | Create a new lead (including `father_name` and `mother_name`) |
| `POST` | `/api/interactions/` | Add a post-call interaction note |

## Local Setup

### Backend
```bash
cd backend/callerid
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_leads
python manage.py runserver