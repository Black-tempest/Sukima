import os
import sys

sys.path.insert(0, os.path.dirname(__file__))

from flask import Flask, render_template, jsonify, request
from flask_cors import CORS
from auth import auth
import database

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

if __name__ == "__main__":
    database.init()
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
