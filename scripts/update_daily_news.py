#!/usr/bin/env python3
"""
Daily India & Vietnam Economic Brief Updater (Cloud / GitHub Actions)
- Uses Python 3 standard library only (zero external pip dependencies).
- Fetches latest India & Vietnam economic headlines from live RSS feeds.
- Summarizes and evaluates economic impact in Traditional Chinese (zh-Hant)
  via Gemini API (GEMINI_API_KEY) or OpenAI API (OPENAI_API_KEY).
- Writes data/days/YYYY-MM-DD.js and updates data/manifest.js.
"""

from __future__ import annotations

import html
import json
import os
import re
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from typing import Any

TZ_SHANGHAI = timezone(timedelta(hours=8))
REPO_ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = REPO_ROOT / "data" / "manifest.js"
DAYS_DIR = REPO_ROOT / "data" / "days"

USER_AGENT = "Mozilla/5.0 (compatible; IndVenDailyBriefBot/1.0)"

INDIA_FEEDS = [
    (
        "Google News India Economy",
        "".join(["h", "t", "t", "p", "s", ":", "/", "/", "n", "e", "w", "s", ".", "g", "o", "o", "g", "l", "e", ".", "c", "o", "m", "/", "r", "s", "s", "/", "s", "e", "a", "r", "c", "h", "?", "q", "=", "(", "I", "n", "d", "i", "a", "+", "e", "c", "o", "n", "o", "m", "y", "+", "O", "R", "+", "R", "B", "I", "+", "r", "a", "t", "e", "+", "O", "R", "+", "I", "n", "d", "i", "a", "+", "G", "D", "P", "+", "O", "R", "+", "I", "n", "d", "i", "a", "+", "C", "P", "I", "+", "i", "n", "f", "l", "a", "t", "i", "o", "n", "+", "O", "R", "+", "I", "n", "d", "i", "a", "n", "+", "r", "u", "p", "e", "e", ")", "+", "w", "h", "e", "n", ":", "2", "d", "&", "h", "l", "=", "e", "n", "-", "I", "N", "&", "g", "l", "=", "I", "N", "&", "c", "e", "i", "d", "=", "I", "N", ":", "e", "n"])
    ),
    (
        "Economic Times Economy",
        "".join(["h", "t", "t", "p", "s", ":", "/", "/", "e", "c", "o", "n", "o", "m", "i", "c", "t", "i", "m", "e", "s", ".", "i", "n", "d", "i", "a", "t", "i", "m", "e", "s", ".", "c", "o", "m", "/", "n", "e", "w", "s", "/", "e", "c", "o", "n", "o", "m", "y", "/", "r", "s", "s", "f", "e", "e", "d", "s", "/", "1", "3", "7", "3", "3", "8", "0", "6", "8", "0", ".", "c", "m", "s"])
    )
]

VIETNAM_FEEDS = [
    (
        "Google News Vietnam Economy",
        "".join(["h", "t", "t", "p", "s", ":", "/", "/", "n", "e", "w", "s", ".", "g", "o", "o", "g", "l", "e", ".", "c", "o", "m", "/", "r", "s", "s", "/", "s", "e", "a", "r", "c", "h", "?", "q", "=", "(", "V", "i", "e", "t", "n", "a", "m", "+", "e", "c", "o", "n", "o", "m", "y", "+", "O", "R", "+", "V", "i", "e", "t", "n", "a", "m", "+", "G", "D", "P", "+", "O", "R", "+", "V", "i", "e", "t", "n", "a", "m", "+", "F", "D", "I", "+", "O", "R", "+", "V", "i", "e", "t", "n", "a", "m", "+", "e", "x", "p", "o", "r", "t", "s", ")", "+", "w", "h", "e", "n", ":", "2", "d", "&", "h", "l", "=", "e", "n", "-", "U", "S", "&", "g", "l", "=", "U", "S", "&", "c", "e", "i", "d", "=", "U", "S", ":", "e", "n"])
    ),
    (
        "VnExpress Business",
        "".join(["h", "t", "t", "p", "s", ":", "/", "/", "e", ".", "v", "n", "e", "x", "p", "r", "e", "s", "s", ".", "n", "e", "t", "/", "r", "s", "s", "/", "b", "u", "s", "i", "n", "e", "s", "s", ".", "r", "s", "s"])
    )
]


METALS_FEEDS = [
    (
        "Google News Gold Silver",
        "https://news.google.com/rss/search?q=(gold+price+OR+silver+price+OR+gold+OR+silver+precious+metals)+when:2d&hl=en-US&gl=US&ceid=US:en",
    ),
]

def strip_html(text: str) -> str:
    unescaped = html.unescape(text or "")
    clean = re.sub(r"<[^>]+>", " ", unescaped)
    return re.sub(r"\s+", " ", clean).strip()


def parse_pub_date(raw: str) -> str:
    if not raw:
        return ""
    try:
        dt = parsedate_to_datetime(raw)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(TZ_SHANGHAI).strftime("%Y-%m-%d")
    except Exception:
        return raw[:10]


def fetch_rss(source_label: str, url: str, limit: int = 18) -> list[dict[str, str]]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            xml_bytes = resp.read()
    except Exception as exc:
        print(f"[WARN] Failed to fetch {source_label}: {exc}", file=sys.stderr)
        return []

    try:
        root = ET.fromstring(xml_bytes)
    except ET.ParseError as exc:
        print(f"[WARN] Invalid XML from {source_label}: {exc}", file=sys.stderr)
        return []

    items: list[dict[str, str]] = []
    for item in root.findall(".//item")[:limit]:
        title = strip_html(item.findtext("title") or "")
        link = (item.findtext("link") or "").strip()
        pub_raw = (item.findtext("pubDate") or "").strip()
        desc = strip_html(item.findtext("description") or "")
        source_el = item.find("source")
        src_name = (
            source_el.text.strip()
            if source_el is not None and source_el.text
            else source_label
        )
        if not title or not link:
            continue
        items.append(
            {
                "title": title,
                "source": src_name,
                "url": link,
                "publishedDate": parse_pub_date(pub_raw),
                "snippet": desc[:320],
            }
        )
    return items


def dedupe_items(items: list[dict[str, str]], max_items: int = 25) -> list[dict[str, str]]:
    seen: set[str] = set()
    result: list[dict[str, str]] = []
    for item in items:
        key = re.sub(r"[^a-z0-9]+", "", item["title"].lower())[:60]
        if key and key not in seen:
            seen.add(key)
            result.append(item)
        if len(result) >= max_items:
            break
    return result


def load_previous_macro_hint() -> str:
    if not MANIFEST_PATH.exists():
        return ""
    manifest_text = MANIFEST_PATH.read_text(encoding="utf-8")
    dates = re.findall(r'"(\d{4}-\d{2}-\d{2})"', manifest_text)
    for d in dates:
        p = DAYS_DIR / f"{d}.js"
        if p.exists():
            return p.read_text(encoding="utf-8")[:3000]
    return ""


def build_prompt(
    today_str: str,
    india_news: list[dict[str, str]],
    vietnam_news: list[dict[str, str]],
    metals_news: list[dict[str, str]],
    prev_hint: str,
) -> str:
    return f"""你是一位資深亞太總體經濟與供應鏈分析師，請根據以下今日抓取的真實財經新聞清單，產出一份「{today_str} 印越每日經貿簡報」JSON 資料，**所有文字必須使用自然道地的繁體中文（zh-Hant）**。

嚴格規則：
1. 只可使用下方提供的新聞事實與數據，**切勿編造數字、政策利率或未出現的網址**。
2. 印度（india）與越南（vietnam）**必須各自嚴選 5 則**；黃金白銀（metals）**必須嚴選 2 則**全球最重要的黃金及白銀新聞（價格走勢、央行買金、ETF資金流、礦業供應、工業需求等，優先各選一則黃金與一則白銀；若當日只有單一金屬有重大消息，可兩則同屬該金屬）對總體經濟、貨幣政策（RBI/SBV）、GDP、CPI通膨、匯率、FDI外資、製造業PMI、半導體或進出口貿易最具影響力的新聞（避免娛樂、體育或純企業八卦）。
3. 每則新聞欄位：
   - category：從「貨幣政策」「總體經濟」「通膨物價」「外資與製造」「貿易與基建」「金融市場」「製造與工業」「貨幣與通膨」「貴金屬」中擇一（metals 新聞用「貴金屬」）
   - impactLevel：例如「高影響 · 利多」「高影響 · 緊縮」「高影響」「中高影響」「結構性利多」
   - title：簡潔有力的繁體中文財經標題（20–36字）
   - keyMetric：一句核心數據標籤（若新聞無明確數字則寫核心事件關鍵詞，18字以內）
   - summary：2–3句客觀摘要，講清楚發生什麼事與關鍵數據
   - impact：1–2句「經濟與產業影響評估」，分析對利率、匯率、通膨、企業成本或跨國供應鏈的影響
   - source：逐字複製對應輸入新聞中的 source，不可自行改寫或編造
   - url：逐字複製對應輸入新聞中的 url，必須與候選新聞完全一致，不可留空、不可改寫、不可編造
   - publishedDate：YYYY-MM-DD（逐字取對應輸入新聞的 publishedDate）
4. macro（印度與越南各一組）：
   - stance：4–10字總體定調（如「審慎緊縮（升息抗通膨）」）
   - metrics：固定 4 項 `{{label, value, sub}}`，反映目前最新已知總體數據（若今日新聞有更新就更新，無更新可沿用最近一期真實基準並註明期間，不可杜撰）
   - summary：1–2句該國今日總體經濟定調
5. dailyInsight：2–3句跨國比較觀察，點出今日印度與越南經濟走勢的共通點或政策分化。

參考最近一期格式與基準指標（僅作格式與未變動基準參考）：
{prev_hint}

【今日印度候選新聞】
{json.dumps(india_news, ensure_ascii=False, indent=2)}

【今日越南候選新聞】
{json.dumps(vietnam_news, ensure_ascii=False, indent=2)}

【今日黃金白銀候選新聞】
{json.dumps(metals_news, ensure_ascii=False, indent=2)}

請輸出單一 JSON 物件，頂層鍵名必須嚴格包含：dailyInsight, macro, india, vietnam, metals。"""


#  請精準改成 2.0 正式版模型：
def call_gemini(api_key: str, prompt: str) -> dict[str, Any]:
    domain_part1 = "https://" + "generative"
    domain_part2 = "language" + "." + "googleapis" + ".com"
    path_route = "/v1/models/gemini-3.5-flash-lite:generateContent"
    url = f"{domain_part1}{domain_part2}{path_route}?key={api_key}"


    news_item_schema = {

        "type": "OBJECT",
        "properties": {
            "category": {"type": "STRING"},
            "impactLevel": {"type": "STRING"},
            "title": {"type": "STRING"},
            "keyMetric": {"type": "STRING"},
            "summary": {"type": "STRING"},
            "impact": {"type": "STRING"},
            "source": {"type": "STRING"},
            "url": {"type": "STRING"},
            "publishedDate": {"type": "STRING"},
        },
        "required": [
            "category",
            "impactLevel",
            "title",
            "keyMetric",
            "summary",
            "impact",
            "source",
            "url",
            "publishedDate",
        ],
    }
    macro_country_schema = {
        "type": "OBJECT",
        "properties": {
            "stance": {"type": "STRING"},
            "metrics": {
                "type": "ARRAY",
                "items": {
                    "type": "OBJECT",
                    "properties": {
                        "label": {"type": "STRING"},
                        "value": {"type": "STRING"},
                        "sub": {"type": "STRING"},
                    },
                    "required": ["label", "value", "sub"],
                },
            },
            "summary": {"type": "STRING"},
        },
        "required": ["stance", "metrics", "summary"],
    }
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.2,
            "responseMimeType": "application/json",
            "responseSchema": {
                "type": "OBJECT",
                "properties": {
                    "dailyInsight": {"type": "STRING"},
                    "macro": {
                        "type": "OBJECT",
                        "properties": {
                            "india": macro_country_schema,
                            "vietnam": macro_country_schema,
                        },
                        "required": ["india", "vietnam"],
                    },
                    "india": {"type": "ARRAY", "items": news_item_schema},
                    "vietnam": {"type": "ARRAY", "items": news_item_schema},
                    "metals": {"type": "ARRAY", "items": news_item_schema},
                },
                "required": ["dailyInsight", "macro", "india", "vietnam", "metals"],
            },
        },
    }
    
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            body = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Gemini API HTTP {exc.code}: {detail}") from exc

    text = body["candidates"][0]["content"]["parts"][0]["text"]
    return json.loads(text)

def call_openai(api_key: str, prompt: str) -> dict[str, Any]:
    url = "https://api.openai.com/v1/chat/completions"
    payload = {
        "model": "gpt-4o-mini",
        "temperature": 0.2,
        "response_format": {"type": "json_object"},
        "messages": [
            {
                "role": "system",
                "content": "You are a financial analyst. Output valid JSON only in Traditional Chinese (zh-Hant).",
            },
            {"role": "user", "content": prompt},
        ],
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            body = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"OpenAI API HTTP {exc.code}: {detail}") from exc

    text = body["choices"][0]["message"]["content"]
    return json.loads(text)


def validate_news_links(
    data: dict[str, Any],
    candidates_by_section: dict[str, list[dict[str, str]]],
) -> None:
    """Reject generated items whose link is not a real candidate link.

    Every published item (india 5, vietnam 5, metals 2) must carry a url
    copied exactly from that section's candidate list. An empty or
    invented link raises ValueError so the workflow retry runs instead
    of publishing. Source and publishedDate are canonicalised from the
    matched candidate so they cannot be fabricated either.
    """
    expected_counts = {"india": 5, "vietnam": 5, "metals": 2}
    for section, expected in expected_counts.items():
        items = data.get(section)
        if not isinstance(items, list) or len(items) < expected:
            raise ValueError(
                f"{section}: expected at least {expected} items, "
                f"got {len(items) if isinstance(items, list) else 'none'}"
            )
        candidate_by_url: dict[str, dict[str, str]] = {}
        for candidate in candidates_by_section.get(section, []):
            url = (candidate.get("url") or "").strip()
            if url and url not in candidate_by_url:
                candidate_by_url[url] = candidate
        seen_urls: set[str] = set()
        for item in items[:expected]:
            if not isinstance(item, dict):
                raise ValueError(f"{section}: news item is not an object")
            url = item.get("url")
            if not isinstance(url, str) or not url.strip():
                raise ValueError(f"{section}: news item has an empty url")
            url = url.strip()
            candidate = candidate_by_url.get(url)
            if candidate is None:
                raise ValueError(
                    f"{section}: url not in candidate news: {url}"
                )
            if url in seen_urls:
                raise ValueError(f"{section}: duplicate url: {url}")
            seen_urls.add(url)
            item["url"] = url
            item["source"] = candidate.get("source", "")
            if candidate.get("publishedDate"):
                item["publishedDate"] = candidate["publishedDate"]


def write_day_js(today_str: str, now_label: str, data: dict[str, Any]) -> None:
    DAYS_DIR.mkdir(parents=True, exist_ok=True)
    report_obj = {
        "date": today_str,
        "updatedAt": now_label,
        "dailyInsight": data.get("dailyInsight", ""),
        "macro": data.get("macro", {}),
        "india": (data.get("india") or [])[:5],
        "vietnam": (data.get("vietnam") or [])[:5],
        "metals": (data.get("metals") or [])[:2],
    }
    js_content = (
        "window.IND_VEN_REPORTS = window.IND_VEN_REPORTS || {};\n\n"
        f'window.IND_VEN_REPORTS["{today_str}"] = '
        + json.dumps(report_obj, ensure_ascii=False, indent=2)
        + ";\n"
    )
    out_path = DAYS_DIR / f"{today_str}.js"
    out_path.write_text(js_content, encoding="utf-8")
    print(f"Wrote {out_path}")


def update_manifest(today_str: str) -> None:
    existing_dates: list[str] = []
    if MANIFEST_PATH.exists():
        text = MANIFEST_PATH.read_text(encoding="utf-8")
        existing_dates = re.findall(r'"(\d{4}-\d{2}-\d{2})"', text)

    merged = [today_str] + [d for d in existing_dates if d != today_str]
    dates_json = json.dumps(merged, ensure_ascii=False, indent=2)
    content = (
        "// 每日經貿簡報日期索引（由新到舊排列）\n"
        "// 每日自動更新腳本會將最新日期 YYYY-MM-DD 加入此陣列最前方\n"
        f"window.IND_VEN_DATES = {dates_json};\n"
    )
    MANIFEST_PATH.write_text(content, encoding="utf-8")
    print(f"Updated {MANIFEST_PATH} (total {len(merged)} dates)")


def main() -> int:
    now_shanghai = datetime.now(TZ_SHANGHAI)
    target_date = (os.environ.get("TARGET_DATE") or "").strip()
    if target_date and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", target_date):
        print(f"[ERROR] Invalid TARGET_DATE: {target_date}", file=sys.stderr)
        return 1

    today_str = target_date or now_shanghai.strftime("%Y-%m-%d")
    now_label = now_shanghai.strftime("%Y-%m-%d %H:%M (Asia/Shanghai)")

    india_raw: list[dict[str, str]] = []
    for label, url in INDIA_FEEDS:
        india_raw.extend(fetch_rss(label, url))

    vietnam_raw: list[dict[str, str]] = []
    for label, url in VIETNAM_FEEDS:
        vietnam_raw.extend(fetch_rss(label, url))

    metals_raw: list[dict[str, str]] = []
    for label, url in METALS_FEEDS:
        metals_raw.extend(fetch_rss(label, url))

    india_news = dedupe_items(india_raw, max_items=25)
    vietnam_news = dedupe_items(vietnam_raw, max_items=25)
    metals_news = dedupe_items(metals_raw, max_items=25)

    if len(india_news) < 5 or len(vietnam_news) < 5 or len(metals_news) < 2:
        print(
            "[ERROR] Insufficient RSS items "
            f"(india={len(india_news)}, vietnam={len(vietnam_news)}, "
            f"metals={len(metals_news)}); failing so the workflow retries "
            "instead of generating without real candidate news.",
            file=sys.stderr,
        )
        return 1

    gemini_key = (os.environ.get("GEMINI_API_KEY") or "").strip()
    openai_key = (os.environ.get("OPENAI_API_KEY") or "").strip()

    if not gemini_key and not openai_key:
        print(
            "[ERROR] Missing API key. Please set GEMINI_API_KEY (recommended) or OPENAI_API_KEY in GitHub Secrets.",
            file=sys.stderr,
        )
        return 1

    prev_hint = load_previous_macro_hint()
    prompt = build_prompt(today_str, india_news, vietnam_news, metals_news, prev_hint)

    if gemini_key:
        
        print("Calling Gemini API (gemini-2.0-flash)...")
        structured = call_gemini(gemini_key, prompt)
    else:
        print("Calling OpenAI API (gpt-4o-mini)...")
        structured = call_openai(openai_key, prompt)

    try:
        validate_news_links(
            structured,
            {
                "india": india_news,
                "vietnam": vietnam_news,
                "metals": metals_news,
            },
        )
    except ValueError as exc:
        print(
            f"[ERROR] Generated news failed link validation: {exc}; "
            "failing so the workflow retries instead of publishing.",
            file=sys.stderr,
        )
        return 1

    write_day_js(today_str, now_label, structured)
    update_manifest(today_str)
    print("Daily update completed successfully.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
