import http.server
import socketserver
import webbrowser
import os
import sys

PORT = 8085
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        super().end_headers()

if __name__ == "__main__":
    os.chdir(DIRECTORY)
    url = f"http://localhost:{PORT}/Castle_Kitchen_Jogo_Completo.html"
    print("=" * 64, flush=True)
    print("  CASTLE KITCHEN: THE LAST RECIPE — 3D GAME SERVER", flush=True)
    print(f"  Acesse no navegador: {url}", flush=True)
    print("=" * 64, flush=True)
    try:
        webbrowser.open(url)
    except Exception:
        pass
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("0.0.0.0", PORT), Handler) as httpd:
        print(f"Servidor ativo em http://localhost:{PORT}/index.html", flush=True)
        httpd.serve_forever()
