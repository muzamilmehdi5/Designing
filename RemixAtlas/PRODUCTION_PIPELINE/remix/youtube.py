"""YouTube Data API v3 + YouTube Analytics API helpers (upload, schedule, comments, analytics).

One-time setup (by the channel owner — see CLAUDE.md "Authorizing YouTube"):
  1. Google Cloud Console -> new project -> enable "YouTube Data API v3" and "YouTube Analytics API".
  2. OAuth consent screen (External, add yourself as test user) -> Credentials -> OAuth client ID -> "Desktop app".
  3. Save the downloaded JSON as  ~/.config/remixatlas/client_secret.json   (never inside the repo)
  4. python3 -m remix.youtube auth        (opens a browser; pick the *Flagstruct* channel, not your personal one)
Token is stored at ~/.config/remixatlas/token.json (outside git).

Commands:
  python3 -m remix.youtube whoami                     -> confirms which channel the token controls
  python3 -m remix.youtube upload S001_bricks         -> uploads RENDERS/S001_bricks.mp4 with SCRIPTS/S001_bricks.meta.json
  python3 -m remix.youtube verify                     -> checks every uploaded video's processing/privacy status
  python3 -m remix.youtube comments                   -> dumps recent comment threads to ANALYTICS/comments_<date>.json
  python3 -m remix.youtube analytics                  -> per-video metrics to ANALYTICS/metrics_<date>.json
Quota: an upload costs ~1,600 of the default 10,000 daily units, so at most ~6 uploads/day.
"""
import datetime as dt
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CONF = os.path.expanduser("~/.config/remixatlas")
SCOPES = ["https://www.googleapis.com/auth/youtube.upload",
          "https://www.googleapis.com/auth/youtube.force-ssl",
          "https://www.googleapis.com/auth/yt-analytics.readonly"]
CAL = os.path.join(ROOT, "CONTENT_CALENDAR.json")
CHANNEL_ID = None  # set to the new Flagstruct channel ID once the owner creates it (old @RemixAtlas: UCLRCd9dvQJqT9WLZxtWe68A)


def creds():
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    tok = os.path.join(CONF, "token.json")
    c = Credentials.from_authorized_user_file(tok, SCOPES) if os.path.exists(tok) else None
    if c and c.expired and c.refresh_token:
        c.refresh(Request())
        open(tok, "w").write(c.to_json())
    if not c or not c.valid:
        raise SystemExit("Not authorized. Run: python3 -m remix.youtube auth")
    return c


def auth():
    from google_auth_oauthlib.flow import InstalledAppFlow
    os.makedirs(CONF, mode=0o700, exist_ok=True)
    flow = InstalledAppFlow.from_client_secrets_file(os.path.join(CONF, "client_secret.json"), SCOPES)
    c = flow.run_local_server(port=0, prompt="consent")
    p = os.path.join(CONF, "token.json")
    open(p, "w").write(c.to_json())
    os.chmod(p, 0o600)
    whoami()


def yt():
    from googleapiclient.discovery import build
    return build("youtube", "v3", credentials=creds(), cache_discovery=False)


def whoami():
    r = yt().channels().list(part="snippet,statistics", mine=True).execute()
    for ch in r.get("items", []):
        print(ch["id"], ch["snippet"]["title"], ch["snippet"].get("customUrl"), ch["statistics"])
    return r


def _cal():
    return json.load(open(CAL))


def _save_cal(c):
    json.dump(c, open(CAL, "w"), indent=1)


def upload(vid):
    from googleapiclient.http import MediaFileUpload
    meta = json.load(open(os.path.join(ROOT, "SCRIPTS", vid + ".meta.json")))
    ch = whoami()["items"][0]
    if not CHANNEL_ID:
        raise SystemExit("CHANNEL_ID not set: record the new Flagstruct channel ID in remix/youtube.py first.")
    if ch["id"] != CHANNEL_ID:
        raise SystemExit(f"Token controls '{ch['snippet']['title']}' ({ch['id']}), not Flagstruct ({CHANNEL_ID}). Re-run auth and pick the right channel.")
    body = {
        "snippet": {"title": meta["title"], "description": meta["description"], "tags": meta["tags"],
                    "categoryId": meta.get("categoryId", "27"), "defaultLanguage": "en", "defaultAudioLanguage": "en"},
        "status": {"privacyStatus": "private" if meta.get("publishAt") else meta.get("privacy", "public"),
                   "selfDeclaredMadeForKids": False, "embeddable": True, "license": "youtube",
                   "containsSyntheticMedia": False},
    }
    if meta.get("publishAt"):
        body["status"]["publishAt"] = meta["publishAt"]
    media = MediaFileUpload(os.path.join(ROOT, "RENDERS", vid + ".mp4"), mimetype="video/mp4", resumable=True, chunksize=8 << 20)
    req = yt().videos().insert(part="snippet,status", body=body, media_body=media, notifySubscribers=True)
    resp = None
    while resp is None:
        st, resp = req.next_chunk()
        if st:
            print(f"  {int(st.progress() * 100)}%")
    yid = resp["id"]
    print("uploaded", vid, "->", yid)
    th = os.path.join(ROOT, "THUMBNAILS", vid + ".jpg")
    try:  # custom thumbnails need a phone-verified channel; Shorts may ignore it
        yt().thumbnails().set(videoId=yid, media_body=MediaFileUpload(th)).execute()
    except Exception as e:
        print("thumbnail not set:", e)
    c = _cal()
    for e in c["items"]:
        if e["id"] == vid:
            e.update(youtube_id=yid, url=f"https://youtube.com/shorts/{yid}", status="uploaded_unverified",
                     uploaded_at=dt.datetime.utcnow().isoformat() + "Z")
    _save_cal(c)
    return yid


def verify():
    c = _cal()
    ids = [e["youtube_id"] for e in c["items"] if e.get("youtube_id")]
    if not ids:
        print("nothing uploaded yet")
        return
    r = yt().videos().list(part="status,snippet,statistics,processingDetails", id=",".join(ids)).execute()
    by = {v["id"]: v for v in r["items"]}
    for e in c["items"]:
        v = by.get(e.get("youtube_id"))
        if not v:
            continue
        s = v["status"]
        e["privacy"] = s["privacyStatus"]
        e["upload_status"] = s["uploadStatus"]
        e["publishAt"] = s.get("publishAt")
        if s["uploadStatus"] == "processed":
            e["status"] = "published_verified" if s["privacyStatus"] == "public" else "scheduled_verified" if s.get("publishAt") else "private_verified"
        e["published_at"] = v["snippet"].get("publishedAt")
        print(e["id"], e["status"], e.get("url"))
    _save_cal(c)


def comments():
    ch = whoami()["items"][0]["id"]
    r = yt().commentThreads().list(part="snippet", allThreadsRelatedToChannelId=ch, maxResults=100, order="time").execute()
    out = os.path.join(ROOT, "ANALYTICS", f"comments_{dt.date.today()}.json")
    json.dump(r.get("items", []), open(out, "w"), indent=1)
    for t in r.get("items", []):
        s = t["snippet"]["topLevelComment"]["snippet"]
        print(f"[{t['snippet']['videoId']}] {s['authorDisplayName']}: {s['textOriginal'][:120]}  (replies {t['snippet']['totalReplyCount']})")


def reply(parent_id, text):
    """Reply to a top-level comment. Caller (Claude) must write a specific, non-templated reply."""
    yt().comments().insert(part="snippet", body={"snippet": {"parentId": parent_id, "textOriginal": text}}).execute()


def analytics(days=28):
    from googleapiclient.discovery import build
    ya = build("youtubeAnalytics", "v2", credentials=creds(), cache_discovery=False)
    end = dt.date.today()
    start = end - dt.timedelta(days=days)
    metrics = ("views,engagedViews,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,"
               "likes,comments,shares,subscribersGained,subscribersLost")
    r = ya.reports().query(ids="channel==MINE", startDate=str(start), endDate=str(end), metrics=metrics,
                           dimensions="video", sort="-views", maxResults=200).execute()
    geo = ya.reports().query(ids="channel==MINE", startDate=str(start), endDate=str(end), metrics="views",
                             dimensions="country", sort="-views", maxResults=25).execute()
    src = ya.reports().query(ids="channel==MINE", startDate=str(start), endDate=str(end), metrics="views",
                             dimensions="insightTrafficSourceType", sort="-views").execute()
    out = os.path.join(ROOT, "ANALYTICS", f"metrics_{end}.json")
    json.dump(dict(by_video=r, by_country=geo, by_source=src), open(out, "w"), indent=1)
    print("saved", out)
    for row in r.get("rows", []):
        print(row)


if __name__ == "__main__":
    cmd = sys.argv[1]
    {"auth": auth, "whoami": whoami, "verify": verify, "comments": comments, "analytics": analytics}.get(cmd, lambda: None)()
    if cmd == "upload":
        for v in sys.argv[2:]:
            upload(v)
