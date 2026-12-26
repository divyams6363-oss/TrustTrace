import os
import sys

import pytest

BACKEND_DIR = os.path.dirname(os.path.dirname(__file__))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from app import create_app


@pytest.fixture
def app():
    class TestConfig:
        ENVIRONMENT = "testing"
        LOG_LEVEL = "INFO"
        CORS_ALLOWED_ORIGINS = "*"
        MAX_CONTENT_LENGTH_BYTES = 100000
        SUPABASE_URL = ""
        SUPABASE_ANON_KEY = ""
        SUPABASE_SERVICE_ROLE_KEY = ""

    return create_app(TestConfig)


@pytest.fixture
def client(app):
    return app.test_client()
