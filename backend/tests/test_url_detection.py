from detection.url_detector import analyze_url


def test_suspicious_url():
    result = analyze_url("http://paypal-login.example.com/verify.apk")
    ids = {item["id"] for item in result["detected_signals"]}
    assert "no_https" in ids
    assert "lookalike_brand_name" in ids
    assert "suspicious_file_extension" in ids


def test_invalid_url():
    result = analyze_url("not a valid url")
    assert "invalid_format" in {item["id"] for item in result["detected_signals"]}


def test_private_network_url_blocked_from_high_risk_analysis():
    result = analyze_url("http://127.0.0.1/admin")
    assert "private_network_address" in {item["id"] for item in result["detected_signals"]}
