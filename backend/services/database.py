from flask import current_app


class DatabaseUnavailableError(RuntimeError):
    pass


class DatabaseService:
    def _client(self):
        url = current_app.config.get("SUPABASE_URL")
        key = current_app.config.get("SUPABASE_SERVICE_ROLE_KEY") or current_app.config.get("SUPABASE_ANON_KEY")
        if not url or not key:
            raise DatabaseUnavailableError(
                "Database is not configured. SUPABASE_URL and a SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY are required."
            )
        try:
            from supabase import create_client
        except ImportError as exc:
            raise DatabaseUnavailableError("The Supabase Python SDK is not installed.") from exc
        return create_client(url, key)

    def create_report(self, user_id, report_type, report_data):
        client = self._client()
        payload = {
            "user_id": user_id,
            "report_type": report_type,
            "result": report_data,
        }
        response = client.table("reports").insert(payload).execute()
        if getattr(response, "data", None) is None:
            raise RuntimeError("Supabase did not confirm the report insertion")
        return response.data

    def list_reports(self, user_id):
        client = self._client()
        response = (
            client.table("reports")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )
        if getattr(response, "data", None) is None:
            raise RuntimeError("Supabase did not return report data")
        return response.data
