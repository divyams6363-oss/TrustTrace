from detection.text_detector import analyze_text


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
