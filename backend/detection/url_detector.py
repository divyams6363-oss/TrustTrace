import ipaddress
import re
from urllib.parse import urlparse

from .risk_scorer import calculate_risk


SHORTENERS = {"bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly", "rb.gy"}
BRANDS = ("sbi", "hdfc", "icici", "axis", "paypal", "google", "microsoft", "amazon", "phonepe", "paytm")
SUSPICIOUS_EXTENSIONS = {".apk", ".exe", ".zip", ".rar", ".scr", ".js", ".html"}


def _private_host(host):
    host = (host or "").lower().rstrip(".")
    if host in {"localhost"}:
        return True
    try:
        address = ipaddress.ip_address(host)
        return address.is_private or address.is_loopback or address.is_link_local or address.is_reserved
    except ValueError:
        return host.startswith(("10.", "192.168.", "172.")) or host.endswith(".local")


def analyze_url(url):
    raw = str(url).strip()
    signals = []
    if not raw:
        return _url_result(signals + [{"id": "invalid_format", "severity": 20, "confidence": 1.0}])

    parsed = urlparse(raw)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        signals.append({"id": "invalid_format", "severity": 25, "confidence": 1.0})
    host = (parsed.hostname or "").lower()

    if host and _private_host(host):
        signals.append({"id": "private_network_address", "severity": 45, "confidence": 1.0})
    if parsed.scheme == "http":
        signals.append({"id": "no_https", "severity": 12, "confidence": 0.8})
    try:
        ipaddress.ip_address(host)
        signals.append({"id": "ip_address_host", "severity": 28, "confidence": 0.95})
    except ValueError:
        pass
    if parsed.username or parsed.password:
        signals.append({"id": "embedded_credentials", "severity": 40, "confidence": 1.0})
    if host.count(".") >= 3:
        signals.append({"id": "suspicious_subdomain", "severity": 12, "confidence": 0.65})
    if host in SHORTENERS:
        signals.append({"id": "url_shortener", "severity": 18, "confidence": 0.9})
    if "xn--" in host:
        signals.append({"id": "punycode_domain", "severity": 30, "confidence": 0.95})
    if re.search(r"[^\w.\-/:%@]", raw):
        signals.append({"id": "suspicious_characters", "severity": 12, "confidence": 0.75})
    if parsed.port and parsed.port not in {80, 443}:
        signals.append({"id": "unusual_port", "severity": 20, "confidence": 0.85})
    if len(raw) > 180:
        signals.append({"id": "excessively_long_url", "severity": 10, "confidence": 0.65})
    path = parsed.path.lower()
    if any(path.endswith(extension) for extension in SUSPICIOUS_EXTENSIONS):
        signals.append({"id": "suspicious_file_extension", "severity": 25, "confidence": 0.85})

    labels = host.split(".")
    for brand in BRANDS:
        if brand in labels or (brand in host and not host.endswith(f"{brand}.com")):
            if not host.endswith(f"{brand}.com") and not host.endswith(f"{brand}.co.in"):
                signals.append({"id": "lookalike_brand_name", "severity": 26, "confidence": 0.78})
            break

    return _url_result(signals)


def _url_result(signals):
    score, level = calculate_risk(signals)
    explanations = {
        "invalid_format": "The submitted text is not a valid HTTP or HTTPS URL.",
        "private_network_address": "The URL points to a private or local network address.",
        "no_https": "The URL uses unencrypted HTTP.",
        "ip_address_host": "The host is an IP address instead of a domain name.",
        "embedded_credentials": "The URL contains embedded username or password information.",
        "suspicious_subdomain": "The domain contains multiple subdomains.",
        "url_shortener": "The URL uses a shortening service that hides the destination.",
        "punycode_domain": "The domain contains Punycode and may visually imitate another domain.",
        "suspicious_characters": "The URL contains unusual characters.",
        "unusual_port": "The URL uses a port other than the standard web ports.",
        "excessively_long_url": "The URL is unusually long.",
        "suspicious_file_extension": "The URL points to a potentially executable or archive file.",
        "lookalike_brand_name": "The domain contains a brand name but is not on a clearly matching official domain.",
    }
    detected = [{
        "id": s["id"],
        "signal": s["id"],
        "severity": s["severity"],
        "confidence": s["confidence"],
        "explanation": explanations.get(s["id"], "Suspicious URL characteristic."),
    } for s in signals]
    return {
        "risk_score": score,
        "risk_level": level,
        "detected_signals": detected,
        "explanation": [d["explanation"] for d in detected],
        "recommendations": [
            "Do not open the URL if it came from an unsolicited message.",
            "Type the organization's address manually or use a trusted bookmark.",
            "No URL request is fetched or followed by this analysis.",
        ],
        "disclaimer": "This is heuristic URL analysis, not confirmation that the site is malicious.",
    }
