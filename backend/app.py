import os
import sys
import re
import requests
from flask import Flask, render_template, jsonify, request
from flask_cors import CORS

sys.path.insert(0, os.path.dirname(__file__))

from auth import auth
import database
from utils import log

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
app = Flask(__name__, template_folder=os.path.join(BASE_DIR, "templates"), static_folder=os.path.join(BASE_DIR, "static"))

app.config["SECRET_KEY"] = os.environ.get("SUKIMA_SECRET", "dev-secret")
CORS(app, supports_credentials=True)
app.register_blueprint(auth)

@app.route("/", methods=["GET"])
@app.route("/login", methods=["GET"])
def page_login():
    return render_template("auth.html")

@app.route("/register", methods=["GET"])
def page_register():
    return render_template("auth.html")

@app.route("/feed", methods=["GET"])
def page_feed():
    return "<h1>Bienvenue sur le Feed !</h1><p>La connexion marche.</p>"

@app.route("/api/telegram/webhook", methods=["POST"])
def telegram_webhook():
    data = request.get_json(force=True) or {}
    
    if "message" in data:
        message = data["message"]
        chat_id = message["chat"]["id"]
        
        if "contact" in message:
            phone = message["contact"]["phone_number"]
            
            # On ne garde que les chiffres du numéro envoyé par Telegram
            phone_digits = re.sub(r'\D', '', phone)
            # On garde les 8 derniers chiffres pour comparer
            phone_suffix = phone_digits[-8:]
            
            # On nettoie aussi la colonne contact dans la base avant de comparer
            query = """
                SELECT * FROM pending_verifications 
                WHERE REPLACE(REPLACE(REPLACE(contact, ' ', ''), '+', ''), '-', '') LIKE ?
            """
            verif = database.fetch_one(query, (f"%{phone_suffix}",))
            
            if verif:
                msg = f"✅ Ton code de vérification Sukima est : {verif['code']}\n\nRetourne sur le site pour le saisir."
                send_telegram_message(chat_id, msg)
            else:
                send_telegram_message(chat_id, "❌ Aucune demande d'inscription en cours pour ce numéro. Retourne sur le site Sukima.")
        else:
            text = message.get("text", "")
            if text.startswith("/start"):
                send_telegram_message(chat_id, "Bienvenue sur Sukima ! Clique sur le bouton ci-dessous pour partager ton numéro de téléphone et recevoir ton code.", show_button=True)

    return jsonify({"ok": True})

def send_telegram_message(chat_id, text, show_button=False):
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    if not token: 
        log("ERREUR: TELEGRAM_BOT_TOKEN manquant")
        return
    
    url = f"https://api.telegram.org/bot{token}/sendMessage"
    payload = {"chat_id": chat_id, "text": text}
    
    if show_button:
        payload["reply_markup"] = {
            "keyboard": [[{"text": "📱 Partager mon numéro", "request_contact": True}]],
            "resize_keyboard": True,
            "one_time_keyboard": True
        }
        
    try:
        requests.post(url, json=payload, timeout=10)
    except Exception as e:
        log("Telegram send error: " + str(e))

# Initialisation de la base au démarrage pour Render
database.init()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
