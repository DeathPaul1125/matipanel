"""Archivos de contenedores: rutas, listado, montajes y que la ruta nunca entra al texto del script (Windows)."""
import sys, types, os
sys.path.insert(0, sys.argv[1])
TMPD = os.path.realpath(os.environ.get("MP_TMP", ".")).replace(os.sep, "/")
os.environ["MATIPANEL_PREFS"] = TMPD + "/mpprefs.json"
U = types.SimpleNamespace(pw_name="admin", pw_uid=1000, pw_gid=1000, pw_dir="/home/admin", pw_shell="/bin/bash", pw_gecos="")
pwd = types.ModuleType("pwd"); pwd.getpwnam = lambda n: U; pwd.getpwall = lambda: [U]; pwd.getpwuid = lambda u: U
G = types.SimpleNamespace(gr_name="sudo", gr_gid=27, gr_mem=["admin"])
grp = types.ModuleType("grp"); grp.getgrall = lambda: [G]; grp.getgrgid = lambda g: G; grp.getgrnam = lambda n: G
sys.modules.update({"pwd": pwd, "grp": grp})
for n in ("pty", "termios", "fcntl", "pam"):
    sys.modules[n] = types.ModuleType(n)
from app import create_app
from app.modules import cfiles as CF

# Rutas
assert CF.norm("/var/www/html/../html/./storage") == "/var/www/html/storage"
assert CF.norm("//etc") == "/etc" and CF.norm("/") == "/"
assert CF.norm("relativa") is None and CF.norm("/a\x00b") is None and CF.norm("/a\nb") is None and CF.norm(None) is None
assert CF.is_protected("/") and CF.is_protected("/etc") and not CF.is_protected("/var/www/html/storage")

# Listado de stat (Debian y busybox escriben «regular file» / «regular empty file»)
out = ("d|directory|4096|1700000000|755|www-data|www-data|storage\n"
       "-|regular file|120|1700000001|644|www-data|www-data|.env\n"
       "-|regular empty file|0|1700000002|644|root|root|con | barra\n"
       "d|symbolic link|11|1700000003|777|root|root|public\n"
       "-|symbolic link|9|1700000004|777|root|root|roto\n"
       "basura sin campos\n")
e = {x["name"]: x for x in CF.parse_ls(out)}
assert list(e) == ["public", "storage", ".env", "con | barra", "roto"], list(e)  # carpetas (y enlaces a carpeta) primero
assert e["storage"]["kind"] == "dir" and e["storage"]["is_dir"] and e[".env"]["kind"] == "file" and e[".env"]["size"] == 120
assert e["public"]["kind"] == "link" and e["public"]["is_dir"] and not e["roto"]["is_dir"] and e["con | barra"]["kind"] == "file"

# El script real con un sh de verdad: los ARCHIVOS también salen (con «printf "-|"» solo salían las carpetas)
import shutil, subprocess, tempfile
if shutil.which("sh"):
    with tempfile.TemporaryDirectory() as td:
        os.mkdir(td + "/sub"); open(td + "/a b.zip", "w").write("x"); open(td + "/.oculto", "w").write("y")
        r = subprocess.run(["sh", "-c", CF.LS_SCRIPT, "sh", td.replace(os.sep, "/")], capture_output=True, text=True)
        got = {x["name"]: x for x in CF.parse_ls(r.stdout)}
        assert set(got) == {"sub", "a b.zip", ".oculto"} and got["a b.zip"]["size"] == 1 and got["sub"]["is_dir"], (r.stdout, r.stderr)

# Montajes: el más específico gana
mounts = CF.parse_mounts('[{"Type":"volume","Name":"matipanel-rrhh_storage","Destination":"/var/www/html/storage","RW":true},'
                         '{"Type":"bind","Source":"/var/lib/matipanel/apps/rrhh/x","Destination":"/var/www/html/storage/app/x"}]')
assert CF.mount_of("/var/www/html/storage/logs", mounts)["name"] == "matipanel-rrhh_storage"
assert CF.mount_of("/var/www/html/storage/app/x/a.pdf", mounts)["type"] == "bind"
assert CF.mount_of("/var/www/html/app", mounts) is None and CF.mount_of("/var/www/html/storagex", mounts) is None
assert CF.parse_mounts("no json") == []

# Con Docker simulado: contenedor validado y la ruta siempre como argumento ($1)
calls = []
CF.running_containers = lambda: [{"name": "matipanel-rrhh-app_blue-1", "project": "matipanel-rrhh", "image": "x"}]


class R:
    def __init__(self, rc=0, out=b"", err=b""):
        self.returncode, self.stdout, self.stderr = rc, out, err


def fake_run(cmd, **kw):
    calls.append(cmd)
    if cmd[:2] == ["docker", "inspect"]:
        return R(0, "[]", "")
    if "stat -c '%Y-%s'" in cmd[cmd.index("-c") + 1] and "head -c" in cmd[cmd.index("-c") + 1]:
        return R(0, b"1700000000-5\nhola\n")
    return R(0, out.encode())


CF.subprocess.run = fake_run
app = create_app(); c = app.test_client(); c.environ_base['HTTP_ORIGIN'] = 'http://localhost'
with c.session_transaction() as s:
    s["_user_id"] = "admin"
evil = "/var/www/html/$(rm -rf /);x"
r = c.get("/archivos-contenedores/api/ls", query_string={"c": "matipanel-rrhh-app_blue-1", "path": evil})
assert r.status_code == 200, r.get_json()
ex = calls[-2]  # el docker exec (el último es docker inspect)
assert ex[:5] == ["docker", "exec", "-u", "0", "matipanel-rrhh-app_blue-1"] and ex[-1] == evil and evil not in ex[-3]
assert c.get("/archivos-contenedores/api/ls", query_string={"c": "otro; rm -rf /", "path": "/"}).status_code == 404
r = c.get("/archivos-contenedores/api/read", query_string={"c": "matipanel-rrhh-app_blue-1", "path": "/x.txt"}).get_json()
assert r["ok"] and r["content"] == "hola\n" and r["version"] == "1700000000-5", r
r = c.post("/archivos-contenedores/api/delete", json={"c": "matipanel-rrhh-app_blue-1", "path": "/etc"})
assert r.status_code == 400 and "sistema" in r.get_json()["error"]
r = c.post("/archivos-contenedores/api/create", json={"c": "matipanel-rrhh-app_blue-1", "path": "/tmp", "name": "../x"})
assert r.status_code == 400
assert c.get("/archivos-contenedores/").status_code == 200

# Subida: docker exec -i … (llega al volumen, no a la capa del contenedor), con el dueño de la carpeta
import io
sent = {}


def fake_up(cmd, **kw):
    calls.append(cmd)
    if "-i" in cmd[:3]:
        sent["data"], sent["cmd"] = kw["stdin"].read(), cmd
        return R(0, b"", b"")
    return R(0, b"33:33\n")  # stat -c %u:%g de la carpeta (www-data)


CF.subprocess.run = fake_up
UP = "/archivos-contenedores/api/upload"
form = lambda: {"c": "matipanel-rrhh-app_blue-1", "path": "/var/www/html/storage/app", "files": (io.BytesIO(b"hola"), "acta ñ.pdf")}
r = c.post(UP, data=form(), content_type="multipart/form-data")
assert r.get_json()["ok"], r.get_data()
assert sent["data"] == b"hola" and sent["cmd"][:6] == ["docker", "exec", "-i", "-u", "0", "matipanel-rrhh-app_blue-1"]
assert sent["cmd"][-2:] == ["/var/www/html/storage/app/acta ñ.pdf", "33:33"] and not any(x[:2] == ["docker", "cp"] for x in calls)
real_tf = CF.tempfile.TemporaryFile
CF.tempfile.TemporaryFile = lambda *a, **k: (_ for _ in ()).throw(OSError(28, "No space left on device"))
r = c.post(UP, data=form(), content_type="multipart/form-data")
assert r.status_code == 507 and "espacio" in r.get_json()["error"], r.get_data()
CF.tempfile.TemporaryFile = lambda *a, **k: (_ for _ in ()).throw(ValueError("rompió"))
r = c.post(UP, data=form(), content_type="multipart/form-data")
assert r.status_code == 500 and r.get_json()["error"] == "ValueError: rompió"
CF.tempfile.TemporaryFile = real_tf
assert c.post(UP, data={**form(), "files": (io.BytesIO(b"x"), "..")}, content_type="multipart/form-data").status_code == 400

# Pegar y eliminar por lotes: todas las rutas como argumentos; nada del sistema
CF.subprocess.run = fake_run
P = "/archivos-contenedores/api/paste"
C1 = "matipanel-rrhh-app_blue-1"
r = c.post(P, json={"c": C1, "path": "/var/www/html/storage/app/b", "mode": "cut", "paths": ["/var/www/html/storage/app/a.zip", "/var/www/html/storage/app/x"]})
assert r.get_json()["ok"], r.get_json()
assert calls[-1][-4:] == ["cut", "/var/www/html/storage/app/b", "/var/www/html/storage/app/a.zip", "/var/www/html/storage/app/x"], calls[-1]
assert c.post(P, json={"c": C1, "path": "/tmp", "mode": "mover", "paths": ["/a"]}).status_code == 400
assert c.post(P, json={"c": C1, "path": "/tmp", "mode": "copy", "paths": []}).status_code == 400
assert c.post(P, json={"c": C1, "path": "/tmp", "mode": "copy", "paths": ["/a", "/a"]}).status_code == 400
assert c.post(P, json={"c": C1, "path": "/tmp", "mode": "cut", "paths": ["/etc"]}).status_code == 400
assert c.post(P, json={"c": C1, "path": "/etc", "mode": "copy", "paths": ["/a"]}).status_code == 400
r = c.post("/archivos-contenedores/api/delete", json={"c": C1, "paths": ["/var/www/html/storage/app/a", "/var/www/html/storage/app/b c"]})
assert r.get_json()["ok"] and calls[-1][-2:] == ["/var/www/html/storage/app/a", "/var/www/html/storage/app/b c"] and '"$@"' in calls[-1][-4]
assert c.post("/archivos-contenedores/api/delete", json={"c": C1, "paths": ["/var/www/x", "/usr"]}).status_code == 400

# Descomprimir: rutas como argumentos, carpeta nueva junto al zip, nombres raros rechazados
CF.subprocess.run = fake_run
r = c.post("/archivos-contenedores/api/unzip", json={"c": "matipanel-rrhh-app_blue-1", "path": "/var/www/html/storage/app/a.zip", "name": "a"})
assert r.get_json()["path"] == "/var/www/html/storage/app/a", r.get_json()
assert calls[-1][-2:] == ["/var/www/html/storage/app/a.zip", "/var/www/html/storage/app/a"] and "unzip -o -q" in calls[-1][-4]
for bad in ("../x", "", "a/b", ".."):
    assert c.post("/archivos-contenedores/api/unzip", json={"c": "matipanel-rrhh-app_blue-1", "path": "/x.zip", "name": bad}).status_code == 400
assert c.post("/archivos-contenedores/api/unzip", json={"c": "matipanel-rrhh-app_blue-1", "path": "/x.zip", "name": "etc"}).status_code == 400
print("cfiles ok")
