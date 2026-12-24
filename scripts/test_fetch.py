"""A site that refuses gets no second request: python3 -m unittest scripts/test_fetch.py"""
import http.server
import sys
import tempfile
import threading
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import fetch  # noqa: E402


class Fetch(unittest.TestCase):
    def setUp(self):
        self.asked = asked = []

        class H(http.server.BaseHTTPRequestHandler):
            def do_GET(self):
                asked.append(self.path)
                code = {"/no": 403, "/to": 302, "/gone": 404}.get(self.path, 200)
                self.send_response(code)
                if code == 302:
                    self.send_header("Location", "/no")
                self.end_headers()
                self.wfile.write(b"You are not permitted to access this" if self.path == "/polite-no" else b"hello")

            def log_message(self, *a):
                pass

        self.srv = http.server.HTTPServer(("127.0.0.1", 0), H)
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.base = f"http://127.0.0.1:{self.srv.server_port}"
        self.tmp = tempfile.TemporaryDirectory()
        fetch._state = lambda: Path(self.tmp.name)
        fetch.PAUSE = 0.2

    def tearDown(self):
        self.srv.shutdown()
        self.srv.server_close()
        self.tmp.cleanup()

    def stops(self, path):
        with self.assertRaises(fetch.Refused):
            fetch.get(self.base + path)
        n = len(self.asked)
        with self.assertRaises(fetch.Refused):
            fetch.get(self.base + "/ok")
        self.assertEqual(len(self.asked), n)

    def test_refused(self):
        self.stops("/no")

    def test_refused_after_redirect(self):
        self.stops("/to")

    def test_refused_in_words(self):
        self.stops("/polite-no")

    def test_missing_page_is_no_refusal(self):
        with self.assertRaises(OSError):
            fetch.get(self.base + "/gone")
        self.assertEqual(fetch.get(self.base + "/ok"), b"hello")

    def test_pause_and_limit(self):
        t = fetch.time.time()
        fetch.get(self.base + "/a")
        fetch.get(self.base + "/b")
        self.assertGreaterEqual(fetch.time.time() - t, 0.2)
        limit, fetch.PER_DAY = fetch.PER_DAY, 2
        try:
            with self.assertRaises(fetch.Refused):
                fetch.get(self.base + "/c")
        finally:
            fetch.PER_DAY = limit
        self.assertEqual(self.asked, ["/a", "/b"])

    def test_known_block(self):
        with self.assertRaises(fetch.Refused):
            fetch.get("https://www.fair-fish-database.net/x")
        for host in ("fair-fish-database.net.", "shop.fair-fish-database.net", "FAIR-FISH-DATABASE.net"):
            with self.assertRaises(fetch.Refused):
                fetch.get(f"https://{host}/x")

    def test_other_names_of_a_refusing_site(self):
        for stored in ("example.ch", "gemma.example.ch"):
            (Path(self.tmp.name) / f"{stored}.json").write_text('{"refused": "earlier"}')
            for host in ("example.ch", "www.example.ch", "shop.example.ch", "example.ch."):
                with self.assertRaisesRegex(fetch.Refused, "earlier"):
                    fetch.get(f"http://{host}:1/x")
            for f in Path(self.tmp.name).glob("*.json"):
                f.unlink()
        self.assertEqual(fetch._site("a.shop.co.uk"), "shop.co.uk")


if __name__ == "__main__":
    unittest.main()
