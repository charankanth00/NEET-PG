"""Local development API with read-only catalog and Gemini practice generation.
Future FastAPI migration can reuse services/catalog_service.py unchanged.
"""
import json
import os
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

# Only local Vite development pages may read this development API cross-origin.
DEV_ORIGINS = {"http://localhost:5173", "http://127.0.0.1:5173"}
from ..services import catalog_service as svc
from ..services import practice_service

GENERATION_LOCK = threading.BoundedSemaphore(2)

class CatalogHandler(BaseHTTPRequestHandler):
    def respond(self, status: int, payload):
        body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control','no-store')
        origin = self.headers.get('Origin', '')
        if origin in DEV_ORIGINS:
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Vary', 'Origin')
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        params = parse_qs(parsed.query)
        path = parsed.path
        if path == '/api/practice/status': return self.respond(200, practice_service.configuration())
        if path == '/api/practice/bank':
            kind = params.get('kind', ['mcqs'])[0]
            subject = params.get('subject', [''])[0]
            module = params.get('module', [''])[0]
            return self.respond(200, practice_service.bank_stats(kind, subject, module))
        if path == '/api/health': return self.respond(200, {'status':'ok','stage':'phase-1-development'})
        if path == '/api/catalog': return self.respond(200, svc.full_catalog())
        if path == '/api/sections': return self.respond(200, {'items':svc.list_sections()})
        if path == '/api/chapters': return self.respond(200, {'items':svc.list_chapters(params.get('section',[None])[0])})
        if path == '/api/units': return self.respond(200, {'items':svc.list_units(params.get('chapter',[None])[0],params.get('q',[''])[0][:100])})
        if path.startswith('/api/units/'):
            unit = svc.get_unit(path.removeprefix('/api/units/'))
            return self.respond(200,unit) if unit else self.respond(404,{'error':'unit not found'})
        return self.respond(404, {'error':'not found'})

    def do_POST(self):
        parsed_path = urlparse(self.path).path
        if parsed_path not in {'/api/practice/generate', '/api/catalog/verify-unit'}:
            return self.respond(405, {'error': 'method not allowed'})
        # Local development only; reject cross-site form posts before spending API quota.
        origin = self.headers.get('Origin')
        if origin and origin not in {'http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5174', 'http://127.0.0.1:5174'}:
            return self.respond(403, {'error': 'Origin not allowed'})
        if self.headers.get('Content-Type', '').split(';')[0] != 'application/json':
            return self.respond(415, {'error': 'Use application/json'})
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= 65_536:
                return self.respond(413, {'error': 'Request is empty or too large'})
            data = json.loads(self.rfile.read(size))
        except (ValueError, UnicodeError):
            return self.respond(400, {'error': 'Invalid JSON request'})

        if parsed_path == '/api/catalog/verify-unit':
            unit_id = data.get('unitId', '')
            reviewer_name = data.get('reviewerName', '')
            reviewer_title = data.get('reviewerTitle', '')
            notes = data.get('notes', '')
            if not unit_id:
                return self.respond(400, {'error': 'unitId is required'})
            res = svc.verify_unit_permanently(unit_id, reviewer_name, reviewer_title, notes)
            return self.respond(200, res)

        if not GENERATION_LOCK.acquire(blocking=False):
            return self.respond(429, {'error': 'Generation is busy. Please try again shortly.'})
        try:
            return self.respond(200, practice_service.generate(data))
        except practice_service.PracticeError as error:
            return self.respond(error.status, {'error': str(error)})
        finally:
            GENERATION_LOCK.release()


def load_env_file():
    from pathlib import Path
    current = Path(__file__).resolve().parent
    for candidate in (current / '.env', current.parent / '.env', current.parent.parent / '.env'):
        if candidate.is_file():
            try:
                with open(candidate, 'r', encoding='utf-8') as f:
                    for line in f:
                        line = line.strip()
                        if line and not line.startswith('#') and '=' in line:
                            k, v = line.split('=', 1)
                            k, v = k.strip(), v.strip().strip('"').strip("'")
                            if k and k not in os.environ:
                                os.environ[k] = v
                break
            except OSError:
                pass


if __name__ == '__main__':
    import os
    load_env_file()
    from ..db.seed import seed
    seed()
    host, port = '127.0.0.1', 8765
    print(f'Public catalog API: http://{host}:{port}/api/health')
    ThreadingHTTPServer((host,port),CatalogHandler).serve_forever()
