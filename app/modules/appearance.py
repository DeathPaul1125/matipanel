"""Apariencia: personalización del panel por usuario."""
from flask import Blueprint, render_template, jsonify, request
from flask_login import login_required, current_user
from .. import prefs, roles

appearance_bp = Blueprint("appearance", __name__)


@appearance_bp.route("/")
@login_required
def index():
    return render_template("appearance.html", login_look=prefs.login_get(), login_styles=prefs.LOGIN_STYLES,
                           login_texts=prefs.LOGIN_TEXTS,
                           is_admin=roles.role_of(current_user.username)["role"] == "admin")


@appearance_bp.route("/api", methods=["POST"])
@login_required
def save():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        data = {}
    if data.get("reset"):
        new = prefs.clean({})
    else:
        new = {**prefs.get(current_user.username), **data}
    try:
        saved = prefs.save(current_user.username, new)
    except OSError as e:
        return jsonify({"ok": False, "error": f"No se pudo guardar: {e}"}), 500
    return jsonify({"ok": True, "prefs": saved, "css": prefs.css(saved)})


@appearance_bp.route("/login", methods=["POST"])
@login_required
def save_login():
    """Estilo y textos del login: globales, así que solo un administrador."""
    if roles.role_of(current_user.username)["role"] != "admin":
        return jsonify({"ok": False, "error": "Solo un administrador puede cambiar la pantalla de inicio de sesión"}), 403
    data = request.get_json(silent=True)
    data = data if isinstance(data, dict) else {}
    try:
        saved = prefs.login_save({} if data.get("reset") else data)
    except OSError as e:
        return jsonify({"ok": False, "error": f"No se pudo guardar: {e}"}), 500
    return jsonify({"ok": True, "look": saved})
