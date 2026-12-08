from detection.digital_arrest import analyze_digital_arrest


def test_digital_arrest_detection():
    text = "I am a cyber crime police officer. A warrant has been issued. Transfer money to a safe account and do not tell anyone."
    result = analyze_digital_arrest(text)
    assert result["risk_level"] == "HIGH"
    ids = {item["id"] for item in result["detected_signals"]}
    assert "police_impersonation" in ids
    assert "arrest_threat" in ids
    assert "safe_account_transfer" in ids


def test_normal_government_text_is_not_arrest_scam():
    result = analyze_digital_arrest("The income tax department published a notice on its official website.")
    assert result["risk_score"] < 60
