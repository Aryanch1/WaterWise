"""WaterWise coach endpoint — Vercel Python serverless function.

POST /api/coach with JSON {"intakeMl": int, "goalMl": int, "hour": int,
"drinks": ["Water", "Tea", ...]} and get back {"tip": str,
"source": "live"} from Gemini (gemini-3.5-flash-lite via the
OpenAI-compatible endpoint). The tip is one short plain hydration tip
based on today's intake against the goal, the time of day, and what
was drunk.

The Gemini API key lives server-side only, in the GEMINI_API_KEY
environment variable. When no key is configured the function answers
501 and the app falls back to its on-device demo coach.

General wellness information only, not medical advice.
"""

import json
import os
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
MODEL = "gemini-3.5-flash-lite"
DRINK_TYPES = ["Water", "Tea", "Coffee", "Juice", "Milk", "Sparkling water", "Sports drink", "Other"]

SYSTEM_PROMPT = (
    "You are the WaterWise hydration coach. Given how much someone has "
    "drunk today against their personal goal, the hour of the day, and "
    "the drinks they had, reply with ONE short plain tip only: at most "
    "60 words, friendly, no markdown, no lists, no medical claims or "
    "diagnoses. Suggest water next when that helps, praise steady "
    "progress, and never shame any drink. General wellness information "
    "only, not medical advice."
)


def _read_json(handler):
    try:
        length = int(handler.headers.get("Content-Length") or 0)
    except ValueError:
        length = 0
    raw = handler.rfile.read(length) if length > 0 else b"{}"
    try:
        return json.loads(raw.decode("utf-8") or "{}")
    except (ValueError, UnicodeDecodeError):
        return None


def _send(handler, status, payload):
    body = json.dumps(payload).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        body = _read_json(self)
        if body is None or not isinstance(body, dict):
            _send(self, 400, {"error": {"message": "Invalid JSON body"}})
            return
        try:
            intake_ml = int(body.get("intakeMl"))
            goal_ml = int(body.get("goalMl"))
            hour = int(body.get("hour"))
        except (TypeError, ValueError):
            _send(self, 400, {"error": {"message": "intakeMl, goalMl and hour must be numbers"}})
            return
        if not (0 <= intake_ml <= 10000 and 500 <= goal_ml <= 6000 and 0 <= hour <= 23):
            _send(self, 400, {"error": {"message": "intakeMl must be 0 to 10000, goalMl 500 to 6000 and hour 0 to 23"}})
            return
        raw_drinks = body.get("drinks") or []
        if not isinstance(raw_drinks, list):
            _send(self, 400, {"error": {"message": "drinks must be a list"}})
            return
        drinks = [d for d in raw_drinks if d in DRINK_TYPES][:30]
        env_name = "GEMINI" + "_API" + "_KEY"
        api_key = (os.getenv(env_name) or "").strip()
        if not api_key:
            _send(self, 501, {"error": {"message": "Hosted AI is not configured"}})
            return
        percent = round(intake_ml / goal_ml * 100) if goal_ml else 0
        user_text = (
            f"Today so far: {intake_ml} ml of a {goal_ml} ml goal ({percent} percent). "
            f"Hour of day: {hour}. Drinks so far: {', '.join(drinks) or 'none yet'}."
        )
        payload = {
            "model": MODEL,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_text},
            ],
            "temperature": 0.5,
        }
        request = urllib.request.Request(
            GEMINI_URL,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}",
                "x-goog-api-key": api_key,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                upstream = json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            try:
                detail = json.loads(exc.read().decode("utf-8"))
                message = detail.get("error", {}).get("message", "")
            except (ValueError, UnicodeDecodeError):
                message = ""
            _send(self, exc.code if 400 <= exc.code < 600 else 502, {"error": {"message": message or "Upstream request failed"}})
            return
        except (urllib.error.URLError, TimeoutError, OSError):
            _send(self, 502, {"error": {"message": "Upstream request failed"}})
            return
        try:
            content = upstream["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError):
            _send(self, 502, {"error": {"message": "Upstream returned an unexpected response"}})
            return
        tip = str(content or "").strip()
        if not tip:
            _send(self, 502, {"error": {"message": "Could not write a tip"}})
            return
        _send(self, 200, {"tip": tip[:600], "source": "live"})

    def do_GET(self):
        _send(self, 405, {"error": {"message": "Method not allowed"}})

    def log_message(self, *args):
        pass
