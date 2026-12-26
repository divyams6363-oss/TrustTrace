from detection.text_detector import analyze_text


PHISHING_TEST_MESSAGE = (
    "URGENT! Your bank account will be blocked today. Your KYC has expired. "
    "Verify your account immediately using the link below. Share your OTP to "
    "prevent account suspension."
)


def test_suspicious_text():
    result = analyze_text("Your bank account will be blocked. Share your OTP immediately.")
    assert result["risk_level"] in {"MEDIUM", "HIGH"}
    ids = {item["id"] for item in result["detected_signals"]}
    assert "otp_request" in ids
    assert "account_threat" in ids
    assert result["risk_score"] > 30


def test_safe_text():
    result = analyze_text("Your appointment is confirmed for Tuesday afternoon.")
    assert result["risk_level"] == "LOW"
    assert result["detected_signals"] == []


def test_negated_safety_text_reduces_confidence():
    result = analyze_text("Scam warning: never share your OTP or password.")
    ids = {item["id"] for item in result["detected_signals"]}
    assert "otp_request" in ids
    otp = next(item for item in result["detected_signals"] if item["id"] == "otp_request")
    assert otp["confidence"] < 0.95


def test_urgent_kyc_and_otp_phishing_has_expected_weighted_high_score():
    result = analyze_text(PHISHING_TEST_MESSAGE)

    assert result["risk_level"] == "HIGH"
    assert result["risk_score"] == 90
    assert {
        "urgency",
        "account_threat",
        "kyc_threat",
        "otp_request",
    }.issubset({signal["id"] for signal in result["detected_signals"]})
    assert result["risk_breakdown"]["base_score"] == 81
    assert result["risk_breakdown"]["combination_bonus"] == 9
    assert result["risk_breakdown"]["total_score"] == 90


def test_otp_request_without_additional_threats_is_not_automatically_high():
    result = analyze_text("Please send me your OTP to verify your account.")

    assert result["risk_level"] == "MEDIUM"
    assert result["risk_score"] == 30
    assert "otp_request" in {signal["id"] for signal in result["detected_signals"]}


def test_login_verification_credential_request_is_detected():
    result = analyze_text("Send the login verification code to confirm your account.")

    assert result["risk_level"] == "MEDIUM"
    assert "login_verification" in {
        signal["id"] for signal in result["detected_signals"]
    }


def test_one_time_code_safety_notice_is_low_risk():
    result = analyze_text(
        "Your OTP is 123456. Never share it with anyone; use it only in the official app."
    )

    assert result["risk_level"] == "LOW"
    assert result["risk_score"] < 30


def test_fake_lottery_fee_message_is_high_risk():
    result = analyze_text(
        "Congratulations! You have won a lottery prize. Pay a processing fee to claim your winnings now."
    )

    assert result["risk_level"] == "HIGH"
    assert result["risk_score"] >= 60
    assert "lottery_prize" in {signal["id"] for signal in result["detected_signals"]}


def test_fake_job_registration_fee_message_is_high_risk():
    result = analyze_text(
        "URGENT: You have been selected for a work-from-home job. "
        "Pay a registration fee today to start earning."
    )

    assert result["risk_level"] == "HIGH"
    assert result["risk_score"] >= 60
    assert "fake_job" in {signal["id"] for signal in result["detected_signals"]}


def test_text_score_and_explanation_contributions_are_capped_at_100():
    result = analyze_text(
        "URGENT: Your bank account is restricted and KYC expired. "
        "Share your OTP and password, pay a verification fee, and claim your lottery prize."
    )

    assert result["risk_score"] == 100
    assert sum(reason["points"] for reason in result["risk_breakdown"]["reasons"]) == 100


def test_bank_statement_notification_is_low_risk():
    result = analyze_text("Your bank statement is available.")

    assert result["risk_level"] == "LOW"
    assert result["risk_score"] == 0
    assert result["detected_signals"] == []


def test_successful_kyc_update_notification_is_low_risk():
    result = analyze_text("Your KYC document was successfully updated.")

    assert result["risk_level"] == "LOW"
    assert result["risk_score"] == 0
    assert result["detected_signals"] == []
