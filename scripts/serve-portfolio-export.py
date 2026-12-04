from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path("apps/web/out").resolve()

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_error(self, code, message=None, explain=None):
        fallback = ROOT / "404.html"
        if code == 404 and fallback.is_file():
            body = fallback.read_bytes()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)
            return
        super().send_error(code, message, explain)

if __name__ == "__main__":
    if not (ROOT / "index.html").is_file():
        raise SystemExit("Static export is missing")
    ThreadingHTTPServer(("127.0.0.1", 3000), Handler).serve_forever()
