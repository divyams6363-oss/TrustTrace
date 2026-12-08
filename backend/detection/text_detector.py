import re
from .risk_scorer import calculate_risk
from .explanation_engine import explain_signals
from .recommendation_engine import text_recommendations


RULES = [
    ("otp_request", 38, 0.95, r"\b(share|send|tell|give|forward|provide)\b.{0,35}\botp\b|\botp\b.{0,35}\b(share|send|tell|give)\b"),
    ("password_request", 35, 0.92, r"\b(password|pin|cvv)\b.{0,30}\b(send|share|tell|provide|confirm)\b|\b(send|share|tell|provide)\b.{0,30}\b(password|pin|cvv)\b"),
    ("banking_request", 32, 0.88, r"\b(bank account|account number|debit card|credit card|card details|net banking)\b"),
    ("upi_request", 30, 0.88, r"\b(upi|gpay|paytm|phonepe)\b.{0,25}\b(pay|payment|send|transfer|pin)\b"),
    ("kyc_threat", 28, 0.82, r"\bkyc\b.{0,40}\b(update|verify|blocked|suspend|deactivate)\b"),
    ("account_threat", 34, 0.90, r"\b(account|bank|wallet|sim)\b.{0,30}\b(block(ed)?|suspend(ed)?|closed?|deactivat(e|ed))\b"),
    ("lottery_prize", 28, 0.86, r"\b(lottery|prize|won|winner|cashback|refund)\b.{0,35}\b(claim|fee|pay|otp|winner)\b"),
    ("fake_job", 25, 0.80, r"\b(work from home|easy job|earn|salary)\b.{0,35}\b(registration fee|deposit|telegram|whatsapp)\b"),
    ("urgent_payment", 24, 0.78, r"\b(urgent|immediately|within .*minutes|today only|now)\b.{0,35}\b(pay|payment|transfer|fee)\b"),
    ("parcel_scam", 25, 0.82, r"\b(parcel|delivery|courier|customs)\b.{0,40}\b(fee|payment|link|verify|blocked)\b"),
    ("authority_impersonation", 32, 0.84, r"\b(rbi|bank|police|cyber crime|customs|income tax|government)\b.{0,25}\b(officer|department|authority|team|representative)\b"),
    ("shortened_link", 18, 0.70, r"https?://(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly|rb\.gy)/"),
    ("remote_access", 36, 0.92, r"\b(install|download|open)\b.{0,30}\b(anydesk|teamviewer|quick[s]?support|remote access)\b"),
    ("screen_sharing", 33, 0.90, r"\b(screen ?sharing|share (your )?screen|screen view)\b"),
    ("investment_fraud", 28, 0.84, r"\b(invest|trading|crypto|stock)\b.{0,35}\b(guaranteed|double|daily returns?|risk[- ]free)\b"),
]

NEGATION_PATTERNS = (
    r"\b(do not|never|don't|avoid|warning|scam alert|educational example|example of)\b",
)


def normalize_text(text):
    return re.sub(r"\s+", " ", str(text).strip())


def analyze_text(text):
    normalized = normalize_text(text)
    lower = normalized.lower()
    signals = []

    if not lower:
        return {
            "risk_score": 0,
            "risk_level": "LOW",
            "detected_signals": [],
            "explanation": [],
            "recommendations": ["Verify suspicious messages before responding."],
            "disclaimer": "This is a rule-based preliminary risk assessment, not proof of fraud.",
        }

    negated = re.search("|".join(NEGATION_PATTERNS), lower) is not None
    for signal_id, severity, confidence, pattern in RULES:
        if re.search(pattern, lower):
            adjusted_confidence = confidence * 0.45 if negated else confidence
            signals.append({
                "id": signal_id,
                "signal": signal_id,
                "severity": severity,
                "confidence": round(adjusted_confidence, 2),
                "explanation": EXPLANATIONS_TEXT.get(signal_id, "Suspicious pattern detected."),
            })

    score, level = calculate_risk(signals)
    return {
        "risk_score": score,
        "risk_level": level,
        "detected_signals": signals,
        "explanation": explain_signals(signals),
        "recommendations": text_recommendations(signals),
        "disclaimer": "This is a rule-based preliminary risk assessment, not proof or probability of fraud.",
    }


EXPLANATIONS_TEXT = {
    "otp_request": "Request for a one-time password.",
    "password_request": "Request for a password or PIN.",
    "banking_request": "Request for sensitive banking information.",
    "upi_request": "Request involving UPI or payment credentials.",
    "kyc_threat": "Fake KYC or document-update threat.",
    "account_threat": "Threat to block or suspend an account.",
    "lottery_prize": "Prize, refund, or lottery claim pattern.",
    "fake_job": "Unusually easy paid-work or job pattern.",
    "urgent_payment": "Urgent payment demand.",
    "parcel_scam": "Parcel or delivery payment pattern.",
    "authority_impersonation": "Claim of bank or government representation.",
    "shortened_link": "Shortened or concealed link.",
    "remote_access": "Request to install remote-access software.",
    "screen_sharing": "Request to share the device screen.",
    "investment_fraud": "Potential guaranteed-return investment claim.",
}
