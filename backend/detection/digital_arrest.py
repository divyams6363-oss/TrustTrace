import re
from .risk_scorer import calculate_risk
from .recommendation_engine import text_recommendations


def analyze_digital_arrest(text):
    lower = re.sub(r"\s+", " ", str(text).lower())
    rules = [
        ("police_impersonation", 28, 0.90, r"\b(police|cyber crime|cbi|ed|narcotics|customs)\b.{0,20}\b(officer|department|call|court)\b"),
        ("arrest_threat", 30, 0.92, r"\b(arrest|warrant|jail|prison|custody)\b"),
        ("money_demand", 30, 0.90, r"\b(pay|payment|transfer|deposit|fine|fee|lakh|crore|rupees)\b"),
        ("safe_account_transfer", 34, 0.95, r"\b(safe account|mule account|verify account|transfer.*account|hold.*account)\b"),
        ("video_call_threat", 20, 0.82, r"\b(video call|skype|zoom|teams|video conference)\b"),
        ("secrecy_request", 24, 0.88, r"\b(do not tell|don't tell|keep.*secret|confidential|don't disclose|not to anyone)\b"),
        ("otp_or_credentials", 36, 0.95, r"\b(otp|password|pin|bank account|banking details|aadhar|aadhaar)\b"),
        ("psychological_pressure", 18, 0.78, r"\b(now|immediately|urgent|right now|within.*minutes|no delay|don't disconnect)\b"),
    ]
    signals = []
    for signal_id, severity, confidence, pattern in rules:
        if re.search(pattern, lower):
            signals.append({
                "id": signal_id,
                "signal": signal_id,
                "severity": severity,
                "confidence": confidence,
                "explanation": _explanation(signal_id),
            })

    score, level = calculate_risk(signals)
    return {
        "risk_score": score,
        "risk_level": level,
        "detected_signals": signals,
        "explanation": [s["explanation"] for s in signals],
        "recommendations": [
            "End the call and do not share OTPs, passwords, screen access, or money.",
            "No police or government agency conducts an arrest or financial verification solely through a WhatsApp or video call.",
            "Verify independently using official department contact information.",
            "Report at https://cybercrime.gov.in/ or call 1930 in India.",
            "Preserve screenshots, call recordings, and payment details for reporting.",
        ],
        "official_resources": {
            "cybercrime_portal": "https://cybercrime.gov.in/",
            "india_national_helpline": "1930",
        },
        "disclaimer": "This is a heuristic warning indicator, not legal proof or an accusation against any person.",
    }


def _explanation(signal_id):
    return {
        "police_impersonation": "The text claims to involve a police or government authority.",
        "arrest_threat": "The text threatens arrest, jail, custody, or a fake warrant.",
        "money_demand": "The text demands payment or threatens a financial penalty.",
        "safe_account_transfer": "The text requests movement of money to a supposed safe account.",
        "video_call_threat": "The text uses or demands a video call.",
        "secrecy_request": "The text asks the person to hide the matter or remain secret.",
        "otp_or_credentials": "The text requests an OTP or sensitive banking or identity information.",
        "psychological_pressure": "The text uses urgency or pressure to prevent independent verification.",
    }[signal_id]
