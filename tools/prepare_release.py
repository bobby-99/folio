"""Validate editable content and refresh the offline cache before publishing."""
import hashlib
import json
import re
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse

PUBLIC = Path(__file__).resolve().parents[1] / "dist"
LEVELS = ("Easy", "Medium", "Hard")
PROBLEM_SOURCES = {"blind75", "neetcode150", "striver180", "striverA2Z", "babbar"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_url(value, item_id):
    url = urlparse(value)
    require(url.scheme == "https" and url.hostname, f"{item_id}: provide an HTTPS URL")


def validate_nodes(nodes, ids):
    require(isinstance(nodes, list) and nodes, "Provide a nonempty skill tree")
    for node in nodes:
        key = node["id"]
        require(re.fullmatch(r"[a-z0-9.-]+", key) and key not in ids, f"Duplicate or invalid skill ID: {key}")
        ids.add(key)
        require(isinstance(node["title"], str) and node["title"].strip(), f"{key}: missing title")
        for source in node.get("sources", []):
            check_url(source["url"], key)
            require(source["title"].strip(), f"{key}: unnamed source")
        if "children" in node:
            validate_nodes(node["children"], ids)


def validate_content():
    ids = set()
    desk = {}
    problem_urls = set()
    for section in ("backend", "ai", "dsa", "questions"):
        items = json.loads((PUBLIC / "data" / f"{section}.json").read_text())
        require(isinstance(items, list) and items, f"{section}: expected a nonempty list")
        previous = {}
        groups = {}
        for item in items:
            key = item["id"]
            require(re.fullmatch(r"[a-z0-9.\-]+", key), f"Invalid ID: {key}")
            require(key not in ids and key not in {"constructor", "prototype"}, f"Duplicate or reserved ID: {key}")
            ids.add(key)
            for field in ("title", "group"):
                require(isinstance(item[field], str) and item[field].strip(), f"{key}: missing {field}")
            level = item["difficulty"]
            require(level in LEVELS, f"{key}: unknown difficulty")
            if section in ("backend", "ai"):
                validate_nodes(item["children"], ids)
                require(isinstance(item["phase"], int), f"{key}: phase must be an integer")
                require(item["checklist"] and all(isinstance(x, str) and x.strip() for x in item["checklist"]), f"{key}: empty checklist")
                require(2 <= len(item["resources"]) <= 3, f"{key}: give 2 or 3 resources")
                for resource in item["resources"]:
                    require(resource["title"].strip(), f"{key}: unnamed resource")
                    check_url(resource["url"], key)
            elif section == "dsa":
                check_url(item["url"], key)
                parsed = urlparse(item["url"])
                problem_url = (parsed.hostname, parsed.path.rstrip("/"))
                require(problem_url not in problem_urls, f"{key}: duplicate problem URL")
                problem_urls.add(problem_url)
                sources = item.get("sources", [])
                require(isinstance(sources, list) and all(isinstance(source, str) and source in PROBLEM_SOURCES for source in sources)
                        and len(sources) == len(set(sources)), f"{key}: invalid problem sheet memberships")
                rank = LEVELS.index(level)
                require(rank >= previous.get(item["group"], 0), f"{key}: order this pattern by difficulty")
                previous[item["group"]] = rank
            else:
                require(all(isinstance(item[k], str) and item[k].strip() for k in ("answer", "deeper")), f"{key}: incomplete answer")
                require(item["tags"] and all(isinstance(tag, str) and tag.strip() for tag in item["tags"]), f"{key}: missing tags")
            summary = [key, item["title"]]
            if "checklist" in item:
                summary.append(item["checklist"][0])
            groups.setdefault(item["group"], []).append(summary)
        desk[section] = list(groups.items())
        print(f"{section}: {len(items)} items, {len(Counter(i['group'] for i in items))} groups")

    (PUBLIC / "data" / "desk.json").write_text(json.dumps(desk,ensure_ascii=False,separators=(",", ":")) + "\n")


def refresh_cache():
    worker = PUBLIC / "sw.js"
    source = worker.read_text()
    digest = hashlib.sha256()
    for path in sorted(PUBLIC.rglob("*")):
        if path.is_file() and path != worker:
            digest.update(path.relative_to(PUBLIC).as_posix().encode())
            digest.update(path.read_bytes())
    version = digest.hexdigest()[:16]
    updated, count = re.subn(r"const version = '[^']+';", f"const version = '{version}';", source)
    require(count == 1, "Could not locate the service worker cache version")
    if source != updated:
        worker.write_text(updated)
    print(f"Offline cache: {version}")


if __name__ == "__main__":
    validate_content()
    refresh_cache()
