"""
AegisEye Configuration
"""

import os
import json

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(BASE_DIR)
SETTINGS_FILE = os.path.join(PROJECT_ROOT, "settings.json")

# ── Models ──────────────────────────────────────────────────
MODEL_A_PATH = os.path.join(PROJECT_ROOT, "models", "Model_A.pt")
MODEL_B_PATH = os.path.join(PROJECT_ROOT, "models", "Model_B.pt")

# ── Detection (defaults) ──────────────────────────────────
CONFIDENCE_THRESHOLD = 0.5
MODEL_B_CONFIDENCE = 0.3
COOLDOWN_SECONDS = 30
BUFFER_SECONDS = 10
DISPLAY_DELAY_SECONDS = 3
FRAME_SKIP = 15

# ── Load saved settings ───────────────────────────────────
if os.path.exists(SETTINGS_FILE):
    with open(SETTINGS_FILE, "r") as _f:
        _saved = json.load(_f)
    FRAME_SKIP = _saved.get("frame_skip", FRAME_SKIP)
    DISPLAY_DELAY_SECONDS = _saved.get("display_delay", DISPLAY_DELAY_SECONDS)

# ── Camera Locations Metadata ──────────────────────────────
CAMERA_LOCATIONS_FILE = os.path.join(PROJECT_ROOT, "camera_locations.json")


def load_camera_locations():
    if os.path.exists(CAMERA_LOCATIONS_FILE):
        with open(CAMERA_LOCATIONS_FILE, "r") as f:
            return json.load(f)
    return []


CAMERA_LOCATIONS = load_camera_locations()

TEST_VIDEOS_DIR = os.path.join(PROJECT_ROOT, "test_videos")

# ── Camera(s) ───────────────────────────────────────────────
CAMERAS = [
    {
        "id": "cam_01",
        "name": "Cam_01",
        "location": "1-KM Defence Road, Lahore",
        "url": os.path.join(TEST_VIDEOS_DIR, "sample.mp4"),
        "gps": {"lat": 31.3656, "lng": 74.2190},
        "maps_url": "https://maps.app.goo.gl/9DiELhuFk6LWFsVR8",
    },
]

# ── Secrets (.env) ─────────────────────────────────────────
# Passwords and keys are never hardcoded. Put them in a ".env" file in the
# project root (copy .env.example). The .env file is git-ignored.
# Environment variables that are already set win over .env.
ENV_FILE = os.path.join(PROJECT_ROOT, ".env")


def _load_env_file(path):
    """Minimal .env loader (KEY=VALUE per line, # comments), no extra package."""
    if not os.path.exists(path):
        return
    with open(path, "r", encoding="utf-8-sig") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = value


def _env_list(name):
    return [v.strip() for v in os.environ.get(name, "").split(",") if v.strip()]


def _env_bool(name, default=True):
    value = os.environ.get(name, "").strip().lower()
    if not value:
        return default
    return value not in ("0", "false", "no", "off")


_load_env_file(ENV_FILE)

# ── Email alerts (Gmail SMTP) ──────────────────────────────
EMAIL_ENABLED = _env_bool("EMAIL_ENABLED", True)
GMAIL_USER = os.environ.get("GMAIL_USER", "").strip()
GMAIL_APP_PASSWORD = os.environ.get("GMAIL_APP_PASSWORD", "").replace(" ", "").strip()
ALERT_EMAIL_TO = _env_list("ALERT_EMAIL_TO")

# ── SMS alerts (Twilio) ────────────────────────────────────
SMS_ENABLED = _env_bool("SMS_ENABLED", True)
TWILIO_SID = os.environ.get("TWILIO_ACCOUNT_SID", "").strip()
TWILIO_TOKEN = os.environ.get("TWILIO_AUTH_TOKEN", "").strip()
TWILIO_FROM = os.environ.get("TWILIO_FROM_NUMBER", "").strip()
# E.164 numbers, e.g. +923001234567, comma-separated
EMERGENCY_CONTACTS = _env_list("EMERGENCY_CONTACTS")

# ── Output Directories ─────────────────────────────────────
CLIPS_DIR = os.path.join(PROJECT_ROOT, "Storage", "BlackBox-Clips")
REPORTS_DIR = os.path.join(PROJECT_ROOT, "Storage", "Reports")
LOGS_DIR = os.path.join(PROJECT_ROOT, "Storage", "Logs")
ANNOTATED_DIR = os.path.join(PROJECT_ROOT, "Storage", "Annotated-Videos")
