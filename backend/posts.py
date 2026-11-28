from flask import Blueprint, request, jsonify
from auth import get_current_user
import database

posts_bp = Blueprint("posts", __name__)

@posts_bp.route("/api/posts", methods=["GET"])
def route_get_feed():
    try:
        feed = database.get_feed(30)
        formatted_feed = []
        for row in feed:
            formatted_feed.append({
                "id": row["id"],
                "content": row["content"],
                "created_at": row["created_at"],
                "author": {
                    "username": row["username"],
                    "display_name": row["display_name"] or row["username"],
                    "avatar": row["avatar"]
                }
            })
        return jsonify({"ok": True, "posts": formatted_feed})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@posts_bp.route("/api/posts", methods=["POST"])
def route_create_post():
    user = get_current_user()
    if not user:
        return jsonify({"ok": False, "error": "Non autorisé"}), 401

    data = request.get_json(force=True) or {}
    content = str(data.get("content", "")).strip()

    if not content:
        return jsonify({"ok": False, "error": "Le post ne peut pas être vide"}), 400
    if len(content) > 500:
        return jsonify({"ok": False, "error": "Le post est trop long (max 500 caractères)"}), 400

    try:
        post_id = database.create_post(user["id"], content)
        return jsonify({"ok": True, "post_id": post_id})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500
