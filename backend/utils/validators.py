def require_string(payload, field, maximum=5000):
    if not isinstance(payload, dict) or field not in payload:
        raise ValueError(f"Missing required field: {field}")
    value = payload[field]
    if not isinstance(value, str):
        raise ValueError(f"{field} must be a string")
    value = value.strip()
    if not value:
        raise ValueError(f"{field} cannot be empty")
    if len(value) > maximum:
        raise ValueError(f"{field} exceeds the maximum length of {maximum} characters")
    return value


def require_object(payload):
    if not isinstance(payload, dict):
        raise ValueError("Request body must be a JSON object")
    return payload
