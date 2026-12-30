#!/usr/bin/env python3
"""Planner: run `python3 app.py`, stop with Ctrl+C."""
import json, os, shutil, webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DIR = Path(__file__).parent
DATA = DIR / "data.json"
PORT = 8765

class Handler(BaseHTTPRequestHandler):
    def reply(self, code, body=b"", kind="application/json"):
        self.send_response(code)
        self.send_header("Content-Type", kind + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def local(self):
        return self.headers.get("Host") in (f"127.0.0.1:{PORT}", f"localhost:{PORT}")

    def do_GET(self):
        if not self.local(): return self.reply(403)
        if self.path == "/":
            return self.reply(200, (DIR / "index.html").read_bytes(), "text/html")
        if self.path == "/data":
            return self.reply(200, DATA.read_bytes() if DATA.exists() else b"{}")
        # stylesheets and scripts, only from inside this folder
        types = {".css": "text/css", ".js": "text/javascript"}
        file = (DIR / self.path.lstrip("/")).resolve()
        if file.suffix in types and DIR.resolve() in file.parents and file.is_file():
            return self.reply(200, file.read_bytes(), types[file.suffix])
        self.reply(404)

    def do_PUT(self):
        if not self.local() or self.path != "/data": return self.reply(403)
        body = self.rfile.read(int(self.headers["Content-Length"]))
        json.loads(body)  # refuse broken data
        if DATA.exists(): shutil.copy(DATA, DIR / "data.bak")
        tmp = DIR / "data.tmp"
        tmp.write_bytes(body)
        os.replace(tmp, DATA)
        self.reply(204)

    def log_message(self, *args): pass

server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
print(f"Planner is at http://127.0.0.1:{PORT}")
webbrowser.open(f"http://127.0.0.1:{PORT}")
try: server.serve_forever()
except KeyboardInterrupt: print("\nBye!")
