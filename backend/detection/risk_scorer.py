import math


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


def calculate_text_risk(signals):
    """Score distinct text-risk groups and explain each weighted contribution."""
    group_scores = {}
    group_winners = {}
    for signal in signals:
        group = signal.get("score_group") or signal.get("id") or signal.get("signal")
        if not group:
            signal["risk_contribution"] = 0
            continue
        weighted_score = round(
            float(signal.get("risk_weight", signal.get("severity", 0)))
            * float(signal.get("confidence", 1))
        )
        if weighted_score > group_scores.get(group, 0):
            group_scores[group] = weighted_score
            group_winners[group] = signal

    combination_bonus = min(9, max(0, (len(group_scores) - 1) * 3))
    raw_base_score = sum(group_scores.values())
    base_score = min(raw_base_score, 100 - combination_bonus)
    if raw_base_score > base_score and raw_base_score:
        scale = base_score / raw_base_score
        scaled_scores = {
            group: math.floor(points * scale)
            for group, points in group_scores.items()
        }
        remainder = base_score - sum(scaled_scores.values())
        largest_remainders = sorted(
            group_scores,
            key=lambda group: (
                -(group_scores[group] * scale - scaled_scores[group]),
                group,
            ),
        )
        for group in largest_remainders[:remainder]:
            scaled_scores[group] += 1
        group_scores = scaled_scores
    score = max(0, base_score + combination_bonus)
    reasons = []
    for signal in signals:
        signal["risk_contribution"] = 0
    for group, points in group_scores.items():
        signal = group_winners[group]
        signal["risk_contribution"] = points
        reasons.append({
            "id": signal["id"],
            "label": signal.get("label", signal["id"].replace("_", " ").title()),
            "matched_keywords": signal.get("matched_keywords", []),
            "points": points,
            "explanation": signal.get("explanation", ""),
        })
    if combination_bonus:
        reasons.append({
            "id": "combined_indicators",
            "label": "Multiple independent warning signs",
            "matched_keywords": [],
            "points": combination_bonus,
            "explanation": "Several different warning signs appear together.",
        })

    return score, risk_level(score), {
        "base_score": base_score,
        "combination_bonus": combination_bonus,
        "total_score": score,
        "reasons": reasons,
    }
