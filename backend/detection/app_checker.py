import re
from .risk_scorer import calculate_risk


RISK_PERMISSIONS = {
    "READ_SMS": 24, "RECEIVE_SMS": 24, "SEND_SMS": 18,
    "READ_CONTACTS": 10, "ACCESS_FINE_LOCATION": 12,
    "RECORD_AUDIO": 16, "CAMERA": 8, "READ_CALL_LOG": 14,
    "BIND_ACCESSIBILITY_SERVICE": 30, "SYSTEM_ALERT_WINDOW": 18,
    "REQUEST_INSTALL_PACKAGES": 22, "DEVICE_ADMIN": 25,
    "READ_EXTERNAL_STORAGE": 8, "MANAGE_EXTERNAL_STORAGE": 20,
}

SENSITIVE_SOURCE = {
    "unknown": 18,
    "sideloaded": 18,
    "third_party": 14,
    "apk": 20,
    "unverified": 18,
}


def analyze_app(app):
    app = app or {}
    name = str(app.get("name", "")).strip()
    package = str(app.get("package_id", "")).strip()
    developer = str(app.get("developer", "")).strip()
    source = str(app.get("source", "unknown")).strip().lower()
    description = str(app.get("description", "")).strip()
    permissions = [str(p).strip().upper() for p in app.get("permissions", []) if str(p).strip()]
    signals = []

    if not name:
        signals.append({"id": "missing_app_name", "severity": 8, "confidence": 0.8})
    if package and not re.fullmatch(r"[a-zA-Z][a-zA-Z0-9]*(?:\.[a-zA-Z][a-zA-Z0-9_-]*){2,}", package):
        signals.append({"id": "invalid_package_id", "severity": 18, "confidence": 0.9})
    if not package:
        signals.append({"id": "missing_package_id", "severity": 12, "confidence": 0.8})
    if not developer:
        signals.append({"id": "missing_developer", "severity": 12, "confidence": 0.8})
    if source in SENSITIVE_SOURCE:
        signals.append({"id": "untrusted_source", "severity": SENSITIVE_SOURCE[source], "confidence": 0.85})
    if len(set(permissions)) >= 8:
        signals.append({"id": "excessive_permissions", "severity": 20, "confidence": 0.9})

    seen_permissions = set()
    for permission in set(permissions):
        if permission in RISK_PERMISSIONS:
            seen_permissions.add(permission)
            signals.append({
                "id": f"sensitive_permission:{permission}",
                "severity": RISK_PERMISSIONS[permission],
                "confidence": 0.9,
            })
    if {"READ_SMS", "RECEIVE_SMS", "READ_CONTACTS"} <= seen_permissions:
        signals.append({"id": "dangerous_message_contact_combo", "severity": 24, "confidence": 0.95})
    if {"BIND_ACCESSIBILITY_SERVICE", "SYSTEM_ALERT_WINDOW"} <= seen_permissions:
        signals.append({"id": "accessibility_overlay_combo", "severity": 30, "confidence": 0.95})

    score, level = calculate_risk(signals)
    explanation = {
        "missing_app_name": "The application name was not supplied.",
        "invalid_package_id": "The package identifier has an unusual format.",
        "missing_package_id": "The package identifier was not supplied.",
        "missing_developer": "The developer identity was not supplied.",
        "untrusted_source": "The application source is not an official or verified store.",
        "excessive_permissions": "The application requests many permissions.",
        "dangerous_message_contact_combo": "A combination of SMS and contacts permissions may enable intrusive access.",
        "accessibility_overlay_combo": "Accessibility plus overlay permissions can enable credential capture in a malicious app.",
    }
    detected = []
    for signal in signals:
        explanation_text = explanation.get(signal["id"])
        if not explanation_text and signal["id"].startswith("sensitive_permission:"):
            permission = signal["id"].split(":", 1)[1]
            explanation_text = f"The application requests the sensitive {permission} permission."
        detected.append({
            **signal,
            "signal": signal["id"],
            "explanation": explanation_text or "Potential app safety concern.",
        })
    return {
        "risk_score": score,
        "risk_level": level,
        "detected_signals": detected,
        "explanation": [item["explanation"] for item in detected],
        "recommendations": [
            "Prefer official app stores and verify the publisher name.",
            "Review requested permissions and deny permissions not needed for the app's purpose.",
            "Do not install APK files from unknown links.",
            "This assessment does not scan for malware or prove that an app is safe.",
        ],
        "disclaimer": "This is a permissions-based heuristic assessment, not malware detection.",
    }
