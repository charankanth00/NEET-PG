"""End-to-end smoke test for the *real* PG Notebook React dev server.

Prerequisites: Python Playwright with Chromium; frontend running at PG_FRONTEND_URL
(default http://127.0.0.1:5173). Run from any directory:
    python app/scripts/test-react-browser.py

This test uses a temporary isolated browser profile and never alters your own bookmarks.
"""
from __future__ import annotations

import os
from urllib.error import URLError
from urllib.request import urlopen

from playwright.sync_api import sync_playwright

BASE = os.environ.get("PG_FRONTEND_URL", "http://127.0.0.1:5173").rstrip("/")


def require_server() -> None:
    try:
        with urlopen(BASE, timeout=5) as response:
            html = response.read(2000).decode("utf-8", errors="replace")
            if not 200 <= response.status < 400 or "<html" not in html.lower():
                raise RuntimeError(f"Unexpected response from {BASE}")
    except (URLError, OSError) as exc:
        raise SystemExit(f"Frontend not reachable at {BASE}. Start 'npm run dev' in app/. Details: {exc}")


def run() -> None:
    require_server()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1360, "height": 900})
        page = context.new_page()
        page.goto(BASE, wait_until="domcontentloaded")
        page.get_by_role("heading", name="Your medical learning workspace").wait_for(timeout=15000)
        print("PASS: Dashboard renders")

        page.get_by_role("button", name="Browse Anatomy syllabus").click()
        page.get_by_role("heading", name="Explore Anatomy").wait_for()
        search = page.get_by_role("searchbox", name="Search all units")
        search.fill("brachial plexus")
        matches = page.locator(".unit-card")
        assert matches.count() >= 1, "Brachial plexus not found in Anatomy catalog"
        print("PASS: Anatomy catalog and search")

        first = matches.first
        unit_id = first.locator(".unit-code").inner_text()
        first.locator(".bookmark-button").click()
        assert first.locator(".bookmark-button").get_attribute("aria-pressed") == "true"
        print("PASS: Bookmark can be saved")

        first.locator(".unit-open").click()
        page.locator(".detail-panel").wait_for()
        assert unit_id in page.url, "Deep link does not include selected unit ID"
        print("PASS: Topic detail and deep link")

        page.reload(wait_until="domcontentloaded")
        page.locator(".detail-panel").wait_for()
        assert unit_id in page.locator(".detail-panel").inner_text()
        page.get_by_role("button", name="Saved topics").click()
        page.get_by_role("heading", name="Saved topics").wait_for()
        assert page.locator(".unit-card").count() >= 1, "Bookmark lost after reload"
        print("PASS: Bookmark survives reload")

        page.get_by_role("button", name="Recently viewed").click()
        page.get_by_role("heading", name="Recently viewed").wait_for()
        assert page.locator(".unit-card").count() >= 1, "Recently viewed list is empty"
        print("PASS: Recent unit tracking")

        page.get_by_role("button", name="Settings").click()
        page.get_by_role("heading", name="Preferences").wait_for()
        page.get_by_role("button", name="Use dark theme").click()
        assert page.locator("html").get_attribute("data-theme") == "dark"
        page.reload(wait_until="domcontentloaded")
        assert page.locator("html").get_attribute("data-theme") == "dark"
        print("PASS: Theme survives reload")

        mobile = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mobile_page = mobile.new_page()
        mobile_page.goto(BASE, wait_until="domcontentloaded")
        mobile_page.get_by_role("button", name="Menu").click()
        mobile_page.get_by_role("button", name="Browse Anatomy syllabus").click()
        mobile_page.get_by_role("heading", name="Explore Anatomy").wait_for()
        overflows = mobile_page.evaluate("document.documentElement.scrollWidth > window.innerWidth + 2")
        assert not overflows, "Mobile layout has horizontal overflow"
        print("PASS: Mobile navigation and viewport width")

        mobile.close()
        context.close()
        browser.close()
        print("\nPASS: Real React browser smoke test completed (isolated test profile).")


if __name__ == "__main__":
    run()
