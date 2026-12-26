def text_recommendations(signals):
    recommendations = [
        "Never share your OTP, password or banking credentials with anyone.",
        "Contact your bank using its official website, app or phone number to verify account notices.",
    ]
    ids = {s["id"] for s in signals}
    if ids & {"remote_access", "screen_sharing"}:
        recommendations.append("Do not install remote-access or screen-sharing apps at the caller's request.")
    if ids & {"urgent_payment", "suspicious_payment", "upi_request", "banking_request"}:
        recommendations.append("Do not transfer money until the request is verified independently.")
    if ids & {"authority_impersonation", "account_threat", "kyc_threat"}:
        recommendations.append("Contact the bank or department through information printed on its official website.")
    if ids & {"fake_job", "lottery_prize"}:
        recommendations.append("Do not pay an upfront fee to claim a prize or receive a job offer.")
    if ids:
        recommendations.append("Report suspected cybercrime at https://cybercrime.gov.in/")
    return list(dict.fromkeys(recommendations))
