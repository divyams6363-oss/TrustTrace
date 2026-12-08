def text_recommendations(signals):
    recommendations = [
        "Do not share OTPs, passwords, PINs, or banking details.",
        "Verify the message using the official website or phone number.",
    ]
    ids = {s["id"] for s in signals}
    if ids & {"remote_access", "screen_sharing"}:
        recommendations.append("Do not install remote-access or screen-sharing apps at the caller's request.")
    if ids & {"urgent_payment", "upi_request", "banking_request"}:
        recommendations.append("Do not transfer money until the request is verified independently.")
    if ids & {"authority_impersonation", "account_threat", "kyc_threat"}:
        recommendations.append("Contact the bank or department through information printed on its official website.")
    if ids:
        recommendations.append("Report suspected cybercrime at https://cybercrime.gov.in/")
    return list(dict.fromkeys(recommendations))
