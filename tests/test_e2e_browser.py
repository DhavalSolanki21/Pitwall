"""Headless Chromium E2E test verifying all 6 views, season/GP switching, and zero JS errors."""
import socket
import subprocess
import sys
import time

import pytest
from playwright.sync_api import sync_playwright


def _free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def test_full_ui_all_tabs_zero_errors():
    port = _free_port()
    proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "src.api.main:app", "--host", "127.0.0.1", "--port", str(port)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        # Wait for server to bind
        for _ in range(30):
            try:
                with socket.create_connection(("127.0.0.1", port), timeout=0.5):
                    break
            except OSError:
                time.sleep(0.25)

        errors: list[str] = []
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True)
            page = browser.new_page()
            page.on("pageerror", lambda err: errors.append(f"PAGEERROR: {err}"))
            page.on(
                "console",
                lambda msg: errors.append(f"CONSOLE_{msg.type}: {msg.text}")
                if msg.type == "error" and "ERR_NAME_NOT_RESOLVED" not in msg.text
                else None,
            )

            page.goto(f"http://127.0.0.1:{port}/", wait_until="networkidle")
            page.wait_for_selector("#overview-positions-chart svg", timeout=10000)
            assert "Error loading view" not in page.content()

            # Switch to Singapore GP (Marina Bay)
            page.select_option("#select-session", "2024_singapore_race")
            page.wait_for_selector("#overview-gap-chart svg", timeout=10000)
            assert "Error loading view" not in page.content()

            # Visit all 6 views
            for tab in ["strategy", "telemetry", "trackmap", "racecontrol", "sql", "overview"]:
                page.click(f'button[data-view="{tab}"]')
                page.wait_for_timeout(450)
                if tab == "sql":
                    btn = page.query_selector("#btn-close-sql-modal")
                    assert btn is not None, "SQL explainer modal did not appear"
                    btn.click()
                    page.wait_for_selector("#sql-table-host table", timeout=10000)
                assert "Error loading view" not in page.content(), f"Error in tab {tab}"

            # Switch season to 2023
            page.select_option("#select-season", "2023")
            page.wait_for_timeout(500)
            assert "Error loading view" not in page.content()
            browser.close()

        assert not errors, f"Browser console/page errors: {errors}"
    finally:
        proc.terminate()
        proc.wait(timeout=5)
