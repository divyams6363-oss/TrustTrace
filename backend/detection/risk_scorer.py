RISK_LEVELS = ((30, "LOW"), (60, "MEDIUM"), (101, "HIGH"))


def risk_level(score):
    if score < 30:
        return "LOW"
    if score < 60:
        return "MEDIUM"
    return "HIGH"


def calculate_risk(signals):
    """Calculate a transparent capped heuristic score, not a probability."""
    unique = {}
    for signal in signals:
        key = signal.get("id") or signal.get("signal")
        if not key:
            continue
        candidate = float(signal.get("severity", 0)) * float(signal.get("confidence", 1))
        unique[key] = max(unique.get(key, 0), candidate)

    raw = sum(unique.values())
    score = min(100, max(0, round(raw)))
    return score, risk_level(score)
