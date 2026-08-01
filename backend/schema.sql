CREATE TABLE IF NOT EXISTS messages (
    message_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    department TEXT NOT NULL,
    category TEXT NOT NULL,
    hop_tier TEXT NOT NULL,
    ai_role TEXT NOT NULL,
    priority TEXT NOT NULL,
    published_at DATETIME NOT NULL,
    status TEXT NOT NULL DEFAULT 'Published'
);

CREATE TABLE IF NOT EXISTS ratings (
    rating_id TEXT PRIMARY KEY,
    message_id TEXT NOT NULL,
    clarity INTEGER NOT NULL,
    authenticity INTEGER NOT NULL,
    actionability INTEGER NOT NULL,
    aits_score REAL NOT NULL,
    reactions TEXT,
    rated_at DATETIME NOT NULL,
    FOREIGN KEY (message_id) REFERENCES messages(message_id)
);

CREATE TABLE IF NOT EXISTS flags (
    flag_id TEXT PRIMARY KEY,
    message_id TEXT NOT NULL,
    aits_at_flag REAL NOT NULL,
    flagged_at DATETIME NOT NULL,
    reviewed INTEGER NOT NULL DEFAULT 0,
    reviewed_at DATETIME,
    FOREIGN KEY (message_id) REFERENCES messages(message_id)
);
