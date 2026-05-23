CREATE TABLE IF NOT EXISTS comparisons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    file_a_name TEXT NOT NULL,
    file_b_name TEXT NOT NULL,
    similarity_score REAL NOT NULL,
    diff_text TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
