from flask import current_app, request


class AuthenticationError(RuntimeError):
    pass


def verify_bearer_token():
    authorization = request.headers.get("Authorization", "")
    if not authorization.startswith("Bearer ") or len(authorization.strip()) == 7:
        raise AuthenticationError("A valid Bearer token is required")
    token = authorization.split(" ", 1)[1].strip()
    url = current_app.config.get("SUPABASE_URL")
    key = current_app.config.get("SUPABASE_ANON_KEY")
    if not url or not key:
        raise AuthenticationError("Authentication is not configured")
    try:
        from supabase import create_client
        client = create_client(url, key)
        response = client.auth.get_user(token)
    except Exception as exc:
        raise AuthenticationError("The authentication token is invalid or expired") from exc
    user = getattr(response, "user", None)
    user_id = getattr(user, "id", None) if user else None
    if not user_id:
        raise AuthenticationError("The authentication token is invalid")
    return str(user_id)
