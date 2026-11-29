import time
import os
import json
import secrets
import requests
from flask import Blueprint, request, jsonify, make_response
from database import get_user_by_login, get_user_by_username, get_user_by_email, get_user_by_phone, create_user, create_session, delete_expired_sessions, get_user_by_id, save_verification, get_verification, delete_verification, execute
from utils import hash_password, verify_password, generate_token, is_valid_username, is_valid_email, is_valid_password, safe_username, log
from mailer import send_verification_code

auth = Blueprint("auth", __name__)
SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000

def generate_otp():
    chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    return "".join(secrets.choice(chars) for _ in range(6))

def get_current_user():
    from database import get_session
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    if not token: return None
    s = get_session(token)
    if not s or s["expires_at"] < int(time.time() * 1000): return None
    return get_user_by_id(s["user_id"])

@auth.route("/api/auth/request-code", methods=["POST"])
def route_request_code():
    try:
        data = request.get_json(force=True) or {}
        contact = str(data.get("contact", "")).strip()
        method = str(data.get("method", "email")).strip()
        
        if not contact:
            return jsonify({"ok": False, "error": "Contact requis"}), 400

        code = generate_otp()
        verif_id = generate_token()
        
        save_verification(verif_id, contact, code)
        
        if method == "email":
            success = send_verification_code(contact, code)
            if not success:
                return jsonify({"ok": False, "error": "Erreur d'envoi de l'email"}), 500
            return jsonify({"ok": True, "verif_id": verif_id})
        else:
            bot_name = os.environ.get("TELEGRAM_BOT_NAME", "SukimaBot")
            tg_url = f"https://t.me/{bot_name}?start={verif_id}"
            return jsonify({"ok": True, "verif_id": verif_id, "tg_url": tg_url})

    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@auth.route("/api/auth/register", methods=["POST"])
def route_register():
    try:
        data = request.get_json(force=True) or {}
        username = safe_username(data.get("username"))
        contact = str(data.get("contact", "")).strip()
        method = str(data.get("method", "email")).strip()
        
        age = int(data.get("age", 0))
        password = str(data.get("password", ""))
        display_name = str(data.get("display_name", "")).strip() or username
        verif_id = data.get("verif_id")
        otp_code = data.get("otp_code")

        email = contact.lower() if method == "email" else None
        phone = contact if method == "phone" else None

        if not is_valid_username(username): return jsonify({"ok": False, "error": "Nom invalide"}), 400
        if age < 13: return jsonify({"ok": False, "error": "Tu dois avoir au moins 13 ans"}), 400
        if not is_valid_password(password): return jsonify({"ok": False, "error": "Mot de passe trop court"}), 400
        if get_user_by_username(username): return jsonify({"ok": False, "error": "Nom déjà pris"}), 409
        
        if method == "email":
            if not is_valid_email(email): return jsonify({"ok": False, "error": "Email invalide"}), 400
            if get_user_by_email(email): return jsonify({"ok": False, "error": "Email déjà utilisé"}), 409
        else:
            if get_user_by_phone(phone): return jsonify({"ok": False, "error": "Numéro déjà utilisé"}), 409

        verif = get_verification(verif_id)
        if not verif or verif["code"] != otp_code or verif["expires_at"] < int(time.time() * 1000):
            return jsonify({"ok": False, "error": "Code de vérification invalide ou expiré"}), 400

        pwd_hash = hash_password(password)
        user_id = create_user(username, email, phone, age, pwd_hash, display_name)
        delete_verification(verif_id)
        
        token = generate_token()
        expires_at = int(time.time() * 1000) + SESSION_DURATION_MS
        create_session(token, user_id, expires_at)
        delete_expired_sessions()

        user = get_user_by_id(user_id)
        user.pop("password_hash", None)
        return jsonify({"ok": True, "token": token, "user": user})
    except Exception as e:
        log("Register error: " + str(e))
        return jsonify({"ok": False, "error": str(e)}), 500

@auth.route("/api/auth/login", methods=["POST"])
def route_login():
    try:
        data = request.get_json(force=True) or {}
        login_id = str(data.get("username", "")).strip().lower()
        password = str(data.get("password", ""))

        if not login_id or not password:
            return jsonify({"ok": False, "error": "Identifiants manquants"}), 400

        user = get_user_by_login(login_id)
        if not user or not verify_password(password, user["password_hash"]):
            return jsonify({"ok": False, "error": "Identifiants invalides"}), 401

        token = generate_token()
        expires_at = int(time.time() * 1000) + SESSION_DURATION_MS
        create_session(token, user["id"], expires_at)
        delete_expired_sessions()

        user.pop("password_hash", None)
        return jsonify({"ok": True, "token": token, "user": user})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@auth.route("/api/auth/forgot-password", methods=["POST"])
def route_forgot_password():
    try:
        data = request.get_json(force=True) or {}
        contact = str(data.get("contact", "")).strip()
        method = str(data.get("method", "email")).strip()

        if method == "email":
            user = get_user_by_email(contact.lower())
        else:
            user = get_user_by_phone(contact)

        if not user:
            return jsonify({"ok": False, "error": "Aucun compte trouvé avec cet identifiant"}), 404

        code = generate_otp()
        verif_id = generate_token()
        save_verification(verif_id, contact, code)

        if method == "email":
            success = send_verification_code(contact, code)
            if not success:
                return jsonify({"ok": False, "error": "Erreur d'envoi de l'email"}), 500
            return jsonify({"ok": True, "verif_id": verif_id})
        else:
            bot_name = os.environ.get("TELEGRAM_BOT_NAME", "SukimaBot")
            tg_url = f"https://t.me/{bot_name}?start={verif_id}"
            return jsonify({"ok": True, "verif_id": verif_id, "tg_url": tg_url})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@auth.route("/api/auth/reset-password", methods=["POST"])
def route_reset_password():
    try:
        data = request.get_json(force=True) or {}
        contact = str(data.get("contact", "")).strip()
        method = str(data.get("method", "email")).strip()
        verif_id = data.get("verif_id")
        otp_code = data.get("otp_code")
        new_password = str(data.get("new_password", ""))

        if not is_valid_password(new_password):
            return jsonify({"ok": False, "error": "Mot de passe trop court"}), 400

        verif = get_verification(verif_id)
        if not verif or verif["code"] != otp_code or verif["expires_at"] < int(time.time() * 1000):
            return jsonify({"ok": False, "error": "Code de vérification invalide ou expiré"}), 400

        pwd_hash = hash_password(new_password)
        
        if method == "email":
            execute("UPDATE users SET password_hash = ? WHERE email = ?", (pwd_hash, contact.lower()))
        else:
            execute("UPDATE users SET password_hash = ? WHERE phone = ?", (pwd_hash, contact))

        delete_verification(verif_id)
        return jsonify({"ok": True, "message": "Mot de passe mis à jour avec succès"})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

# --- GOOGLE OAUTH ---

@auth.route("/api/auth/google/login", methods=["GET"])
def route_google_login():
    client_id = os.environ.get("GOOGLE_CLIENT_ID")
    redirect_uri = "https://sukima-pc1t.onrender.com/api/auth/google/callback"
    
    if not client_id:
        return jsonify({"ok": False, "error": "Google Client ID manquant"}), 500

    params = {
        "client_id": client_id,
        "redirect_uri": redirect_uri,
        "response_type": "code",
        "scope": "openid email profile",
        "access_type": "offline",
        "prompt": "select_account"
    }
    url = "https://accounts.google.com/o/oauth2/v2/auth?" + "&".join([f"{k}={v}" for k, v in params.items()])
    return jsonify({"ok": True, "url": url})

@auth.route("/api/auth/google/callback", methods=["GET"])
def route_google_callback():
    code = request.args.get("code")
    if not code:
        return "Erreur : Code Google manquant", 400

    client_id = os.environ.get("GOOGLE_CLIENT_ID")
    client_secret = os.environ.get("GOOGLE_CLIENT_SECRET")
    redirect_uri = "https://sukima-pc1t.onrender.com/api/auth/google/callback"

    token_url = "https://oauth2.googleapis.com/token"
    data = {
        "code": code,
        "client_id": client_id,
        "client_secret": client_secret,
        "redirect_uri": redirect_uri,
        "grant_type": "authorization_code"
    }
    res = requests.post(token_url, data=data).json()

    if "access_token" not in res:
        return f"Erreur d'authentification Google: {res}", 400

    userinfo_url = "https://www.googleapis.com/oauth2/v2/userinfo"
    headers = {"Authorization": f"Bearer {res['access_token']}"}
    user_info = requests.get(userinfo_url, headers=headers).json()

    email = user_info.get("email")
    display_name = user_info.get("name", "Utilisateur Google")

    if not email:
        return "Erreur : Impossible de récupérer l'email", 400

    user = get_user_by_email(email)
    
    if not user:
        base_username = safe_username(email.split('@')[0])
        username = base_username
        while get_user_by_username(username):
            username = base_username + str(secrets.randbelow(9999))
        
        pwd_hash = hash_password(generate_token())
        user_id = create_user(username, email, None, 18, pwd_hash, display_name)
        user = get_user_by_id(user_id)

    token = generate_token()
    expires_at = int(time.time() * 1000) + SESSION_DURATION_MS
    create_session(token, user["id"], expires_at)
    delete_expired_sessions()

    user.pop("password_hash", None)
    user_json = json.dumps(user)

    # --- C'EST ICI QUE TOUT SE JOUE ---
    # Remplace l'URL par TON vrai lien Vercel (celui de ta capture d'écran)
    vercel_url = "https://voidsukima.vercel.app/feed.html"

    html = f"""
    <html>
    <body style="background-color: #080a10; color: #fff; font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh;">
        <div style="text-align: center;">
            <h2>Connexion réussie !</h2>
            <p>Redirection vers Sukima...</p>
        </div>
        <script>
            localStorage.setItem('sukima_token', '{token}');
            localStorage.setItem('sukima_user', '{user_json}');
            window.location.href = '{vercel_url}';
        </script>
    </body>
    </html>
    """
    return make_response(html)
