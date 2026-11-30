"""Hosted-preview browser persistence test (not a React build test).
Requires local browser navigation; current sandbox may block localhost requests.
"""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os

PREVIEW = Path(__file__).resolve().parent.parent / "preview"

@contextmanager
def local_server():
    class QuietHandler(SimpleHTTPRequestHandler):
        def log_message(self, format, *args):
            pass
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(PREVIEW)))
    runner = Thread(target=server.serve_forever, daemon=True)
    runner.start()
    try:
        yield f"http://127.0.0.1:{server.server_port}/index.html"
    finally:
        server.shutdown()
        server.server_close()
        runner.join(timeout=2)

with local_server() as url, sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'), args=['--no-sandbox'])
    ctx = browser.new_context(viewport={'width': 1365, 'height': 900})
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url)
    page.locator('.unit-card').first.locator('.bookmark-button').click()
    assert page.get_by_role('button', name='★ Saved (1)').count() == 1
    page.get_by_role('button', name='☾ Dark').click()
    assert page.locator('html').get_attribute('data-theme') == 'dark'
    first = page.locator('.unit-card').first.locator('.unit-open')
    first.click()
    assert page.locator('.detail-panel h2').count() == 1
    assert len(page.evaluate('JSON.parse(localStorage.getItem("pg-notebook:recent:v1"))')) == 1
    page.reload()
    assert page.get_by_role('button', name='★ Saved (1)').count() == 1
    assert page.locator('html').get_attribute('data-theme') == 'dark'
    assert page.locator('.detail-panel h2').count() == 1
    page.get_by_role('button', name='↺ Recent').click()
    assert page.locator('.unit-card').count() == 1
    assert not errors, errors
    print('PASS: bookmarks, theme, deep-linked topic and recently viewed persist after reload')
    browser.close()
