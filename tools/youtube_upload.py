#!/usr/bin/env python3
"""Upload a reel to YouTube as a Short with the YouTube Data API v3 (free, no Windsor).

Credentials come ONLY from environment variables (never commit them):
  YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN
(OAuth client of Miir's Google Cloud project, scope https://www.googleapis.com/auth/youtube.upload)

Usage:
  python3 tools/youtube_upload.py check
      -> refreshes a token only (costs no quota); prints {"ok": true} or the error.
  python3 tools/youtube_upload.py upload reels/<name>.mp4 --title "..." --description "..." \
      --tags "a,b,c" --category 26 [--privacy public] [--thumbnail reels/<name>.thumb.jpg]
      -> prints one JSON line: {"ok": true, "id", "url", "privacy", "locked_private", "thumbnail"}
         or {"ok": false, "error", "kind"}

"locked_private": true means YouTube kept the video private although public was asked (older rule for
unaudited Google Cloud projects; Google's videos.insert page of 2026 says this restriction no longer applies).
"thumbnail": "set" or the error text (custom thumbnails need a phone-verified channel).
Error "kind": "no_credentials" | "auth" (refresh token revoked/expired) | "quota" | "upload_limit" | "other".
Quota (since Dec 2025 / June 2026): videos.insert has its own bucket of about 100 uploads a day per project,
far more than the 3-6 reels a day we post. No card or billing account is needed.
"""
import argparse
import json
import os
import sys

import requests

TOKEN_URL = "https://oauth2.googleapis.com/token"
UPLOAD_URL = "https://www.googleapis.com/upload/youtube/v3/videos"
THUMB_URL = "https://www.googleapis.com/upload/youtube/v3/thumbnails/set"


def out(obj, code=0):
    print(json.dumps(obj, ensure_ascii=False))
    sys.exit(code)


def classify(text):
    t = text.lower()
    if "quotaexceeded" in t or "dailylimitexceeded" in t or "ratelimitexceeded" in t:
        return "quota"
    if "uploadlimitexceeded" in t or "exceeded the number of videos" in t:
        return "upload_limit"
    if "invalid_grant" in t or "unauthorized" in t or "invalid_client" in t or "unauthenticated" in t:
        return "auth"
    return "other"


def access_token():
    cid, secret, refresh = (os.environ.get(k, "").strip() for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"))
    if not (cid and secret and refresh):
        out({"ok": False, "kind": "no_credentials",
             "error": "YT_CLIENT_ID / YT_CLIENT_SECRET / YT_REFRESH_TOKEN not set in the cloud environment"}, 2)
    r = requests.post(TOKEN_URL, data={"client_id": cid, "client_secret": secret,
                                       "refresh_token": refresh, "grant_type": "refresh_token"}, timeout=30)
    if r.status_code != 200:
        out({"ok": False, "kind": "auth", "error": f"token refresh failed {r.status_code}: {r.text[:300]}"}, 3)
    return r.json()["access_token"]


def upload(args):
    path = args.file
    if not os.path.isfile(path):
        out({"ok": False, "kind": "other", "error": f"file not found: {path}"}, 4)
    title = args.title.strip()
    # Keep the caller's hashtags as they are (Miir's rule: exactly 3 per post); only add #Shorts to the
    # title when neither #shorts nor #youtubeshorts is anywhere in the title or description.
    if not any(t in (title + args.description).lower() for t in ("#shorts", "#youtubeshorts")) and len(title) <= 92:
        title += " #Shorts"
    title = title[:100]
    desc = args.description
    tags = [t.strip() for t in args.tags.split(",") if t.strip()][:15]
    body = {
        "snippet": {"title": title, "description": desc[:5000], "tags": tags,
                    "categoryId": str(args.category), "defaultLanguage": "en", "defaultAudioLanguage": "en"},
        "status": {"privacyStatus": args.privacy, "selfDeclaredMadeForKids": False, "embeddable": True},
    }
    token = access_token()
    size = os.path.getsize(path)
    init = requests.post(
        UPLOAD_URL, params={"uploadType": "resumable", "part": "snippet,status", "notifySubscribers": "true"},
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json; charset=UTF-8",
                 "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)},
        data=json.dumps(body), timeout=60)
    if init.status_code != 200 or "Location" not in init.headers:
        out({"ok": False, "kind": classify(init.text), "error": f"init {init.status_code}: {init.text[:400]}"}, 5)
    with open(path, "rb") as f:
        r = requests.put(init.headers["Location"], data=f,
                         headers={"Authorization": f"Bearer {token}", "Content-Type": "video/mp4",
                                  "Content-Length": str(size)}, timeout=600)
    if r.status_code not in (200, 201):
        out({"ok": False, "kind": classify(r.text), "error": f"upload {r.status_code}: {r.text[:400]}"}, 6)
    v = r.json()
    vid = v.get("id")
    privacy = v.get("status", {}).get("privacyStatus")
    thumb = None
    if args.thumbnail:
        if not os.path.isfile(args.thumbnail):
            thumb = f"file not found: {args.thumbnail}"
        else:
            with open(args.thumbnail, "rb") as f:
                t = requests.post(THUMB_URL, params={"videoId": vid},
                                  headers={"Authorization": f"Bearer {token}", "Content-Type": "image/jpeg"},
                                  data=f.read(), timeout=120)
            thumb = "set" if t.status_code == 200 else f"{t.status_code}: {t.text[:300]}"
    out({"ok": True, "id": vid, "url": f"https://youtube.com/shorts/{vid}", "privacy": privacy,
         "locked_private": args.privacy == "public" and privacy != "public",
         "upload_status": v.get("status", {}).get("uploadStatus"), "thumbnail": thumb})


def main():
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("check")
    u = sub.add_parser("upload")
    u.add_argument("file")
    u.add_argument("--title", required=True)
    u.add_argument("--description", default="")
    u.add_argument("--tags", default="")
    u.add_argument("--category", default="22")
    u.add_argument("--privacy", default="public", choices=["public", "unlisted", "private"])
    u.add_argument("--thumbnail", default="", help="JPEG cover (under 2 MB) to set after the upload")
    args = p.parse_args()
    if args.cmd == "check":
        access_token()
        out({"ok": True})
    upload(args)


if __name__ == "__main__":
    main()
