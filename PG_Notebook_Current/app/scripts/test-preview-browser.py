"""Browser smoke checks for standalone offline preview, NOT the React build.
Requires Playwright Python and a local Chromium executable; no npm required.
Run from project root: python app/scripts/test-preview-browser.py
"""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

PREVIEW = Path(__file__).resolve().parent.parent / 'preview'
HTML = (PREVIEW / 'index.html').read_text(encoding='utf-8')

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, executable_path=os.environ.get('CHROMIUM_PATH', '/usr/bin/chromium'), args=['--no-sandbox'])
    desktop = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = desktop.new_page()
    errors=[]
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.set_content(HTML, wait_until='load')
    assert page.locator('.stat-row').inner_text().count('293') == 1
    assert page.get_by_text('Planning-stage topics only.').count() == 1
    search = page.locator('#unit-search')
    search.fill('brachial plexus')
    assert page.locator('.unit-card').count() >= 1
    first = page.locator('.unit-card').first
    first.locator('.unit-open').click()
    assert page.locator('.detail-panel').inner_text().lower().find('brachial') != -1
    page.locator('.unit-card').first.locator('.bookmark-button').click()
    assert page.get_by_role('button', name='★ Saved (1)').count() == 1
    page.get_by_role('button', name='★ Saved (1)').click()
    assert page.locator('.unit-card').count() == 1
    page.get_by_role('button', name='↺ Recent').click()
    assert page.locator('.unit-card').count() >= 1
    page.get_by_role('button', name='☾ Dark').click()
    assert page.locator('html').get_attribute('data-theme') == 'dark'
    # about:blank storage is disabled here; persistence requires hosted-page testing.
    assert not errors, errors
    print('PASS: desktop search, unit detail, bookmarks, recent, theme toggle and zero page errors')
    mobile = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, device_scale_factor=1)
    phone = mobile.new_page()
    phone.set_content(HTML, wait_until='load')
    phone.get_by_role('button', name='☰ Sections').click()
    assert phone.locator('.sidebar').is_visible()
    phone.locator('.sidebar nav button').nth(1).click()
    assert phone.locator('h1').first.is_visible()
    assert phone.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 2')
    print('PASS: mobile section menu and no horizontal overflow')
    browser.close()
