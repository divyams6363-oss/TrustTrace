import re
from .risk_scorer import calculate_text_risk
from .explanation_engine import explain_signals
from .recommendation_engine import text_recommendations


RULES = [
    ("urgency", 10, 0.95, r"\b(urgent|immediately|today|act now)\b"),
    ("otp_request", 38, 0.95, r"\b(share|send|tell|give|forward|provide|enter|submit)\b.{0,35}\b(?:your\s+)?(?:otp|one[- ]time (?:password|code)|verification code)\b|\b(?:otp|one[- ]time (?:password|code)|verification code)\b.{0,35}\b(share|send|tell|give|forward|provide|enter|submit)\b"),
    ("login_verification", 35, 0.90, r"\b(?:login|sign[- ]in) verification\b.{0,30}\b(code|password|credentials|otp)\b|\b(enter|provide|send|share|submit)\b.{0,30}\b(?:login|sign[- ]in) verification\b"),
    ("password_request", 35, 0.92, r"\b(password|pin|cvv|banking credentials|login credentials|login details)\b.{0,30}\b(send|share|tell|provide|confirm|enter|submit)\b|\b(send|share|tell|provide|confirm|enter|submit)\b.{0,30}\b(password|pin|cvv|banking credentials|login credentials|login details)\b"),
    ("banking_request", 32, 0.88, r"\b(share|send|provide|enter|submit|confirm)\b.{0,35}\b(bank(?:ing)? credentials|bank account|account number|debit card|credit card|card details|net banking)\b|\b(bank account|account number|debit card|credit card|card details|net banking)\b.{0,35}\b(share|send|provide|enter|submit|confirm)\b"),
    ("upi_request", 30, 0.88, r"\b(upi|gpay|paytm|phonepe)\b.{0,25}\b(pay|payment|send|transfer|pin)\b"),
    ("kyc_threat", 28, 0.82, r"\bkyc\b.{0,55}\b(expir\w*|update\w*|verify|verification|required|blocked|suspend\w*|suspens\w*|deactivat\w*)\b|\b(update|verify)\s+(?:your\s+)?kyc\b"),
    ("account_threat", 34, 0.90, r"\b(account|bank|wallet|sim)\b.{0,35}\b(block\w*|suspend\w*|suspens\w*|restrict\w*|closed?|deactivat\w*)\b|\b(block\w*|suspend\w*|suspens\w*|restrict\w*|deactivat\w*)\b.{0,25}\b(account|bank|wallet|sim)\b"),
    ("lottery_prize", 28, 0.86, r"\b(lottery|prize|won|winner|cashback|refund|winnings?)\b.{0,60}\b(claim|processing fee|fee|pay|otp|cash|winnings?)\b|\b(claim|pay|send)\b.{0,40}\b(lottery|prize|winnings?)\b"),
    ("fake_job", 25, 0.80, r"\b(work[- ]from[- ]home|easy job|job offer|job|employment|hiring|earn|salary)\b.{0,80}\b(registration fee|training fee|processing fee|deposit|pay|payment|telegram|whatsapp)\b|\b(registration fee|training fee|processing fee|deposit)\b.{0,60}\b(job|work|salary|earn)\b"),
    ("suspicious_payment", 30, 0.90, r"\b(transfer|send|pay|submit)\b.{0,30}\b(money|payment|verification fee|processing fee|fee)\b|\b(money|payment|verification fee|processing fee|fee)\b.{0,30}\b(transfer|send|pay|submit)\b"),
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

SAFE_KYC_UPDATE = (
    r"\bkyc\b.{0,35}\b(document|details|information)\b.{0,25}"
    r"\b(successfully|was|has been)\b.{0,20}\b(updated|verified|completed)\b"
    r"|\bkyc\b.{0,15}\b(has been )?(successfully )?(updated|verified|completed)\b"
)

WEIGHTS = {
    "urgency": 10,
    "otp_request": 32,
    "login_verification": 36,
    "password_request": 36,
    "banking_request": 38,
    "upi_request": 40,
    "kyc_threat": 26,
    "account_threat": 22,
    "lottery_prize": 75,
    "fake_job": 80,
    "suspicious_payment": 55,
    "urgent_payment": 50,
}

SCORE_GROUPS = {
    "otp_request": "credential_theft",
    "login_verification": "credential_theft",
    "password_request": "credential_theft",
    "banking_request": "credential_theft",
    "upi_request": "payment_or_lure",
    "lottery_prize": "payment_or_lure",
    "fake_job": "payment_or_lure",
    "suspicious_payment": "payment_or_lure",
    "urgent_payment": "payment_or_lure",
}

SIGNAL_LABELS = {
    "urgency": "Urgent language",
    "otp_request": "OTP or verification-code request",
    "login_verification": "Login verification credential request",
    "password_request": "Password or credential request",
    "banking_request": "Banking information request",
    "upi_request": "UPI or payment credential request",
    "kyc_threat": "KYC verification or expiry threat",
    "account_threat": "Account blocking or suspension threat",
    "lottery_prize": "Prize or lottery payment lure",
    "fake_job": "Job offer with an upfront fee",
    "suspicious_payment": "Suspicious payment request",
    "urgent_payment": "Urgent payment demand",
}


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
            "risk_breakdown": {
                "base_score": 0,
                "combination_bonus": 0,
                "total_score": 0,
                "reasons": [],
            },
            "explanation": [],
            "recommendations": ["Verify suspicious messages before responding."],
            "disclaimer": "This is a rule-based preliminary risk assessment, not proof of fraud.",
        }

    negated = re.search("|".join(NEGATION_PATTERNS), lower) is not None
    for signal_id, severity, confidence, pattern in RULES:
        matches = list(re.finditer(pattern, lower))
        if matches and not (
            signal_id == "kyc_threat" and re.search(SAFE_KYC_UPDATE, lower)
        ):
            matched_keywords = list(dict.fromkeys(
                normalized[match.start():match.end()].strip()
                for match in matches
            ))[:5]
            adjusted_confidence = confidence * 0.45 if negated else confidence
            signals.append({
                "id": signal_id,
                "signal": signal_id,
                "severity": severity,
                "confidence": round(adjusted_confidence, 2),
                "risk_weight": WEIGHTS.get(signal_id, severity),
                "score_group": SCORE_GROUPS.get(signal_id, signal_id),
                "label": SIGNAL_LABELS.get(signal_id, signal_id.replace("_", " ").title()),
                "matched_keywords": matched_keywords,
                "explanation": EXPLANATIONS_TEXT.get(signal_id, "Suspicious pattern detected."),
            })

    score, level, risk_breakdown = calculate_text_risk(signals)
    return {
        "risk_score": score,
        "risk_level": level,
        "detected_signals": signals,
        "risk_breakdown": risk_breakdown,
        "explanation": explain_signals(signals),
        "recommendations": text_recommendations(signals),
        "disclaimer": "This is a rule-based preliminary risk assessment, not proof or probability of fraud.",
    }


EXPLANATIONS_TEXT = {
    "urgency": "Urgent or immediate language pressures the recipient to act quickly.",
    "otp_request": "Request for a one-time password.",
    "login_verification": "The message requests a login verification code or credential.",
    "password_request": "Request for a password or PIN.",
    "banking_request": "Request for sensitive banking information.",
    "upi_request": "Request involving UPI or payment credentials.",
    "kyc_threat": "Fake KYC or document-update threat.",
    "account_threat": "Threat to block or suspend an account.",
    "lottery_prize": "Prize, refund, or lottery claim pattern.",
    "fake_job": "Unusually easy paid-work or job pattern.",
    "suspicious_payment": "Request to transfer money or pay a verification or processing fee.",
    "urgent_payment": "Urgent payment demand.",
    "parcel_scam": "Parcel or delivery payment pattern.",
    "authority_impersonation": "Claim of bank or government representation.",
    "shortened_link": "Shortened or concealed link.",
    "remote_access": "Request to install remote-access software.",
    "screen_sharing": "Request to share the device screen.",
    "investment_fraud": "Potential guaranteed-return investment claim.",
}
