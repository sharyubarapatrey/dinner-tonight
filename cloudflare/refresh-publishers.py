"""Save dinner links from publisher RSS feeds for the current edition."""
import html
import json
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import urlopen
from xml.etree import ElementTree

root = Path(__file__).resolve().parent
week = max((root / "editions").glob("????-??-??.json")).name
directory = root / "publisher-picks"
directory.mkdir(exist_ok=True)
dest = directory / week
previous = sorted(directory.glob("*.json"))
picks = json.loads(previous[-1].read_text()) if previous else {}
feeds = {
    "Love and Lemons": "https://www.loveandlemons.com/category/recipes/main-dish/feed/",
    "RecipeTin Eats": "https://www.recipetineats.com/feed/",
    "Half Baked Harvest": "https://www.halfbakedharvest.com/category/recipes/dinner/feed/",
    "Budget Bytes": "https://www.budgetbytes.com/category/recipes/main-dish/feed/",
}
for publisher, feed in feeds.items():
    try:
        with urlopen(feed, timeout=15) as response:
            items = ElementTree.fromstring(response.read()).findall("./channel/item")
        links = []
        for item in items:
            title = html.unescape(item.findtext("title", "")).strip()
            url = item.findtext("link", "").strip()
            categories = " ".join(c.text or "" for c in item.findall("category")).lower()
            if publisher == "RecipeTin Eats" and ("good to know" in categories or not any(word in categories for word in ("mains", "dinner", "pasta", "chicken", "roasts", "soup"))):
                continue
            if title and urlparse(url).scheme == "https" and urlparse(url).hostname == urlparse(feed).hostname:
                links.append({"title": title, "url": url})
        if links:
            picks[publisher] = links[:3]
    except (OSError, ValueError, ElementTree.ParseError) as error:
        print(f"{publisher}: {error}")
if not picks:
    raise SystemExit("No publisher links available")
dest.write_text(json.dumps(picks, ensure_ascii=False, indent=2) + "\n")
