from detection.app_checker import analyze_app


def test_app_permission_assessment():
    result = analyze_app({
        "name": "Loan Helper",
        "package_id": "com.unknown.loan",
        "developer": "Unknown",
        "source": "third_party",
        "permissions": ["READ_SMS", "READ_CONTACTS", "RECEIVE_SMS", "BIND_ACCESSIBILITY_SERVICE", "SYSTEM_ALERT_WINDOW"],
    })
    ids = {item["id"] for item in result["detected_signals"]}
    assert "untrusted_source" in ids
    assert "dangerous_message_contact_combo" in ids
    assert "accessibility_overlay_combo" in ids
