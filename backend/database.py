import os
import time
from utils import log, now_ms

TURSO_URL = os.environ.get("TURSO_URL", "").strip()
TURSO_TOKEN = os.environ.get("TURSO_TOKEN", "").strip()

_has_libsql = False
try:
    import libsql_experimental as libsql
    _has_libsql = True
except ImportError:
    pass

_use_turso = False

def _create_conn():
    global _use_turso
    if TURSO_URL and TURSO_TOKEN and _has_libsql:
        _use_turso = True
        return libsql.connect(database=TURSO_URL, auth_token=TURSO_TOKEN)
    import sqlite3
    _use_turso = False
    return sqlite3.connect("sukima.db", check_same_thread=False)

def _run_with_retry(operation):
    for attempt in range(4):
        conn = None
        try:
            conn = _create_conn()
            result = operation(conn)
            conn.close()
            return result
        except Exception as e:
            if conn: conn.close()
            if attempt == 3: raise e
            time.sleep(0.5)

def _row_to_dict(cur, row):
    if row is None: return None
    if isinstance(row, dict): return row
    if cur.description:
        cols = [d[0] for d in cur.description]
        return dict(zip(cols, row))
    return row

def _safe_alter(cur, table, column, definition):
    try: cur.execute("ALTER TABLE " + table + " ADD COLUMN " + column + " " + definition)
    except Exception: pass

def init():
    def op(conn):
        cur = conn.cursor()
        cur.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE,
                phone TEXT UNIQUE,
                phone_verified INTEGER DEFAULT 0,
                age INTEGER,
                password_hash TEXT NOT NULL,
                display_name TEXT,
                avatar TEXT,
                bio TEXT DEFAULT '',
                verified INTEGER DEFAULT 0,
                created_at INTEGER
            )
        """)
        cur.execute("""
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                created_at INTEGER,
                expires_at INTEGER
            )
        """)
        cur.execute("""
            CREATE TABLE IF NOT EXISTS pending_verifications (
                id TEXT PRIMARY KEY,
                contact TEXT NOT NULL,
                code TEXT NOT NULL,
                expires_at INTEGER
            )
        """)
        # LA TABLE POSTS EST ICI
        cur.execute("""
            CREATE TABLE IF NOT EXISTS posts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                content TEXT NOT NULL,
                created_at INTEGER,
                FOREIGN KEY(user_id) REFERENCES users(id)
            )
        """)
        _safe_alter(cur, "users", "phone_verified", "INTEGER DEFAULT 0")
        _safe_alter(cur, "users", "age", "INTEGER")
        conn.commit()
    _run_with_retry(op)
    log("Database initialized")

def execute(query, params=()):
    def op(conn):
        cur = conn.cursor()
        cur.execute(query, params)
        conn.commit()
        return cur
    return _run_with_retry(op)

def execute_last_id(query, params=()):
    def op(conn):
        cur = conn.cursor()
        cur.execute(query, params)
        conn.commit()
        if _use_turso:
            try:
                cur.execute("SELECT last_insert_rowid() AS lid")
                row = cur.fetchone()
                d = _row_to_dict(cur, row)
                if d and d.get("lid") is not None: return d["lid"]
            except Exception: pass
        return getattr(cur, "lastrowid", None)
    return _run_with_retry(op)

def fetch_one(query, params=()):
    def op(conn):
        cur = conn.cursor()
        cur.execute(query, params)
        return _row_to_dict(cur, cur.fetchone())
    return _run_with_retry(op)

def fetch_all(query, params=()):
    def op(conn):
        cur = conn.cursor()
        cur.execute(query, params)
        rows = cur.fetchall()
        return [_row_to_dict(cur, row) for row in rows]
    return _run_with_retry(op)

# --- USERS ---
def get_user_by_id(uid): return fetch_one("SELECT * FROM users WHERE id = ?", (uid,))
def get_user_by_username(username): return fetch_one("SELECT * FROM users WHERE username = ?", (username,))
def get_user_by_email(email): return fetch_one("SELECT * FROM users WHERE email = ?", (email,))
def get_user_by_phone(phone): return fetch_one("SELECT * FROM users WHERE phone = ?", (phone,))
def get_user_by_login(login_id):
    user = fetch_one("SELECT * FROM users WHERE username = ? OR email = ?", (login_id, login_id))
    if not user: user = fetch_one("SELECT * FROM users WHERE phone = ?", (login_id,))
    return user

def create_user(username, email, phone, age, password_hash, display_name):
    user_id = execute_last_id(
        "INSERT INTO users (username, email, phone, age, password_hash, display_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)", 
        (username, email, phone, age, password_hash, display_name, now_ms())
    )
    return user_id

def delete_user(user_id):
    execute("DELETE FROM posts WHERE user_id = ?", (user_id,))
    execute("DELETE FROM sessions WHERE user_id = ?", (user_id,))
    execute("DELETE FROM users WHERE id = ?", (user_id,))

# --- SESSIONS ---
def create_session(token, user_id, expires_at):
    execute("INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)", (token, user_id, now_ms(), expires_at))
def delete_expired_sessions(): execute("DELETE FROM sessions WHERE expires_at < ?", (now_ms(),))
def get_session(token): return fetch_one("SELECT * FROM sessions WHERE token = ?", (token,))

# --- VERIFICATIONS ---
def save_verification(verif_id, contact, code):
    execute("DELETE FROM pending_verifications WHERE contact = ?", (contact,))
    execute("INSERT INTO pending_verifications (id, contact, code, expires_at) VALUES (?, ?, ?, ?)", (verif_id, contact, code, now_ms() + 600000))
def get_verification(verif_id): return fetch_one("SELECT * FROM pending_verifications WHERE id = ?", (verif_id,))
def delete_verification(verif_id): execute("DELETE FROM pending_verifications WHERE id = ?", (verif_id,))
def update_phone_verification(user_id, phone): execute("UPDATE users SET phone = ?, phone_verified = 1 WHERE id = ?", (phone, user_id))

# --- POSTS (C'EST ICI QUE CA MANQUAIT) ---
def create_post(user_id, content):
    post_id = execute_last_id(
        "INSERT INTO posts (user_id, content, created_at) VALUES (?, ?, ?)",
        (user_id, content, now_ms())
    )
    return post_id

def get_feed(limit=20):
    query = """
        SELECT p.id, p.content, p.created_at, u.username, u.display_name, u.avatar 
        FROM posts p 
        JOIN users u ON p.user_id = u.id 
        ORDER BY p.created_at DESC 
        LIMIT ?
    """
    return fetch_all(query, (limit,))
