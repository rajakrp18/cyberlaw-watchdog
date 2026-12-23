"""
Legal News RSS Scraper
Monitors LiveLaw.in and BarAndBench.com RSS feeds.
Both are major Indian legal news publications with open RSS feeds — very accessible.
Focuses on cyber law, bank fraud, digital arrest, and regulatory updates.
"""
from __future__ import annotations

import hashlib
import logging
import re
from datetime import datetime
from email.utils import parsedate_to_datetime
from typing import List, Optional

from bs4 import BeautifulSoup

from app.scrapers.base import BaseRegulatoryScraper, ScrapedDocument

logger = logging.getLogger(__name__)

CYBER_KEYWORDS = [
    "cyber", "fraud", "bank account freeze", "mule account", "digital arrest",
    "NCRP", "UPI fraud", "IT Act", "cybercrime", "account lien", "CERT-In",
    "I4C", "phishing", "OTP fraud", "bank freeze", "restitution", "RBI circular",
    "data breach", "ransomware", "section 66", "section 43", "BNSS",
]

RSS_SOURCES = [
    {
        "name": "Bar and Bench",
        "url": "https://www.barandbench.com/feed",
        "authority_prefix": "Bar and Bench",
        "doc_type": "LEGAL_NEWS",
    },
    {
        "name": "Google News (India Cyber Crime & Freeze)",
        "url": "https://news.google.com/rss/search?q=cyber+fraud+bank+freeze+OR+digital+arrest+OR+NCRP+when:7d&hl=en-IN&gl=IN&ceid=IN:en",
        "authority_prefix": "Media / News Feed",
        "doc_type": "NEWS_ARTICLE",
    },
    {
        "name": "Google News (Bank Accounts & CrPC 102)",
        "url": "https://news.google.com/rss/search?q=Section+102+CrPC+bank+freeze+OR+mule+accounts+High+Court+when:7d&hl=en-IN&gl=IN&ceid=IN:en",
        "authority_prefix": "Media / News Feed",
        "doc_type": "LEGAL_NEWS",
    },
]

LEGAL_PRESS_PUBLISHERS = (
    "bar and bench",
    "livelaw",
    "live law",
    "scc online",
    "verdictum",
    "lawtrend",
    "legal",
)

COURT_COVERAGE_PATTERNS = (
    "high court",
    "supreme court",
    "court rejects",
    "court denies",
    "court directs",
    "court quashes",
    "court orders",
    "court grants",
    "bail plea",
    "denies bail",
    "rejects bail",
    "writ petition",
    "sec 102",
    "section 102",
    "bnss 106",
    "section 457",
    "magistrate",
    "judgment",
    "bench",
)


def extract_media_publisher(title: str, source_obj: object = None, default: str = "Media / News Feed") -> str:
    """Extract real news publisher from RSS <source> or Google News 'Headline - Publisher' title suffix."""
    if isinstance(source_obj, dict):
        src_title = (source_obj.get("title") or "").strip()
        if src_title:
            return _normalize_publisher_name(src_title)
    elif getattr(source_obj, "title", None):
        src_title = str(getattr(source_obj, "title")).strip()
        if src_title:
            return _normalize_publisher_name(src_title)

    # Google News RSS headlines typically append " - Publisher Name"
    if " - " in title:
        candidate = title.rsplit(" - ", 1)[-1].strip()
        if 2 <= len(candidate) <= 60 and "|" not in candidate:
            return _normalize_publisher_name(candidate)
    return default


def _normalize_publisher_name(name: str) -> str:
    low = name.strip().lower()
    if low in ("the 420.in", "the420.in", "the420", "the 420"):
        return "The420.in"
    if "bar and bench" in low or "bar & bench" in low:
        return "Bar and Bench"
    if "livelaw" in low or "live law" in low:
        return "LiveLaw"
    if "livemint" in low:
        return "LiveMint"
    if low in ("rediff", "rediff.com"):
        return "Rediff.com"
    if "times of india" in low:
        return "The Times of India"
    if "hindustan times" in low:
        return "Hindustan Times"
    if "new indian express" in low:
        return "The New Indian Express"
    if "indian express" in low:
        return "The Indian Express"
    if "guwahati plus" in low:
        return "Guwahati Plus News"
    return name.strip()


def classify_news_source_and_type(
    title: str,
    raw_text: str = "",
    source_obj: object = None,
    default_authority: str = "Media / News Feed",
) -> tuple[str, str]:
    """
    Determine real publisher name and whether the press article is LEGAL_NEWS
    (reporting a judicial ruling/court order) vs general NEWS_ARTICLE.
    """
    publisher = extract_media_publisher(title, source_obj=source_obj, default=default_authority)
    pub_low = publisher.lower()
    combined = f"{title} {raw_text[:800]}".lower()

    # Opinion pieces and safety guides are commentary, never court judgments/LEGAL_NEWS
    is_opinion_or_guide = any(
        marker in title.lower()
        for marker in ("opinion |", "opinion:", "5 early signs", "why educated", "how to spot", "explainer")
    )
    if is_opinion_or_guide:
        return publisher, "NEWS_ARTICLE"

    if any(lp in pub_low for lp in LEGAL_PRESS_PUBLISHERS):
        return publisher, "LEGAL_NEWS"

    if any(pat in combined for pat in COURT_COVERAGE_PATTERNS):
        return publisher, "LEGAL_NEWS"

    return publisher, "NEWS_ARTICLE"


def _is_cyber_relevant(text: str) -> bool:
    text_lower = text.lower()
    return any(kw.lower() in text_lower for kw in CYBER_KEYWORDS)


def _parse_rss_date(date_str: str) -> Optional[datetime]:
    if not date_str:
        return None
    try:
        return parsedate_to_datetime(date_str).replace(tzinfo=None)
    except Exception:
        pass
    for fmt in ["%a, %d %b %Y %H:%M:%S %z", "%Y-%m-%dT%H:%M:%S%z"]:
        try:
            return datetime.strptime(date_str.strip(), fmt).replace(tzinfo=None)
        except ValueError:
            continue
    return None


class LegalNewsRSSScraper(BaseRegulatoryScraper):
    source_name = "Legal News RSS (Bar & Bench & Live Feeds)"
    base_url = "https://www.barandbench.com"
    check_robots = False
    min_request_delay = 1.0

    async def discover_documents(self) -> List[ScrapedDocument]:
        documents: List[ScrapedDocument] = []
        seen_urls: set = set()

        for source in RSS_SOURCES:
            try:
                logger.info(f"[LegalNewsRSS] Fetching feed: {source['name']}")
                entries = await self._fetch_feed(source["url"])

                for entry in entries[:15]:  # Latest 15 per feed
                    title = entry.get("title", "")
                    link  = entry.get("link", "")
                    summary = entry.get("summary", entry.get("description", ""))

                    if not link or not title:
                        continue
                    if link in seen_urls:
                        continue
                    seen_urls.add(link)

                    if not _is_cyber_relevant(title + " " + summary):
                        continue

                    # Fetch full article text or construct from summary
                    article_text = None
                    try:
                        # Only try direct fetch for non-google links or fast responses
                        if "news.google.com" not in link:
                            article_text = await self._fetch_article_text(link)
                    except Exception:
                        pass

                    clean_summary = BeautifulSoup(summary or "", "html.parser").get_text(strip=True)
                    if not article_text or len(article_text) < 60:
                        article_text = f"{title}\n\nLegal Intelligence Summary: {clean_summary}\nSource: {source['name']}\nDirect Reference: {link}"

                    content_hash = hashlib.sha256(link.encode()).hexdigest()[:32]
                    pub_date = _parse_rss_date(
                        entry.get("published", entry.get("updated", ""))
                    ) or datetime.utcnow()

                    clean_title = title.strip()[:250]
                    pub_authority, detected_doc_type = classify_news_source_and_type(
                        clean_title,
                        article_text,
                        source_obj=entry.get("source"),
                        default_authority=source["authority_prefix"],
                    )
                    if source.get("doc_type") == "LEGAL_NEWS" and "bar and bench" in pub_authority.lower():
                        detected_doc_type = "LEGAL_NEWS"

                    documents.append(ScrapedDocument(
                        title=clean_title,
                        original_url=link,
                        authority=pub_authority,
                        raw_text=article_text[:12000],
                        content_hash=content_hash,
                        publication_date=pub_date,
                        document_type=detected_doc_type,
                        metadata={"feed": source["name"], "feed_url": source["url"], "publisher": pub_authority},
                    ))
                    logger.info(f"[LegalNewsRSS] Found [{detected_doc_type} | {pub_authority}]: {clean_title[:70]}")

            except Exception as exc:
                logger.warning(f"[LegalNewsRSS] Feed '{source['name']}' failed: {exc}")

        logger.info(f"[LegalNewsRSS] Total discovered: {len(documents)}")
        return documents

    async def _fetch_article_text(self, url: str) -> Optional[str]:
        try:
            resp = await self._fetch(url)
            soup = BeautifulSoup(resp.text, "lxml")
            # Remove nav/header/footer clutter
            for tag in soup(["nav", "header", "footer", "script", "style", "aside"]):
                tag.decompose()
            # Try article body selectors common to LiveLaw / Bar & Bench
            content = (
                soup.select_one("div.article-content") or
                soup.select_one("div.post-content") or
                soup.select_one("article") or
                soup.select_one("div.entry-content") or
                soup.select_one("main")
            )
            if content:
                return content.get_text(separator="\n", strip=True)
            return soup.get_text(separator="\n", strip=True)[:12000]
        except Exception as exc:
            logger.debug(f"[LegalNewsRSS] Article fetch failed {url}: {exc}")
            return None

    @staticmethod
    def _detect_authority(title: str, text: str, default: str) -> str:
        publisher, _ = classify_news_source_and_type(title, text, default_authority=default)
        return publisher
