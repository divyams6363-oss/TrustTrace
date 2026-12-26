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


def test_malformed_url_returns_an_analysis_instead_of_raising():
    for url in ("https://example.com:invalid", "https://[::1"):
        result = analyze_url(url)
        assert "invalid_format" in {item["id"] for item in result["detected_signals"]}


def test_private_network_url_blocked_from_high_risk_analysis():
    result = analyze_url("http://127.0.0.1/admin")
    assert "private_network_address" in {item["id"] for item in result["detected_signals"]}


def test_paypal_impersonation_url_is_medium_or_high_risk():
    result = analyze_url("https://paypal-secure-login.example.com/verify-account")
    assert result["risk_level"] in {"MEDIUM", "HIGH"}
    assert "lookalike_brand_name" in {item["id"] for item in result["detected_signals"]}


def test_official_paypal_domain_is_not_brand_impersonation():
    result = analyze_url("https://www.paypal.com/account/security")
    assert "lookalike_brand_name" not in {item["id"] for item in result["detected_signals"]}
