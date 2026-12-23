# Sales Caller ID — Instant Lead Context CRM

A lightweight full-stack **Django + React (Bootstrap 5)** application built to give sales teams instant caller context the moment a call arrives — so reps greet returning leads like someone they already know instead of asking *"Who is calling?"*

## Problem Solved
Sales enquiries come in from multiple pipelines (*Seminar*, *Webinar*, *College Data*, *Ads*), often months before a follow-up call. When a caller rings back:
- **New Caller (not in DB):** Displays a clear **`NEW CALLER`** badge with a one-click form to save them as a lead.
- **Existing Lead (in DB):** Instantly displays their **name**, **location**, **color-coded pipeline source**, **assigned agent**, **parents' names**, a **1-line quick conversation opener**, and **recent call history** — plus a **post-call note** form to keep records fresh.

## Key Features
- **Smart Phone Normalization:** Automatically strips `+91`, spaces, dashes, and leading `0`s (`normalize_phone`) so `+91 98470-11223`, `09847011223`, and `9847011223` all match the same lead.
- **Sub-10ms Indexed Lookup:** Indexed `phone_normalized` field with live `lookup_ms` timing displayed in the UI.
- **Built-in Call Simulator:** One-click quick test buttons (`Rahul (With History)`, `Sneha (Minimal)`, and a smart `Unknown / New` generator that always picks an unused 10-digit number).
- **All Leads Directory:** Searchable list view (by name or phone) where clicking any lead opens their full caller card.
- **One-Command Seeding:** Includes `python manage.py seed_leads` with realistic sample leads and call history across all pipelines.

## Tech Stack
- **Backend:** Python, Django, Django REST Framework, django-cors-headers, SQLite
- **Frontend:** React, Vite, Bootstrap 5, lucide-react

## Quick Start

### 1. Backend (Django)
```bash
cd backend
python -m venv venv
# Windows
.\venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install django djangorestframework django-cors-headers
cd callerid
python manage.py migrate
python manage.py seed_leads
python manage.py runserver
```
Backend runs at `http://127.0.0.1:8000/`.

### 2. Frontend (React)
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173/`.

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/lookup/?phone=...` | Normalize phone & return `new` or full lead + recent 5 interactions + `lookup_ms` |
| `GET` | `/api/leads/all/?q=...` | List/search all leads by name or phone |
| `POST` | `/api/leads/` | Create a new lead |
| `POST` | `/api/interactions/` | Add a post-call interaction note |

## Sample Test Numbers
- **`9847011223`** or **`+91 98470 11223`** — Rahul Nair (*Seminar*, Kochi, with past notes)
- **`9447144556`** — Sneha Thomas (*Ads*, Thrissur, minimal history)
- **`98951-22334`** — Aiswarya Menon (*Webinar*, Kozhikode)
- **`097450 33445`** — Mohammed Fahad (*College Data*, Malappuram)
- **Any unused 10-digit number** (or click **Unknown / New**) — Shows **`NEW CALLER`** card