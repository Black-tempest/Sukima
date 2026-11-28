import os
import sys
import re
import requests
from flask import Flask, jsonify, request
from flask_cors import CORS

sys.path.insert(0, os.path.dirname(__file__))

from auth import auth, get_current_user
from posts import posts_bp
import database
from utils import log

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SUKIMA_SECRET", "dev-secret")

# --- LA LIGNE MAGIQUE POUR VERCEL ---
# Autorise Vercel (et n'importe quel autre domaine) à appeler ton API
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

app.register_blueprint(auth)
app.register_blueprint(posts_bp)

# --- LA ROUTE POUR LE WAKE-UP LOADER ---
@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "awake"}), 200

@app.route("/api/auth/delete", methods=["DELETE"])
def route_delete_account():
    user = get_current_user()
    if not user: return jsonify({"ok": False, "error": "Non autorisé"}), 401
    database.delete_user(user["id"])
    return jsonify({"ok": True, "message": "Compte supprimé"})

@app.route("/api/telegram/webhook", methods=["POST"])
def telegram_webhook():
    data = request.get_json(force=True) or {}
    if "message" in data:
        message = data["message"]
        chat_id = message["chat"]["id"]
        if "contact" in message:
            phone = message["contact"]["phone_number"]
            phone_digits = re.sub(r'\D', '', phone)
            phone_suffix = phone_digits[-8:]
            query = """
                SELECT * FROM pending_verifications 
                WHERE REPLACE(REPLACE(REPLACE(contact, ' ', ''), '+', ''), '-', '') LIKE ?
                ORDER BY expires_at DESC
            """
            verif = database.fetch_one(query, (f"%{phone_suffix}",))
            if verif:
                msg = f"✅ Ton code de vérification Sukima est : {verif['code']}\n\nRetourne sur le site pour le saisir."
                send_telegram_message(chat_id, msg)
            else:
                send_telegram_message(chat_id, "❌ Aucune demande d'inscription en cours pour ce numéro.")
        else:
            text = message.get("text", "")
            if text.startswith("/start"):
                send_telegram_message(chat_id, "Bienvenue sur Sukima ! Clique sur le bouton ci-dessous pour partager ton numéro.", show_button=True)
    return jsonify({"ok": True})

def send_telegram_message(chat_id, text, show_button=False):
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    if not token: return
    url = f"https://api.telegram.org/bot{token}/sendMessage"
    payload = {"chat_id": chat_id, "text": text}
    if show_button:
        payload["reply_markup"] = {"keyboard": [[{"text": "📱 Partager mon numéro", "request_contact": True}]], "resize_keyboard": True, "one_time_keyboard": True}
    try: requests.post(url, json=payload, timeout=10)
    except Exception as e: log("Telegram send error: " + str(e))

database.init()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
