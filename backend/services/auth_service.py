from flask import current_app, request


class AuthenticationError(RuntimeError):
    pass


def verify_bearer_token():
    authorization = request.headers.get("Authorization", "")
    if not authorization.startswith("Bearer ") or len(authorization.strip()) == 7:
        raise AuthenticationError("A valid Bearer token is required")
    token = authorization.split(" ", 1)[1].strip()
    db_path = current_app.config.get("SQLITE_DATABASE_PATH")
    if db_path:
        try:
            from member3.auth import get_user_for_session
            user = get_user_for_session(db_path, token)
            return str(user["id"])
        except Exception:
            pass

    raise AuthenticationError("The authentication token is invalid or expired")
