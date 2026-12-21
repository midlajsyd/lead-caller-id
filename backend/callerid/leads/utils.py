import re

def normalize_phone(phone: str) -> str:
    digits = re.sub(r"\D", "", str(phone or ""))
    if len(digits) > 10:
        return digits[-10:]
    return digits