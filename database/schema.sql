PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    password_hash BLOB NOT NULL,
    password_salt BLOB NOT NULL,
    password_iterations INTEGER NOT NULL CHECK (password_iterations >= 100000),
    created_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended'))
);

CREATE TABLE IF NOT EXISTS user_profiles (
    user_id INTEGER PRIMARY KEY,
    display_name TEXT CHECK (display_name IS NULL OR length(display_name) BETWEEN 1 AND 80),
    bio TEXT CHECK (bio IS NULL OR length(bio) <= 500),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS auth_sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CHECK (expires_at > created_at)
);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_user_expiry
    ON auth_sessions (user_id, expires_at);

CREATE TABLE IF NOT EXISTS scam_reports (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 160),
    details TEXT NOT NULL CHECK (length(details) BETWEEN 1 AND 10000),
    source_url TEXT CHECK (
        source_url IS NULL OR
        (length(source_url) <= 2048 AND
         (lower(source_url) LIKE 'http://%' OR lower(source_url) LIKE 'https://%'))
    ),
    created_at TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Other',
    description TEXT CHECK (description IS NULL OR length(description) <= 10000),
    suspicious_url TEXT CHECK (
        suspicious_url IS NULL OR
        (length(suspicious_url) <= 2048 AND
         (lower(suspicious_url) LIKE 'http://%' OR lower(suspicious_url) LIKE 'https://%'))
    ),
    status TEXT NOT NULL DEFAULT 'pending',
    incident_date TEXT,
    financial_loss REAL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_scam_reports_user_created
    ON scam_reports (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS scan_history (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    submitted_content TEXT NOT NULL CHECK (length(submitted_content) BETWEEN 1 AND 10000),
    result TEXT NOT NULL CHECK (length(result) BETWEEN 1 AND 10000),
    verdict TEXT NOT NULL CHECK (length(verdict) BETWEEN 1 AND 32),
    confidence REAL CHECK (confidence IS NULL OR confidence BETWEEN 0 AND 1),
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_scan_history_user_created
    ON scan_history (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS learning_progress (
    user_id INTEGER NOT NULL,
    course_key TEXT NOT NULL CHECK (length(course_key) BETWEEN 1 AND 100),
    progress_percent INTEGER NOT NULL CHECK (progress_percent BETWEEN 0 AND 100),
    completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, course_key),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CHECK (completed = 0 OR progress_percent = 100)
);

CREATE TABLE IF NOT EXISTS analyses (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    analysis_type TEXT NOT NULL CHECK (analysis_type IN ('text', 'url', 'digital-arrest', 'app')),
    submitted_content TEXT NOT NULL CHECK (length(submitted_content) BETWEEN 1 AND 10000),
    risk_score INTEGER NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
    risk_level TEXT NOT NULL CHECK (risk_level IN ('LOW', 'MEDIUM', 'HIGH')),
    result_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_analyses_user_created
    ON analyses (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS quiz_questions (
    id INTEGER PRIMARY KEY,
    category TEXT NOT NULL,
    question TEXT NOT NULL,
    options_json TEXT NOT NULL,
    answer_index INTEGER NOT NULL,
    explanation TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);

CREATE TABLE IF NOT EXISTS quiz_results (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    category TEXT,
    score INTEGER NOT NULL CHECK (score >= 0),
    total INTEGER NOT NULL CHECK (total >= 0),
    answers_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
