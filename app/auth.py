"""Autenticación PAM + 2FA TOTP opcional."""
import grp
import pwd
import time
from flask import Blueprint, render_template, request, redirect, url_for, flash, session
from flask_login import UserMixin, login_user, logout_user, login_required, current_user
from . import totp
from .util import RateLimiter

auth_bp = Blueprint("auth", __name__)
ALLOWED_GROUPS = ("matipanel", "sudo", "wheel", "admin")
limiter = RateLimiter(max_fails=5, window=300)        # por IP (IPv6: por /64)
user_limiter = RateLimiter(max_fails=10, window=900)  # 2º factor, por usuario: no depende de la IP
PENDING_2FA_TTL = 300  # s entre la contraseña correcta y el código 2FA
MAX_USERNAME, MAX_PASSWORD = 64, 4096


class User(UserMixin):
    def __init__(self, username):
        self.id = username
        self.username = username


def load_user(user_id):
    # Revalida en cada request: sacar al usuario del grupo revoca su sesión.
    # Revalida también el rol del panel: «Sin acceso» cierra la sesión en la siguiente petición.
    from . import roles
    return User(user_id) if _user_is_allowed(user_id) and roles.can_login(user_id) else None


def _user_is_allowed(username):
    try:
        user_info = pwd.getpwnam(username)
    except KeyError:
        return False
    user_groups = [g.gr_name for g in grp.getgrall() if username in g.gr_mem]
    try:
        primary = grp.getgrgid(user_info.pw_gid).gr_name
        user_groups.append(primary)
    except KeyError:
        pass
    return any(g in ALLOWED_GROUPS for g in user_groups)


def _valid_credentials_format(username, password):
    """Descarta antes de llegar a pwd/PAM lo que no puede ser un login válido: NUL (ValueError
    en getpwnam y truncado en la cadena C de PAM), caracteres de control/espacios y tamaños absurdos."""
    if not username or not password:
        return False
    if len(username) > MAX_USERNAME or len(password) > MAX_PASSWORD or "\x00" in password:
        return False
    return all(c.isprintable() and not c.isspace() for c in username)


def _authenticate_pam(username, password):
    try:
        import pam
    except ImportError:
        return False
    # pam.pam() localiza libpam con un subprocess (ldconfig): debe crearse en el hilo
    # principal; gevent no permite subprocesos desde su threadpool.
    p = pam.pam()

    def check():
        return p.authenticate(username, password, service="matipanel")
    # PAM bloquea ~2 s al fallar; en un hilo real para no congelar el worker gevent.
    try:
        from gevent import get_hub, monkey
        if monkey.is_module_patched("socket"):
            return get_hub().threadpool.apply(check)
    except ImportError:
        pass
    return check()


@auth_bp.errorhandler(totp.StoreError)
def _tfa_store_error(e):
    # Falla cerrado: si 2fa.json existe pero no se puede leer, nadie entra.
    flash(str(e), "error")
    if current_user.is_authenticated:
        return render_template("security.html", tfa_enabled=False,
                               has_pyotp=totp.HAS_PYOTP, tfa_error=True), 500
    session.pop("pending_2fa_user", None)
    session.pop("pending_2fa_at", None)
    return render_template("login.html"), 500


def _is_recovery_code(code):
    return len(code) == 8 and all(c in "0123456789abcdef" for c in code.lower())


def _check_second_factor(username, code):
    """Valida un código TOTP o de recuperación (este último se consume)."""
    is_recovery = _is_recovery_code(code)
    ok = totp.consume_recovery(username, code) if is_recovery else totp.verify(username, code)
    return ok, is_recovery


def _too_many_attempts(*keys):
    if any(lim.blocked(key) for lim, key in ((limiter, request.remote_addr),) + keys):
        flash("Demasiados intentos fallidos. Espera unos minutos.", "error")
        return True
    return False


def _notify_block(username, second_factor=False):
    """Correo cuando una IP queda bloqueada por intentos fallidos (una vez por IP cada 15 min)."""
    ip = request.remote_addr or "?"
    if not limiter.blocked(ip):
        return
    from . import notify
    what = "códigos 2FA incorrectos" if second_factor else "contraseñas incorrectas"
    notify.event("login_block", f"Bloqueado el acceso desde {ip}",
                 f"La IP {ip} quedó bloqueada 5 minutos en el panel por {what}.\n\n"
                 "Si no fuiste tú, revisa el registro de Auditoría y considera bloquear esa IP en el Firewall.",
                 key=f"login:{ip}", cooldown=900, link="/auditoria/",
                 sections=[{"rows": [("IP", ip, "err"), ("Motivo", what), ("Último usuario intentado", username[:64] or "—")]}])


def _notify_2fa(enabled):
    from . import notify
    user = current_user.username
    notify.event("tfa_change", f"Se {'activó' if enabled else 'desactivó'} el doble factor de {user}",
                 "La cuenta pide ahora un código de la app de autenticación además de la contraseña." if enabled else
                 "La cuenta queda protegida solo con su contraseña. Si no fuiste tú, cambia la contraseña y vuelve a activarlo.",
                 key=f"2fa:{user}:{enabled}", cooldown=60, level="ok" if enabled else "warn", link="/security",
                 sections=[{"rows": [("Usuario", user, None if enabled else "warn"), ("Desde", request.remote_addr or "?")]}])


def _start_session(username):
    """Sesión nueva tras autenticar del todo: nada de la sesión previa (pending_2fa_user,
    datos plantados por un atacante, etc.) sobrevive al login."""
    session.clear()
    session.permanent = True  # aplica PERMANENT_SESSION_LIFETIME
    login_user(User(username), remember=False)
    from . import notify_checks
    notify_checks.login(username, request.remote_addr or "?", request.headers.get("User-Agent", ""))


@auth_bp.context_processor
def _login_look():
    """Estilo y textos del login (Apariencia). ?estilo=… solo cambia el aspecto de esta vista: es para
    previsualizar y no expone nada (lista blanca)."""
    from . import prefs
    look = prefs.login_get()
    preview = request.args.get("estilo")
    if preview in prefs.LOGIN_STYLES:
        look["style"] = preview
    return {"look": look, "look_centered": look["style"] in prefs.LOGIN_CENTERED}


@auth_bp.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        if _too_many_attempts():
            return render_template("login.html"), 429
        # El intento se cuenta justo tras comprobar el límite, antes de leer el formulario o llamar
        # a PAM (que tarda ~2 s en el threadpool): así N peticiones en paralelo no pasan todas la
        # comprobación con el contador en cero. Un login correcto lo reinicia.
        limiter.fail(request.remote_addr)

        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        if not username or not password:
            flash("Ingresa usuario y contraseña.", "error")
            return render_template("login.html"), 400

        # PAM se consulta siempre (también para usuarios que no existen o no tienen permiso):
        # así el tiempo de respuesta no revela qué cuentas son administradoras.
        ok = _valid_credentials_format(username, password)
        ok = _authenticate_pam(username, password) if ok else False
        if ok:
            from . import roles
            ok = roles.can_login(username)
        if not ok or not _user_is_allowed(username):
            # Mismo mensaje en todos los casos para no revelar qué usuarios existen.
            flash("Usuario o contraseña incorrectos, o sin permiso para el panel.", "error")
            _notify_block(username)
            return render_template("login.html"), 401

        if totp.is_enabled(username):
            # El intento por IP sigue contado hasta completar el 2º factor: si se reiniciara aquí,
            # quien conoce la contraseña podría alternar login/2FA y probar códigos sin límite.
            session.clear()
            session["pending_2fa_user"] = username
            session["pending_2fa_at"] = int(time.time())
            return redirect(url_for("auth.login_2fa"))

        limiter.reset(request.remote_addr)
        _start_session(username)
        return redirect(url_for("dashboard.index"))

    return render_template("login.html")


@auth_bp.route("/login/2fa", methods=["GET", "POST"])
def login_2fa():
    username = session.get("pending_2fa_user")
    started = session.get("pending_2fa_at")
    if not username or not isinstance(started, int) or time.time() - started > PENDING_2FA_TTL:
        session.pop("pending_2fa_user", None)
        session.pop("pending_2fa_at", None)
        if username:
            flash("La verificación expiró. Inicia sesión de nuevo.", "error")
        return redirect(url_for("auth.login"))

    if request.method == "POST":
        ukey = "2fa:" + username
        if _too_many_attempts((user_limiter, ukey)):
            return render_template("login_2fa.html"), 429
        limiter.fail(request.remote_addr)  # contado antes de leer y verificar (ver login)
        user_limiter.fail(ukey)

        code = request.form.get("code", "").strip().replace(" ", "")[:64]
        ok, is_recovery = _check_second_factor(username, code)

        if ok:
            limiter.reset(request.remote_addr)
            user_limiter.reset(ukey)
            _start_session(username)
            if is_recovery:
                left = totp.recovery_remaining(username)
                flash(f"Usaste un código de recuperación; te quedan {left}. "
                      "Para obtener códigos nuevos, desactiva y vuelve a activar 2FA en Seguridad.",
                      "info" if left > 2 else "error")
            return redirect(url_for("dashboard.index"))
        flash("Código inválido.", "error")
        _notify_block(username, second_factor=True)
        return render_template("login_2fa.html"), 401

    return render_template("login_2fa.html")


@auth_bp.route("/logout", methods=["POST"])
@login_required
def logout():
    # Solo POST (con la comprobación de Origin global): un <img src="/logout"> en otra web
    # ya no puede cerrar la sesión.
    logout_user()
    session.clear()
    return redirect(url_for("auth.login"))


@auth_bp.route("/security")
@login_required
def security():
    return render_template("security.html",
                           tfa_enabled=totp.is_enabled(current_user.username),
                           has_pyotp=totp.HAS_PYOTP)


@auth_bp.route("/security/2fa/setup")
@login_required
def tfa_setup():
    if not totp.HAS_PYOTP:
        flash("Instala pyotp y qrcode para habilitar 2FA.", "error")
        return redirect(url_for("auth.security"))
    # Sin esto, cualquier link a esta URL sobreescribiría (y desactivaría) el 2FA activo.
    if totp.is_enabled(current_user.username):
        flash("2FA ya está activo. Desactívalo primero para reconfigurarlo.", "info")
        return redirect(url_for("auth.security"))
    secret, codes = totp.generate_secret(current_user.username)
    return _render_setup(secret, codes)


def _render_setup(secret, codes, error=None):
    uri = totp.provisioning_uri(current_user.username, secret)
    return render_template("tfa_setup.html", secret=secret, codes=codes,
                           qr_svg=_qr_svg(uri), error=error)


def _qr_svg(data):
    try:
        import qrcode
        import qrcode.image.svg
    except ImportError:
        return ""
    img = qrcode.make(data, image_factory=qrcode.image.svg.SvgPathImage, box_size=10)
    return img.to_string(encoding="unicode")


@auth_bp.route("/security/2fa/activate", methods=["POST"])
@login_required
def tfa_activate():
    code = request.form.get("code", "").strip().replace(" ", "")[:64]
    if totp.activate(current_user.username, code):
        flash("2FA activado correctamente. Guarda tus códigos de recuperación.", "success")
        _notify_2fa(True)
        return redirect(url_for("auth.security"))
    # Reintento con el MISMO secret: el QR ya escaneado sigue siendo válido.
    secret = totp.pending_secret(current_user.username)
    if not secret:
        flash("No hay una configuración de 2FA pendiente. Empieza de nuevo.", "error")
        return redirect(url_for("auth.security"))
    codes = totp.valid_recovery_codes(current_user.username, request.form.getlist("codes")[:8])
    return _render_setup(secret, codes,
                         error="Código inválido. Revisa la hora del teléfono y vuelve a intentarlo."), 400


@auth_bp.route("/security/2fa/disable", methods=["POST"])
@login_required
def tfa_disable():
    ukey = "2fa:" + current_user.username
    if _too_many_attempts((user_limiter, ukey)):
        return redirect(url_for("auth.security"))
    if not totp.is_enabled(current_user.username):
        return redirect(url_for("auth.security"))
    limiter.fail(request.remote_addr)  # contado antes de leer y verificar (ver login)
    user_limiter.fail(ukey)
    code = request.form.get("code", "").strip().replace(" ", "")[:64]
    ok, _ = _check_second_factor(current_user.username, code) if code else (False, False)
    if not ok:
        flash("Código inválido: para desactivar 2FA ingresa el código actual de tu app "
              "o un código de recuperación.", "error")
        return redirect(url_for("auth.security"))
    limiter.reset(request.remote_addr)
    user_limiter.reset(ukey)
    totp.disable(current_user.username)
    flash("2FA desactivado.", "info")
    _notify_2fa(False)
    return redirect(url_for("auth.security"))
