"""Reusable database and account services for TrustTrace Member 3."""

from .auth import (
    AuthenticationError,
    ConflictError,
    register_user,
    login_user,
    logout_user,
    get_user_for_session,
)
from .data import (
    NotFoundError,
    create_scam_report,
    get_profile,
    get_learning_progress,
    list_scan_history,
    list_scam_reports,
    record_scan,
    update_learning_progress,
    update_profile,
)
from .db import initialize_database

__all__ = [
    "AuthenticationError",
    "ConflictError",
    "NotFoundError",
    "create_scam_report",
    "get_learning_progress",
    "get_profile",
    "get_user_for_session",
    "initialize_database",
    "list_scan_history",
    "list_scam_reports",
    "login_user",
    "logout_user",
    "record_scan",
    "register_user",
    "update_learning_progress",
    "update_profile",
]
