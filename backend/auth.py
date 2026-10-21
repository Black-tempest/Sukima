import time
import secrets
from flask import Blueprint, request, jsonify
from database import get_user_by_login, get_user_by_username, get_user_by_email, create_user, create_session, delete_expired_sessions, get_user_by_id, save_verification, get_verification, delete_verification
from utils import hash_password, verify_password, generate_token, is_valid_username, is_valid_email, is_valid_password, safe_username, log

auth = Blueprint("auth", __name__)
SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000

def generate_otp():
    chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    return "".join(secrets.choice(chars) for _ in range(6))

@auth.route("/api/auth/request-code", methods=["POST"])
def route_request_code():
    try:
        data = request.get_json(force=True) or {}
        contact = str(data.get("contact", "")).strip().lower()
        
        if not contact:
            return jsonify({"ok": False, "error": "Email ou numéro requis"}), 400

        code = generate_otp()
        verif_id = generate_token()
        
        save_verification(verif_id, contact, code)
        
        # SIMULATION : Normalement on envoie par SMS/Email ici. 
        # Pour l'instant, on renvoie le code pour que tu puisses tester !
        log(f"CODE OTP pour {contact} : {code}")
        return jsonify({"ok": True, "verif_id": verif_id, "debug_code": code})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@auth.route("/api/auth/register", methods=["POST"])
def route_register():
    try:
        data = request.get_json(force=True) or {}
        username = safe_username(data.get("username"))
        email = str(data.get("email", "")).strip().lower()
        phone = str(data.get("phone", "")).strip()
        age = int(data.get("age", 0))
        password = str(data.get("password", ""))
        display_name = str(data.get("display_name", "")).strip() or username
        verif_id = data.get("verif_id")
        otp_code = data.get("otp_code")

        # 1. Vérification des champs de base
        if not is_valid_username(username): return jsonify({"ok": False, "error": "Nom invalide"}), 400
        if not is_valid_email(email): return jsonify({"ok": False, "error": "Email invalide"}), 400
        if age < 13: return jsonify({"ok": False, "error": "Tu dois avoir au moins 13 ans"}), 400
        if not is_valid_password(password): return jsonify({"ok": False, "error": "Mot de passe trop court"}), 400
        if get_user_by_username(username): return jsonify({"ok": False, "error": "Nom déjà pris"}), 409
        if get_user_by_email(email): return jsonify({"ok": False, "error": "Email déjà utilisé"}), 409

        # 2. Vérification du code OTP
        verif = get_verification(verif_id)
        if not verif or verif["code"] != otp_code or verif["expires_at"] < int(time.time() * 1000):
            return jsonify({"ok": False, "error": "Code de vérification invalide ou expiré"}), 400

        # 3. Création du compte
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
