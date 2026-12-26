EXPLANATIONS = {
    "otp_request": "The message asks for an OTP, which banks and legitimate services normally do not require by text or call.",
    "login_verification": "The message asks for a login verification code or credential.",
    "password_request": "The message asks for a password or PIN.",
    "banking_request": "The message asks for bank, card, or account details.",
    "upi_request": "The message requests a UPI payment or PIN.",
    "kyc_threat": "The message uses a fake KYC or document update threat.",
    "account_threat": "The message threatens account suspension or blocking.",
    "lottery_prize": "The message promises a lottery, refund, or prize.",
    "fake_job": "The message advertises an unusually easy or paid job.",
    "urgent_payment": "The message demands immediate payment or action.",
    "parcel_scam": "The message claims a parcel problem requires payment or personal information.",
    "authority_impersonation": "The message claims to represent a bank or government body.",
    "shortened_link": "A URL shortener may conceal the real destination.",
    "remote_access": "The message asks for installation or use of remote-control software.",
    "screen_sharing": "The message asks for screen sharing or viewing a sensitive screen.",
    "investment_fraud": "The message promises guaranteed or unusually high investment returns.",
    "phishing": "The message combines urgency with a request for credentials or payment.",
}


def explain_signals(signals):
    return list(dict.fromkeys(
        EXPLANATIONS.get(signal["id"], signal.get("explanation", "This pattern was identified as potentially suspicious."))
        for signal in signals
    ))
