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
                email TEXT UNIQUE NOT NULL,
                phone TEXT,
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
        _safe_alter(cur, "users", "phone", "TEXT")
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

def get_user_by_id(uid):
    return fetch_one("SELECT * FROM users WHERE id = ?", (uid,))

# --- CES 2 FONCTIONS ÉTAIENT MANQUANTES ---
def get_user_by_username(username):
    return fetch_one("SELECT * FROM users WHERE username = ?", (username,))

def get_user_by_email(email):
    return fetch_one("SELECT * FROM users WHERE email = ?", (email,))
# ------------------------------------------

def get_user_by_login(login_id):
    # Si c'est un numéro, il doit être vérifié pour que la session soit autorisée
    user = fetch_one("SELECT * FROM users WHERE username = ? OR email = ?", (login_id, login_id))
    if not user:
        # Si c'est un numéro de téléphone, on vérifie qu'il est confirmé
        user = fetch_one("SELECT * FROM users WHERE phone = ? AND phone_verified = 1", (login_id,))
    return user

def create_user(username, email, phone, age, password_hash, display_name):
    user_id = execute_last_id(
        "INSERT INTO users (username, email, phone, age, password_hash, display_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)", 
        (username, email, phone, age, password_hash, display_name, now_ms())
    )
    return user_id

def create_session(token, user_id, expires_at):
    execute("INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)", (token, user_id, now_ms(), expires_at))

def delete_expired_sessions():
    execute("DELETE FROM sessions WHERE expires_at < ?", (now_ms(),))

def save_verification(verif_id, contact, code):
    execute("INSERT INTO pending_verifications (id, contact, code, expires_at) VALUES (?, ?, ?, ?)", (verif_id, contact, code, now_ms() + 600000))

def get_verification(verif_id):
    return fetch_one("SELECT * FROM pending_verifications WHERE id = ?", (verif_id,))

def delete_verification(verif_id):
    execute("DELETE FROM pending_verifications WHERE id = ?", (verif_id,))

def update_phone_verification(user_id, phone):
    execute("UPDATE users SET phone = ?, phone_verified = 1 WHERE id = ?", (phone, user_id))
