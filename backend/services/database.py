from flask import current_app


class DatabaseUnavailableError(RuntimeError):
    pass


class DatabaseService:
    def _sqlite_path(self):
        from flask import current_app
        return current_app.config.get("SQLITE_DATABASE_PATH")

    def create_report(self, user_id, report_type, report_data):
        sqlite_path = self._sqlite_path()
        if sqlite_path:
            from member3.data import create_scam_report
            category = str(report_data.get("category") or report_type or "Other").strip()
            title = str(report_data.get("title") or category or "Scam report")[:160]
            details = str(
                report_data.get("description") or report_data.get("details") or ""
            ).strip()
            source_url = (
                report_data.get("suspicious_url")
                or report_data.get("source_url")
                or report_data.get("suspiciousContact")
            )
            if not isinstance(source_url, str):
                source_url = None
            if source_url and not source_url.lower().startswith(("http://", "https://")):
                source_url = None
            record = create_scam_report(
                sqlite_path,
                int(user_id),
                title,
                details,
                source_url,
                category=category,
                incident_date=report_data.get("incident_date"),
                financial_loss=report_data.get("financial_loss"),
            )
            record["report_type"] = report_type
            record["data"] = report_data
            record["referenceId"] = "TT-{}".format(record["id"])
            return [record]
        raise DatabaseUnavailableError("Database is not configured.")

    def list_reports(self, user_id):
        sqlite_path = self._sqlite_path()
        if sqlite_path:
            from member3.data import list_scam_reports
            records = list_scam_reports(sqlite_path, int(user_id))
            for record in records:
                record["report_type"] = "scam"
                record["referenceId"] = "TT-{}".format(record["id"])
            return records
        raise DatabaseUnavailableError("Database is not configured.")

    def record_scan(self, user_id, submitted_content, result, verdict, confidence=None):
        sqlite_path = self._sqlite_path()
        if sqlite_path:
            from member3.data import record_scan
            result_text = str(result)[:10000]
            return record_scan(
                sqlite_path,
                int(user_id),
                submitted_content,
                result_text,
                verdict,
                confidence,
            )
        raise DatabaseUnavailableError("Scan history requires the configured SQLite database.")

    def list_scan_history(self, user_id, limit=50, offset=0):
        sqlite_path = self._sqlite_path()
        if sqlite_path:
            from member3.data import list_scan_history
            return list_scan_history(sqlite_path, int(user_id), limit, offset)
        raise DatabaseUnavailableError("Scan history requires the configured SQLite database.")
