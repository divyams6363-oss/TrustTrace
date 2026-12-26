from utils.validators import require_object, require_string


def text_payload(payload):
    payload = require_object(payload)
    return {"message": require_string(payload, "message", 5000)}


def url_payload(payload):
    payload = require_object(payload)
    return {"url": require_string(payload, "url", 2048)}


def digital_payload(payload):
    payload = require_object(payload)
    return {"message": require_string(payload, "message", 5000)}


def app_payload(payload):
    payload = require_object(payload)
    result = {}
    for field in ("name", "package_id", "developer", "source", "description"):
        value = payload.get(field)
        if value is not None:
            if not isinstance(value, str):
                raise ValueError(f"{field} must be a string")
            if len(value) > 500:
                raise ValueError(f"{field} exceeds the maximum length of 500 characters")
            result[field] = value.strip()
    permissions = payload.get("permissions", [])
    if not isinstance(permissions, list):
        raise ValueError("permissions must be an array")
    if len(permissions) > 100:
        raise ValueError("permissions exceeds the maximum list length")
    if any(not isinstance(permission, str) or len(permission) > 100 for permission in permissions):
        raise ValueError("Each permission must be a string under 100 characters")
    result["permissions"] = permissions
    return result
