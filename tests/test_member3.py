import sqlite3
import tempfile
import unittest
from pathlib import Path

from backend.member3 import (
    AuthenticationError,
    ConflictError,
    NotFoundError,
    create_scam_report,
    get_learning_progress,
    get_profile,
    get_user_for_session,
    initialize_database,
    list_scan_history,
    list_scam_reports,
    login_user,
    logout_user,
    record_scan,
    register_user,
    update_learning_progress,
    update_profile,
)
from backend.member3.auth import ValidationError
from backend.member3.db import connect_database


class Member3DatabaseTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "trusttrace.db"
        initialize_database(self.db_path)

    def tearDown(self):
        self.temp_dir.cleanup()

    def create_user(self, email="member@example.com"):
        return register_user(
            self.db_path,
            email,
            "a strong example password",
            "TrustTrace Member",
        )

    def test_database_creation_is_idempotent_and_enforces_foreign_keys(self):
        initialize_database(self.db_path)
        connection = connect_database(self.db_path)
        try:
            self.assertEqual(
                connection.execute("PRAGMA foreign_keys").fetchone()[0],
                1,
            )
            tables = {
                row[0]
                for row in connection.execute(
                    "SELECT name FROM sqlite_master WHERE type = 'table'"
                )
            }
            self.assertTrue(
                {
                    "users",
                    "user_profiles",
                    "auth_sessions",
                    "scam_reports",
                    "scan_history",
                    "learning_progress",
                }.issubset(tables)
            )
            with self.assertRaises(sqlite3.IntegrityError):
                connection.execute(
                    """
                    INSERT INTO scam_reports (user_id, title, details, created_at)
                    VALUES (999, 'Report', 'Details', '2026-01-01T00:00:00+00:00')
                    """
                )
        finally:
            connection.close()

    def test_registration_hashes_password_and_rejects_duplicate_email(self):
        user = self.create_user()
        connection = sqlite3.connect(str(self.db_path))
        try:
            stored_hash, salt = connection.execute(
                "SELECT password_hash, password_salt FROM users WHERE id = ?",
                (user["id"],),
            ).fetchone()
        finally:
            connection.close()
        self.assertNotEqual(stored_hash, b"a strong example password")
        self.assertEqual(len(salt), 16)
        with self.assertRaises(ConflictError):
            self.create_user("MEMBER@example.com")
        with self.assertRaises(ValidationError):
            register_user(self.db_path, "bad-email", "a strong example password")
        with self.assertRaises(ValidationError):
            register_user(self.db_path, "other@example.com", "short")

    def test_login_session_and_logout(self):
        user = self.create_user()
        result = login_user(self.db_path, user["email"], "a strong example password")
        self.assertEqual(get_user_for_session(self.db_path, result.session_token)["id"], user["id"])
        with self.assertRaises(AuthenticationError):
            login_user(self.db_path, user["email"], "incorrect password")
        self.assertTrue(logout_user(self.db_path, result.session_token))
        self.assertFalse(logout_user(self.db_path, result.session_token))
        with self.assertRaises(AuthenticationError):
            get_user_for_session(self.db_path, result.session_token)

    def test_profile_operations_are_scoped_to_user(self):
        user = self.create_user()
        self.assertEqual(get_profile(self.db_path, user["id"])["display_name"], "TrustTrace Member")
        profile = update_profile(self.db_path, user["id"], bio="Learning safely.")
        self.assertEqual(profile["bio"], "Learning safely.")
        with self.assertRaises(ValidationError):
            update_profile(self.db_path, user["id"], display_name="  ")
        with self.assertRaises(NotFoundError):
            get_profile(self.db_path, 999)

    def test_scam_reports_scan_history_and_learning_progress(self):
        user = self.create_user()
        report = create_scam_report(
            self.db_path,
            user["id"],
            "Suspicious message",
            "A sender requested account credentials.",
            "https://example.test/message",
        )
        self.assertEqual(list_scam_reports(self.db_path, user["id"])[0]["id"], report["id"])
        with self.assertRaises(ValidationError):
            create_scam_report(self.db_path, user["id"], "Bad URL", "Details", "javascript:alert(1)")

        scan = record_scan(
            self.db_path,
            user["id"],
            "Urgent account message",
            "The text has suspicious indicators.",
            "suspicious",
            0.87,
        )
        self.assertEqual(list_scan_history(self.db_path, user["id"])[0]["id"], scan["id"])
        with self.assertRaises(ValidationError):
            record_scan(self.db_path, user["id"], "text", "result", "scam", 1.1)

        progress = update_learning_progress(self.db_path, user["id"], "phishing-basics", 100, True)
        self.assertTrue(progress[0]["completed"])
        update_learning_progress(self.db_path, user["id"], "phishing-basics", 40)
        self.assertFalse(get_learning_progress(self.db_path, user["id"])[0]["completed"])
        with self.assertRaises(ValidationError):
            update_learning_progress(self.db_path, user["id"], "phishing-basics", 80, True)


if __name__ == "__main__":
    unittest.main()
