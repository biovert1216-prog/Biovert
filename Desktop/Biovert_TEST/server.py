import json
import os
import sys
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib import request as urllib_request
from urllib.error import HTTPError, URLError

ROOT = Path(__file__).resolve().parent
HOST = os.environ.get('HOST', '127.0.0.1')
PORT = int(os.environ.get('PORT', '8000'))
WEBHOOK_URL = os.environ.get('N8N_WEBHOOK_URL') or os.environ.get('VITE_N8N_WEBHOOK_URL') or os.environ.get('NEXT_PUBLIC_N8N_WEBHOOK_URL') or 'https://mohamedsaoud.app.n8n.cloud/webhook-test/10263f68-c55c-4bef-b280-092113c177ed'


class Handler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        if self.path.startswith('/api/order'):
            self.send_response(204)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type')
            self.end_headers()
            return
        self.send_response(405)
        self.end_headers()

    def do_GET(self):
        if self.path == '/config.js':
            body = f"window.VITE_N8N_WEBHOOK_URL = {json.dumps('/api/order')};\nwindow.NEXT_PUBLIC_N8N_WEBHOOK_URL = {json.dumps('/api/order')};\n".encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/javascript; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        path = self.translate_path(self.path)
        if not os.path.exists(path) or os.path.isdir(path):
            if self.path.endswith('/'):
                path = os.path.join(path, 'index.html')
            else:
                path = os.path.join(path, 'index.html')
        if not os.path.exists(path):
            self.send_error(404, 'File not found')
            return

        self.send_response(200)
        if path.endswith('.html'):
            self.send_header('Content-Type', 'text/html; charset=utf-8')
        elif path.endswith('.js'):
            self.send_header('Content-Type', 'application/javascript; charset=utf-8')
        elif path.endswith('.css'):
            self.send_header('Content-Type', 'text/css; charset=utf-8')
        else:
            self.send_header('Content-Type', 'application/octet-stream')
        self.send_header('Content-Length', str(os.path.getsize(path)))
        self.end_headers()
        with open(path, 'rb') as f:
            self.wfile.write(f.read())

    def do_POST(self):
        if self.path in {'/api/order', '/proxy', '/proxy.php'}:
            length = int(self.headers.get('Content-Length', '0'))
            body = self.rfile.read(length) if length else b'{}'
            payload = body.decode('utf-8')
            try:
                parsed_payload = json.loads(payload) if payload else {}
            except json.JSONDecodeError:
                parsed_payload = {}

            req = urllib_request.Request(
                WEBHOOK_URL,
                data=json.dumps(parsed_payload).encode('utf-8'),
                headers={'Content-Type': 'application/json'},
                method='POST',
            )
            try:
                with urllib_request.urlopen(req, timeout=20) as response:
                    response_body = response.read().decode('utf-8')
                    status = response.status
            except HTTPError as exc:
                response_body = exc.read().decode('utf-8', 'ignore')
                status = exc.code
            except URLError as exc:
                response_body = str(exc.reason)
                status = 502

            self.send_response(status if 200 <= status < 600 else 200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps({'success': 200 <= status < 300, 'message': response_body}).encode('utf-8'))
            return

        self.send_error(404, 'Not found')

    def log_message(self, format, *args):
        return


if __name__ == '__main__':
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f'Serving on http://{HOST}:{PORT}')
    print(f'Using webhook: {WEBHOOK_URL}')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
