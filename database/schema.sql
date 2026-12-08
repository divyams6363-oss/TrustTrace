PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    password_hash BLOB NOT NULL,
    password_salt BLOB NOT NULL,
    password_iterations INTEGER NOT NULL CHECK (password_iterations >= 100000),
    created_at TEXT NOT NULL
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
