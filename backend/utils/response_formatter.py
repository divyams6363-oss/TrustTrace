from flask import jsonify


def success_response(data, status=200):
    return jsonify(success=True, data=data), status


def error_response(message, status=400, details=None):
    payload = {"success": False, "error": message}
    if details:
        payload["details"] = details
    return jsonify(payload), status
