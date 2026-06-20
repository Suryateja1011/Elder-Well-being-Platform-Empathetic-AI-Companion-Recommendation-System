import os
import sqlite3
from datetime import datetime

# Place the database file in the same directory as database.py
DB_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(DB_DIR, "wellbeing.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    print(f"[Database] Initializing SQLite database at: {DB_PATH}")
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create journals table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS journals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT NOT NULL,
        sentiment TEXT NOT NULL,
        confidence REAL NOT NULL,
        timestamp TEXT NOT NULL
    )
    """)
    
    # Create assessments table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS assessments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ucla_score INTEGER NOT NULL,
        social_contacts INTEGER NOT NULL,
        exercise_score INTEGER NOT NULL,
        risk_level TEXT NOT NULL,
        score REAL NOT NULL,
        timestamp TEXT NOT NULL
    )
    """)

    # Create calendar_activities table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS calendar_activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        activity_id INTEGER,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        effort_level TEXT NOT NULL,
        type TEXT NOT NULL,
        effort TEXT NOT NULL,
        timestamp TEXT NOT NULL
    )
    """)
    
    conn.commit()
    conn.close()
    print("[Database] Database tables verified/created successfully.")

def save_journal_entry(text: str, sentiment: str, confidence: float):
    conn = get_db_connection()
    cursor = conn.cursor()
    timestamp = datetime.now().isoformat()
    cursor.execute(
        "INSERT INTO journals (text, sentiment, confidence, timestamp) VALUES (?, ?, ?, ?)",
        (text, sentiment, confidence, timestamp)
    )
    conn.commit()
    conn.close()

def save_assessment(ucla_score: int, social_contacts: int, exercise_score: int, risk_level: str, score: float):
    conn = get_db_connection()
    cursor = conn.cursor()
    timestamp = datetime.now().isoformat()
    cursor.execute(
        "INSERT INTO assessments (ucla_score, social_contacts, exercise_score, risk_level, score, timestamp) VALUES (?, ?, ?, ?, ?, ?)",
        (ucla_score, social_contacts, exercise_score, risk_level, score, timestamp)
    )
    conn.commit()
    conn.close()

def get_journal_history():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, text, sentiment, confidence, timestamp FROM journals ORDER BY timestamp ASC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def get_latest_assessment():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, ucla_score, social_contacts, exercise_score, risk_level, score, timestamp FROM assessments ORDER BY timestamp DESC LIMIT 1")
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def get_recent_journal_sentiments(limit: int = 5):
    """Fetch the most recent N journal entries (sentiment + confidence) for mood trend analysis."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT sentiment, confidence, timestamp FROM journals ORDER BY timestamp DESC LIMIT ?",
        (limit,)
    )
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def save_calendar_activity(activity: dict):
    conn = get_db_connection()
    cursor = conn.cursor()
    timestamp = datetime.now().isoformat()
    # Avoid duplicate titles in calendar
    cursor.execute("SELECT id FROM calendar_activities WHERE title = ?", (activity["title"],))
    exists = cursor.fetchone()
    if exists:
        conn.close()
        return False
        
    cursor.execute(
        """INSERT INTO calendar_activities 
        (activity_id, title, description, category, effort_level, type, effort, timestamp) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            activity.get("id"),
            activity["title"],
            activity["description"],
            activity["category"],
            activity.get("effort_level", "Low Friction"),
            activity["type"],
            activity["effort"],
            timestamp
        )
    )
    conn.commit()
    conn.close()
    return True

def get_calendar_activities():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, activity_id, title, description, category, effort_level, type, effort, timestamp FROM calendar_activities ORDER BY timestamp DESC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def delete_calendar_activity(activity_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM calendar_activities WHERE id = ?", (activity_id,))
    conn.commit()
    conn.close()

