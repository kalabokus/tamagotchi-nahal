#!/usr/bin/env python3
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os
import sys
import webbrowser
import urllib.request

url = "http://127.0.0.1:8765/"
os.chdir(Path(__file__).resolve().parent / "public")

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

if __name__ == "__main__":
    try:
        server = ThreadingHTTPServer(("127.0.0.1", 8765), Handler)
    except OSError:
        with urllib.request.urlopen(url, timeout=2) as response:
            if "<title>Тамагочи Нахал</title>" not in response.read(2048).decode("utf-8"):
                raise
        if "--open" in sys.argv:
            webbrowser.open(url)
        sys.exit(0)
    print("Тамагочи Нахал — " + url, flush=True)
    if "--open" in sys.argv:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()
