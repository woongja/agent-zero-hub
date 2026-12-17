"""Export the 1분 AI 기초 episode list for the hub (data/basics.json).

Reads the studio database read-only and the curriculum file, and writes only public facts:
episodes whose Instagram reel AND YouTube Short are both published (title, one-line concept,
links, date), the part names with their episode ranges, and the next episode's title.
Future episode titles beyond the next one are not exported.

    python tools/export_basics.py --db <studio.db> --curriculum <CURRICULUM.md>
"""
import argparse
import json
import re
import sqlite3
from datetime import date
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "data" / "basics.json"
PART = re.compile(r"^#\s*(\d+)부\.\s*(.+?)\s*$")
ROW = re.compile(r"^\|\s*(\d+)[^|\d]*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*$")
TAG = re.compile(r"^\[1분 ([^\]]+)\]\s*")
FIRST_PART_SHORT = "신경망 기초"  # part 1 predates the [1분 …] tags


def parse_curriculum(text):
    """{ep_no: (part_no, title, concept)} and [(part_no, name)] from the '# N부.' tables."""
    rows, parts, part = {}, [], None
    for line in text.splitlines():
        m = PART.match(line)
        if m:
            part = int(m.group(1))
            parts.append((part, m.group(2)))
            continue
        if line.startswith("# "):
            part = None  # 영상 제작 공통 규칙 and later: not episodes
            continue
        m = ROW.match(line)
        if part and m:
            concept = m.group(3).split("**")[0].strip().rstrip(".")
            rows[int(m.group(1))] = (part, m.group(2), concept)
    return rows, parts


def short_name(part_no, titles):
    for t in titles:
        m = TAG.match(t)
        if m:
            return re.sub(r"^AI ", "", m.group(1))  # every part is about AI; keeps the map label short
    return FIRST_PART_SHORT if part_no == 1 else None


def published(db):
    con = sqlite3.connect(f"file:{Path(db).as_posix()}?mode=ro", uri=True)
    con.row_factory = sqlite3.Row
    try:
        return con.execute(
            "SELECT e.ep_no, e.title, e.permalink, e.published_at, y.video_id FROM episodes e "
            "JOIN youtube_posts y ON y.ep_key = e.ep_key "
            "WHERE e.status = 'published' AND y.status = 'published' AND e.permalink IS NOT NULL "
            "AND y.video_id IS NOT NULL ORDER BY e.ep_no").fetchall()
    finally:
        con.close()


def build(db, curriculum_text):
    rows, parts = parse_curriculum(curriculum_text)
    by_part = {}
    for no, (p, title, _) in rows.items():
        by_part.setdefault(p, []).append((no, title))
    part_list = []
    for p, name in parts:
        eps = sorted(by_part.get(p, []))
        if eps:
            part_list.append({"no": p, "name": name, "short": short_name(p, [t for _, t in eps]) or name,
                              "first": eps[0][0], "last": eps[-1][0]})
    episodes = []
    for r in published(db):
        part, _, concept = rows.get(r["ep_no"], (None, "", ""))
        m = TAG.match(r["title"])
        episodes.append({"no": r["ep_no"], "title": TAG.sub("", r["title"]), "series": m.group(1) if m else None,
                         "part": part, "concept": concept, "date": r["published_at"][:10],
                         "instagram": r["permalink"], "youtube": r["video_id"]})
    last = episodes[-1]["no"] if episodes else 0
    nxt = rows.get(last + 1)
    # the newest episode's date, not today: the file only changes when an episode does (the studio pushes on change)
    updated = max(e["date"] for e in episodes) if episodes else date.today().isoformat()
    return {"updated": updated, "total": max(rows) if rows else 0, "parts": part_list,
            "episodes": episodes,
            "next": {"no": last + 1, "title": TAG.sub("", nxt[1])} if nxt else None}


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--db", required=True)
    ap.add_argument("--curriculum", required=True)
    args = ap.parse_args()
    data = build(args.db, Path(args.curriculum).read_text(encoding="utf-8"))
    assert data["episodes"] and data["parts"], "nothing to export"
    assert all(e["instagram"].startswith("https://www.instagram.com/") for e in data["episodes"])
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{OUT.name}: {len(data['episodes'])} episodes, {len(data['parts'])} parts, next = {data['next']}")


if __name__ == "__main__":
    main()
