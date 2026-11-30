#!/usr/bin/env python3
"""
Local editor for the site.

    python3 serve.py          # opens http://127.0.0.1:8000 in your browser

While this runs, the site shows an Edit button (pencil in the left rail, or press E).
Edits save to data/*.json, photos go into media/, and "Publish" commits and pushes
with git. The public copy on GitHub Pages has none of this: it is view-only.

Only listens on 127.0.0.1, so nothing outside your Mac can reach it.
"""
import json, os, re, shutil, subprocess, sys, time, webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, "data")
MEDIA = os.path.join(ROOT, "media")
BACKUPS = os.path.join(ROOT, ".backups")
FILES = {"site", "about", "experiences", "writing", "trips", "library", "projects", "quotes", "photos", "gadgets"}
MAX_UPLOAD = 30 * 1024 * 1024
IMG_EXT = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic"}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def log_message(self, fmt, *args):
        if "/api/" in (args[0] if args else ""):
            sys.stderr.write("  " + (fmt % args) + "\n")

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _json(self, code, obj):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _same_origin(self):
        # refuse writes coming from other websites open in the browser
        origin = self.headers.get("Origin")
        if origin is None:
            return True
        host = urlparse(origin).hostname
        return host in ("127.0.0.1", "localhost")

    def do_GET(self):
        if urlparse(self.path).path == "/api/ping":
            return self._json(200, {"ok": True})
        return super().do_GET()

    def do_POST(self):
        u = urlparse(self.path)
        if not self._same_origin():
            return self._json(403, {"ok": False, "error": "forbidden"})
        n = int(self.headers.get("Content-Length") or 0)
        if n > MAX_UPLOAD:
            return self._json(413, {"ok": False, "error": "too large"})
        body = self.rfile.read(n) if n else b""

        m = re.fullmatch(r"/api/save/([a-z]+)", u.path)
        if m:
            name = m.group(1)
            if name not in FILES:
                return self._json(400, {"ok": False, "error": "unknown file"})
            try:
                obj = json.loads(body.decode("utf-8"))
            except Exception as e:
                return self._json(400, {"ok": False, "error": "bad json: %s" % e})
            path = os.path.join(DATA, name + ".json")
            os.makedirs(BACKUPS, exist_ok=True)
            if os.path.exists(path):
                shutil.copy2(path, os.path.join(BACKUPS, "%s-%s.json" % (name, time.strftime("%Y%m%d-%H%M%S"))))
            tmp = path + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(obj, f, indent=2, ensure_ascii=False)
                f.write("\n")
            os.replace(tmp, path)
            return self._json(200, {"ok": True})

        if u.path == "/api/upload":
            q = parse_qs(u.query)
            d = (q.get("dir") or ["photos"])[0]
            name = (q.get("name") or ["photo.jpg"])[0]
            if not re.fullmatch(r"[a-z0-9][a-z0-9/_-]{0,80}", d) or ".." in d:
                return self._json(400, {"ok": False, "error": "bad folder"})
            base, ext = os.path.splitext(os.path.basename(name).lower())
            base = re.sub(r"[^a-z0-9_-]", "-", base).strip("-")[:60] or "photo"
            if ext not in IMG_EXT:
                return self._json(400, {"ok": False, "error": "images only"})
            folder = os.path.join(MEDIA, d)
            os.makedirs(folder, exist_ok=True)
            out, i = base + ext, 2
            while os.path.exists(os.path.join(folder, out)):
                out, i = "%s-%d%s" % (base, i, ext), i + 1
            with open(os.path.join(folder, out), "wb") as f:
                f.write(body)
            return self._json(200, {"ok": True, "path": "media/%s/%s" % (d, out)})

        if u.path == "/api/publish":
            return self._json(200, publish())

        return self._json(404, {"ok": False, "error": "not found"})


def run(cmd):
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    return p.returncode, (p.stdout + p.stderr).strip()


def publish():
    if not os.path.isdir(os.path.join(ROOT, ".git")):
        return {"ok": False, "output": "This folder isn't a git repository yet.\n\nOne-time setup (see README.md):\n  git init\n  git add -A && git commit -m 'First version'\n  git branch -M main\n  git remote add origin https://github.com/<you>/<repo>.git\n  git push -u origin main\nThen turn on GitHub Pages for the repo (Settings → Pages → main / root)."}
    log = []
    for cmd in (["git", "add", "-A"], ["git", "commit", "-m", "Update site " + time.strftime("%Y-%m-%d %H:%M")], ["git", "push"]):
        code, out = run(cmd)
        log.append("$ " + " ".join(cmd) + "\n" + (out or "(ok)"))
        if code != 0 and not (cmd[1] == "commit" and "nothing to commit" in out):
            return {"ok": False, "output": "\n\n".join(log)}
    return {"ok": True, "output": "\n\n".join(log)}


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    url = "http://127.0.0.1:%d/" % port
    print("\n  Your site is running at %s\n  Press E (or the pencil) to edit. Ctrl+C to stop.\n" % url)
    if "--no-open" not in sys.argv:
        webbrowser.open(url)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\n  Stopped.")
