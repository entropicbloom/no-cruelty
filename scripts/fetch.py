#!/usr/bin/env python3
"""Read a public page for the research, politely: python3 scripts/fetch.py <url> [file]

The only way research scripts and agents get pages. Rules, kept over all runs and all worktrees of this repository:
- one request at a time per site, with a pause in between
- the first refusal (401, 403, 429, 451, 503 or a page that says so) ends it for that site: nothing more is sent there until
  a person has looked at it and removed the file named in the message; no other name or way in instead
- a limit of pages per site and day
As a module: from fetch import get, Refused
"""
import fcntl
import json
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

PAUSE = 3  # seconds between two requests to a site
PER_DAY = 60
# refused before this file existed
STOPPED = {"fair-fish-database.net": "blocked our server on 2026-12-24 after a script went on asking"}
SAYS_NO = re.compile(r"you are not permitted to access|access denied|attention required! \| cloudflare|captcha-delivery|unusual traffic", re.I)


class Refused(Exception):
    """This site gets no further request"""


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


def _site(host):
    """All names of one site together: shop.example.ch and example.ch are one, a refusal of one counts for all"""
    host = host.lower().rstrip(".")
    parts = host.split(".")
    if re.fullmatch(r"[\d.]+", host) or len(parts) < 3:
        return host
    return ".".join(parts[-3 if len(parts[-1]) == 2 and parts[-2] in ("co", "com", "org", "gov", "ac", "net", "edu") else -2:])


def _state():
    here = Path(__file__).resolve().parent
    common = subprocess.run(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"], cwd=here, capture_output=True, text=True, check=True).stdout.strip()
    d = Path(common) / "fetch-state"
    d.mkdir(exist_ok=True)
    return d


def _once(url, state, timeout):
    """(address to go on with or None, body) of one request"""
    site = _site(urllib.parse.urlsplit(url).hostname or "")
    if not re.fullmatch(r"[a-z0-9.-]+", site) or not url.startswith(("http://", "https://")):
        raise ValueError(f"no public address: {url}")
    for s, why in STOPPED.items():
        if site == _site(s):
            raise Refused(f"{site}: {why}")
    with open(state / f"{site}.json", "a+") as f:
        fcntl.flock(f, fcntl.LOCK_EX)  # others wait their turn
        f.seek(0)
        s = json.loads(f.read() or "{}")

        def save():
            f.seek(0)
            f.truncate()
            json.dump(s, f)
            f.flush()

        for other in state.glob("*.json"):  # kept per host name before
            if other.stem != site and _site(other.stem) == site and not s.get("refused"):
                s["refused"] = json.loads(other.read_text() or "{}").get("refused")
        if s.get("refused"):
            raise Refused(f"{site} refused before ({s['refused']}): do not go around it; see {f.name}")
        today = time.strftime("%Y-%m-%d")
        if s.get("day") != today:
            s.update(day=today, count=0)
        if s["count"] >= PER_DAY:
            raise Refused(f"{site}: {PER_DAY} pages today, enough")
        time.sleep(max(0, min(PAUSE, s.get("last", 0) + PAUSE - time.time())))
        s.update(count=s["count"] + 1, last=time.time())
        save()
        req = urllib.request.Request(url, headers={"User-Agent": "tierwohl-research/1.0"})
        try:
            with urllib.request.build_opener(NoRedirect).open(req, timeout=timeout) as r:
                body = r.read()
        except urllib.error.HTTPError as e:
            if e.code in (301, 302, 303, 307, 308) and e.headers.get("Location"):
                return urllib.parse.urljoin(url, e.headers["Location"]), b""
            if e.code in (401, 403, 429, 451, 503):
                s["refused"] = f"{today}: {e.code} for {url}"
                save()
                raise Refused(f"{site} answered {e.code}: stopped for good, do not go around it") from None
            raise
        finally:
            s["last"] = time.time()
            save()
        no = SAYS_NO.search(body[:20000].decode("utf-8", "replace")) if len(body) < 60000 else None
        if no:
            s["refused"] = f"{today}: «{no[0]}» on {url}"
            save()
            raise Refused(f"{site} says «{no[0]}»: stopped for good, do not go around it")
        return None, body


def get(url, timeout=40):
    """The bytes of a page. Refused: stop with this site and say so in the report."""
    state = _state()
    for _ in range(6):  # each step of a redirect counts for the site it leads to
        url, body = _once(url, state, timeout)
        if url is None:
            return body
    raise OSError("too many redirects")


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    try:
        page = get(sys.argv[1])
    except Refused as e:
        sys.exit(f"REFUSED {e}")
    except (OSError, ValueError) as e:
        sys.exit(f"not read: {e}")
    if len(sys.argv) == 3:
        Path(sys.argv[2]).write_bytes(page)
    else:
        sys.stdout.buffer.write(page)
