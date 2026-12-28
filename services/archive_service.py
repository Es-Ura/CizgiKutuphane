from __future__ import annotations

import hashlib
import html as html_lib
import io
import json
import mimetypes
import os
import posixpath
import re
import shutil
import string
import threading
import urllib.parse
import zipfile
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from services.config_service import CACHE_DIR, COVERS_DIR, ensure_data_dirs

try:
    import rarfile  # type: ignore
except ImportError:
    rarfile = None

try:
    from PIL import Image, ImageOps  # type: ignore
except ImportError:
    Image = None
    ImageOps = None

try:
    import fitz  # type: ignore  # PyMuPDF
except ImportError:
    fitz = None

try:
    import ebooklib  # type: ignore
    from ebooklib import epub  # type: ignore
except ImportError:
    ebooklib = None
    epub = None

try:
    from bs4 import BeautifulSoup  # type: ignore
except ImportError:
    BeautifulSoup = None

SUPPORTED_EXTENSIONS = {".cbr", ".cbz", ".pdf", ".epub"}
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp"}
INDEX_CACHE_FILE = CACHE_DIR / "archive_index.json"

MIME_FALLBACKS = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".bmp": "image/bmp",
}


def natural_sort_key(text: str) -> list[Any]:
    parts = re.split(r"(\d+)", text.lower())
    return [int(part) if part.isdigit() else part for part in parts]


def is_valid_image_member(name: str) -> bool:
    normalized = name.replace("\\", "/")
    if not normalized or normalized.endswith("/"):
        return False
    segments = [seg for seg in normalized.split("/") if seg]
    if not segments:
        return False
    for seg in segments:
        if seg == "__MACOSX" or seg.startswith("."):
            return False
    ext = Path(segments[-1]).suffix.lower()
    return ext in IMAGE_EXTENSIONS


def guess_image_mime(filename: str) -> str:
    ext = Path(filename).suffix.lower()
    if ext in MIME_FALLBACKS:
        return MIME_FALLBACKS[ext]
    guessed, _ = mimetypes.guess_type(filename)
    return guessed or "application/octet-stream"


def make_comic_id(file_path: Path) -> str:
    norm = os.path.normcase(str(file_path.resolve()))
    return hashlib.sha1(norm.encode("utf-8")).hexdigest()[:16]


def make_series_id(series_key: str) -> str:
    return hashlib.sha1(f"series:{series_key}".encode("utf-8")).hexdigest()[:16]


def _parse_number(raw: str) -> float | None:
    try:
        return float(raw)
    except ValueError:
        return None


def _format_issue_label(num: float | None) -> str | None:
    if num is None:
        return None
    if num.is_integer():
        return f"#{int(num)}"
    return f"#{num:g}"


def normalize_series_key(title: str) -> str:
    """Tire, noktalama ve boşluk farklarını temizleyerek eşleştirme anahtarı üretir."""
    lowered = title.replace("İ", "i").replace("I", "i").replace("ı", "i").lower()
    cleaned = re.sub(r"[\s\-–—_.:,/\\]+", " ", lowered)
    cleaned = re.sub(r"[^\w\sçğöşü]", "", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def _is_likely_year(num_str: str) -> bool:
    """4 haneli 1900-2199 arası sayıları (ör. 1984, 2099) yıl/isim parçası olarak korur."""
    if len(num_str) != 4 or num_str.startswith("0"):
        return False
    try:
        val = int(num_str)
        return 1900 <= val <= 2199
    except ValueError:
        return False


def _pick_display_title(candidates: list[str], fallback: str) -> str:
    """Aynı serinin başlık adayları arasından en temiz görünen biçimi seçer."""
    valid = [c.strip() for c in candidates if c and c.strip()]
    if not valid:
        return fallback
    mixed_case = [c for c in valid if c != c.lower() and c != c.upper()]
    pool = mixed_case or [c for c in valid if c != c.lower()] or valid
    pool.sort(key=lambda s: (len(s), s.lower()))
    return pool[0]


GENERIC_CONTAINER_FOLDERS = {
    "cizgi roman",
    "cizgi romanlar",
    "manga",
    "mangalar",
    "dc",
    "dc comics",
    "marvel",
    "marvel comics",
    "diger studyolar",
    "bagimsiz",
    "indie",
    "kitap",
    "kitaplar",
    "e-kitap",
    "ekitap",
    "ebook",
    "ebooks",
    "roman",
    "romanlar",
    "pdf",
    "cbr",
    "cbz",
    "epub",
    "ciltler",
    "bolumler",
    "turkce",
    "tr",
    "eng",
    "english",
    "scan",
    "arsiv",
    "krizler",
    "eventler",
    "events",
    "image",
    "dark horse",
    "vertigo",
    "one shot",
    "oneshot",
    "tek sayilar",
    "seriler",
}

GENERIC_VOLUME_WORDS = {
    "cilt",
    "ciltler",
    "vol",
    "volume",
    "bolum",
    "bolumler",
    "sayi",
    "sayilar",
    "chapter",
    "ch",
    "part",
    "kisim",
    "kitap",
    "book",
    "issue",
    "iss",
    "tome",
    "tpb",
    "no",
    "episode",
    "ep",
    "special",
    "ozel",
    "ekstra",
    "extra",
    "final",
    "bonus",
    "yarim",
    "eksik",
}

BOOK_UNIVERSE_RULES: list[tuple[str, tuple[str, ...]]] = [
    (
        "Buz ve Ateşin Şarkısı",
        (
            "game of thrones",
            "taht oyunlari",
            "buz ve ates",
            "asoiaf",
            "krallarin carpismasi",
            "kiliclarin firtinasi",
            "kargalarin ziyafeti",
            "ejderhalarin dansi",
            "ates ve kan",
            "yedi krallik sovalye",
        ),
    ),
    (
        "Orta Dünya",
        (
            "yuzuklerin efendisi",
            "lord of the rings",
            "lotr",
            "hobbit",
            "silmarillion",
            "bitmemis oykuler",
            "hurin",
            "beren",
            "gondolin",
            "orta dunya",
            "tolkien",
            "yuzuk kardesligi",
            "iki kule",
            "kralin donusu",
        ),
    ),
    (
        "Harry Potter",
        (
            "harry potter",
            "felsefe tasi",
            "sirlar odasi",
            "azkaban tutsagi",
            "ates kadehi",
            "zumruduanka yoldasligi",
            "melez prens",
            "olum yadigarlari",
            "hogwarts",
        ),
    ),
    (
        "The Witcher",
        (
            "witcher",
            "son dilek",
            "kader kilici",
            "elflerin kani",
            "nefret cagi",
            "atesle imtihan",
            "kirlangic kulesi",
            "golun hanimi",
            "firtina mevsimi",
        ),
    ),
    (
        "Zaman Çarkı",
        (
            "zaman carki",
            "wheel of time",
            "yeni bahar",
            "dunyanin gozu",
            "buyuk av",
            "yenidogan ejder",
            "golge yukseliyor",
            "goklerin atesi",
            "kaos lordu",
            "kiliclar taci",
            "hancerler yolu",
            "kisin yuregi",
            "alacakaranlik kavsagi",
            "dusler hanceri",
            "toplanan firtina",
            "geceyarisi kuleleri",
            "isigin anisi",
        ),
    ),
    ("Dune", ("dune", "arrakis", "paul atreides")),
    ("Yerdeniz", ("yerdeniz", "earthsea")),
    (
        "Vakıf",
        (
            "vakif serisi",
            "vakif ve imparatorluk",
            "ikinci vakif",
            "vakif'in siniri",
            "vakif ve dunya",
            "vakif kurulurken",
            "vakif ileri",
            "foundation",
        ),
    ),
    (
        "Fırtınaışığı Arşivi",
        (
            "firtinaisigi",
            "stormlight",
            "krallarin yolu",
            "parlayan sozler",
            "oathbringer",
            "savas ritmi",
        ),
    ),
    (
        "Sissoylu",
        ("sissoylu", "mistborn", "son imparatorluk", "kusatma kuyusu", "caglarin kahramani"),
    ),
    ("Kralkatili Güncesi", ("kralkatili", "ruzgarin adi", "bilge adamin korkusu")),
    ("Narnia Günlükleri", ("narnia",)),
    (
        "Percy Jackson",
        (
            "percy jackson",
            "simsek hirsizi",
            "canavarlar denizi",
            "titanin laneti",
            "labirent savasi",
            "son olimposlu",
        ),
    ),
    ("Açlık Oyunları", ("aclik oyunlari", "atesi yakalamak", "alayci kus")),
]


def _fold_tr(text: str) -> str:
    lowered = (
        str(text or "")
        .replace("İ", "i")
        .replace("I", "i")
        .replace("ı", "i")
        .lower()
    )
    return lowered.translate(str.maketrans("çğöşü", "cgosu"))


def _format_series_casing(name: str) -> str:
    """Tamamı büyük harfli uzun başlıkları (ör. BERSERK, KARA BUHRAN) başlık biçimine çevirir."""
    cleaned = re.sub(r"\s+", " ", str(name or "")).strip(" -–—.:")
    if not cleaned:
        return ""
    letters = [ch for ch in cleaned if ch.isalpha()]
    if len(letters) < 4:
        return cleaned
    if not all(ch.isupper() for ch in letters):
        return cleaned

    def _cap_word(word: str) -> str:
        if not word:
            return word
        # Kısa bilinen kısaltmaları koru
        if word.upper() in ("DC", "MCU", "II", "III", "IV", "VI", "VII", "VIII"):
            return word.upper()
        lowered = word.replace("İ", "i").lower()
        return lowered[0].upper() + lowered[1:]

    parts = re.split(r"(\s+|[-–—:/])", cleaned)
    return "".join(_cap_word(p) if p and any(c.isalpha() for c in p) else p for p in parts)


def _strip_leading_order_prefix(text: str) -> tuple[str, float | None]:
    """Baştaki '7- BERSERK', '01. Bleach', '#04 - Kara Buhran' gibi sıra öneklerini temizler."""
    raw = str(text or "").strip()
    m = re.match(r"^\s*#?(\d+(?:\.\d+)?)\s*[-–—.:]+\s*(.+)$", raw)
    if m:
        num = _parse_number(m.group(1))
        rest = m.group(2).strip(" -–—.:")
        if rest:
            return rest, num
    return raw, None


def _extract_series_from_folder(relative_folder: str) -> str:
    """Üst klasör yolundan jenerik kategori/format klasörlerini atlayarak seri adını çıkarır."""
    norm = str(relative_folder or "").replace("\\", "/")
    segments = [seg.strip() for seg in norm.split("/") if seg.strip()]
    if not segments:
        return ""

    fallback_cleaned = ""
    for seg in reversed(segments):
        cleaned = re.sub(r"\s*[\(\[\{][^\)\]\}]*[\)\]\}]", " ", seg)
        cleaned = cleaned.replace("_", " ")
        cleaned = re.sub(r"\s+", " ", cleaned).strip(" -–—.:")
        cleaned, _ = _strip_leading_order_prefix(cleaned)
        cleaned = re.sub(r"\s+", " ", cleaned).strip(" -–—.:")
        if not cleaned:
            continue
        if not fallback_cleaned:
            fallback_cleaned = cleaned
        folded = _fold_tr(cleaned)
        if folded in GENERIC_CONTAINER_FOLDERS or re.fullmatch(r"\d+(?:\.\d+)?", folded):
            continue
        return _format_series_casing(cleaned)

    return _format_series_casing(fallback_cleaned)


def _detect_generic_volume_filename(raw_working: str) -> tuple[bool, float | None]:
    """Dosya adı yalnızca jenerik cilt/bölüm/vol kalıbından (ör. 'Cilt 5 Yarım', 'Cilt 11-1 bölüm eksik') oluşuyor mu?"""
    folded = _fold_tr(raw_working).strip(" -–—.:")
    if not folded:
        return True, None

    # Salt sayı veya sayı aralığı: "01", "001", "01-05"
    m_only_num = re.match(r"^#?(\d+(?:\.\d+)?)(?:\s*[-–—]\s*\d+(?:\.\d+)?)?$", folded)
    if m_only_num:
        return True, _parse_number(m_only_num.group(1))

    # Jenerik belirteçle başlayan dosya adları: "Cilt 1", "Cilt 5 Yarım", "Cilt 11-1 bölüm eksik", "Vol. 02", "v01"
    m_lead_kw = re.match(
        r"^(?:cilt|vol(?:ume)?|bolum|sayi|chapter|ch|part|kisim|kitap|book|issue|iss|tome|tpb|episode|ep|no|#|v)\s*\.?\s*#?\s*(\d+(?:\.\d+)?)\b.*$",
        folded,
    )
    if m_lead_kw:
        return True, _parse_number(m_lead_kw.group(1))

    # Tek başına jenerik kelime (ör. "Cilt", "Özel", "Final", "Bonus")
    if folded in GENERIC_VOLUME_WORDS:
        return True, None

    return False, None


def resolve_book_universe_series(
    raw_title: str,
    relative_folder: str = "",
    file_format: str = "",
    category: str = "",
) -> str | None:
    """Kitap kategorisindeki veya EPUB/PDF dosyalarındaki ortak evren/seri adını belirler."""
    fmt_upper = str(file_format or "").strip().upper().lstrip(".")
    cat_folded = _fold_tr(category)
    if cat_folded in ("manga", "marvel", "dc"):
        return None
    is_book_candidate = fmt_upper in ("EPUB", "PDF") or cat_folded == "kitap"
    if not is_book_candidate:
        return None

    haystack = _fold_tr(f"{relative_folder} {raw_title}")
    for canonical_title, keywords in BOOK_UNIVERSE_RULES:
        for kw in keywords:
            if len(kw) <= 5:
                if re.search(rf"\b{re.escape(kw)}\b", haystack):
                    return canonical_title
            else:
                if re.search(rf"\b{re.escape(kw)}", haystack):
                    return canonical_title
    return None


def clean_series_title_and_issue(
    raw_title: str,
    relative_folder: str = "",
    *,
    file_format: str = "",
    category: str = "",
) -> dict[str, Any]:
    """Dosya adından tüm cilt/sayı/bölüm eklerini temizleyip ortak seri başlığı ve sayı numarası üretir."""
    working = raw_title.replace("_", " ").strip()
    issue_from_paren: float | None = None
    leading_num: float | None = None
    trailing_num: float | None = None

    # 1) Parantez içindeki "(01 of 05)" / "(1/5)" sayı bilgisini yakala
    of_match = re.search(
        r"\(\s*#?(\d+(?:\.\d+)?)\s*(?:of|/)\s*\d+\s*\)", working, flags=re.IGNORECASE
    )
    if of_match:
        issue_from_paren = _parse_number(of_match.group(1))
        working = (working[: of_match.start()] + " " + working[of_match.end() :]).strip()

    # 2) Tüm parantez, köşeli parantez ve süslü parantez etiketlerini temizle: (2009), (Türkçe), [Digital], {scan}
    working = re.sub(r"\s*[\(\[\{][^\)\]\}]*[\)\]\}]", " ", working).strip()

    # 3) Ondalık sayıları (1.5) bozmadan dosya adı noktalarını boşluğa çevir: "Berserk.Vol.01" -> "Berserk Vol 01"
    working = re.sub(r"(?<!\d)\.(?!\d)", " ", working)
    working = re.sub(r"(?<=\D)\.(?=\d)", " ", working)
    working = re.sub(r"(?<=\d)\.(?=\D)", " ", working)
    working = re.sub(r"\s+", " ", working).strip()

    # 3.5) Jenerik cilt/bölüm dosya adı mı? ("Cilt 1", "Cilt 5 Yarım", "Cilt 11-1 bölüm eksik", "Vol 02")
    is_generic_file, generic_num = _detect_generic_volume_filename(working)

    # 4) Baştaki sıralama öneklerini yakala ve temizle: "7- BERSERK", "001 - ", "01. ", "#01 - "
    working, lead_prefix_num = _strip_leading_order_prefix(working)
    if lead_prefix_num is not None:
        leading_num = lead_prefix_num

    # 5) Cilt / Vol / # / No / Sayı / Issue / Ch / Bölüm / Kitap / Book / Part / Tome eklerini sağdan sola döngüyle temizle
    marker_kw = (
        r"(?:cilt|vol(?:ume)?|say[ıi]|issue|iss|ch(?:apter)?|b[öo]l[üu]m|"
        r"kitap|book|part|k[ıi]s[ıi]m|tome|tpb|episode|ep|no|#|v|c)"
    )
    marker_with_sub_re = re.compile(
        rf"^(?P<head>.+?)(?:[\s\-–—]+){marker_kw}\s*#?\s*(?P<num>\d{{1,4}}(?:\.\d+)?)"
        rf"(?:\s*[-–—]\s*\d{{1,4}}(?:\.\d+)?)?\s*[-–—:]\s+.+$",
        flags=re.IGNORECASE,
    )
    marker_end_re = re.compile(
        rf"(?:[\s\-–—]+){marker_kw}\s*#?\s*(?P<num>\d{{1,4}}(?:\.\d+)?)"
        rf"(?:\s*[-–—]\s*\d{{1,4}}(?:\.\d+)?)?\s*$",
        flags=re.IGNORECASE,
    )
    range_end_re = re.compile(
        r"(?:[\s\-–—]+)(?P<num>\d{1,3}(?:\.\d+)?)\s*[-–—]\s*\d{1,3}(?:\.\d+)?\s*$"
    )
    bare_end_re = re.compile(r"(?:[\s\-–—]+)(?P<num>\d{1,4}(?:\.\d+)?)\s*$")

    for _ in range(5):
        changed = False

        m_sub = marker_with_sub_re.match(working)
        if m_sub:
            head = m_sub.group("head").strip(" -–—.:")
            if head:
                if trailing_num is None:
                    trailing_num = _parse_number(m_sub.group("num"))
                working = head
                changed = True
                continue

        m_end = marker_end_re.search(working)
        if m_end:
            candidate = working[: m_end.start()].strip(" -–—.:")
            if candidate:
                if trailing_num is None:
                    trailing_num = _parse_number(m_end.group("num"))
                working = candidate
                changed = True
                continue

        m_range = range_end_re.search(working)
        if m_range:
            candidate = working[: m_range.start()].strip(" -–—.:")
            if candidate:
                if trailing_num is None:
                    trailing_num = _parse_number(m_range.group("num"))
                working = candidate
                changed = True
                continue

        m_bare = bare_end_re.search(working)
        if m_bare:
            num_token = m_bare.group("num")
            raw_int_part = num_token.split(".", 1)[0]
            if not _is_likely_year(raw_int_part):
                candidate = working[: m_bare.start()].strip(" -–—.:")
                if candidate:
                    if trailing_num is None:
                        trailing_num = _parse_number(num_token)
                    working = candidate
                    changed = True
                    continue

        if not changed:
            break

    # Kenarlardaki artık tire/noktalama ve fazla boşlukları temizle
    cleaned_title = re.sub(r"\s+", " ", working).strip(" -–—.:")
    cleaned_title, extra_lead = _strip_leading_order_prefix(cleaned_title)
    if leading_num is None and extra_lead is not None:
        leading_num = extra_lead

    # Kitap evren / seri sözlüğü eşleşmesi (ör. Buz ve Ateşin Şarkısı, Orta Dünya, Zaman Çarkı)
    book_universe = resolve_book_universe_series(
        raw_title, relative_folder, file_format=file_format, category=category
    )
    if book_universe:
        cleaned_title = book_universe
        if trailing_num is None and generic_num is not None:
            trailing_num = generic_num
    else:
        # Jenerik cilt/bölüm dosya adı veya temizleme sonrası geriye sadece jenerik kelime kaldıysa üst klasör adını kullan
        folded_cleaned = _fold_tr(cleaned_title)
        only_marker_re = re.compile(
            rf"^(?:{marker_kw}\s*#?\s*)?(\d+(?:\.\d+)?)(?:\s*[-–—]\s*\d+(?:\.\d+)?)?$",
            flags=re.IGNORECASE,
        )
        only_match = only_marker_re.match(cleaned_title) if cleaned_title else None
        is_generic_after = (
            is_generic_file
            or not cleaned_title
            or bool(only_match)
            or folded_cleaned in GENERIC_VOLUME_WORDS
            or bool(re.match(r"^(?:cilt|vol(?:ume)?|bolum|sayi|chapter|ch|part|kisim)\b", folded_cleaned))
        )

        if is_generic_after:
            only_num = _parse_number(only_match.group(1)) if only_match else None
            if trailing_num is None:
                trailing_num = generic_num if generic_num is not None else only_num
            folder_title = _extract_series_from_folder(relative_folder)
            if folder_title:
                cleaned_title = folder_title
            else:
                cleaned_title = _format_series_casing(raw_title.strip())
        else:
            cleaned_title = _format_series_casing(cleaned_title)

    issue_number = (
        trailing_num
        if trailing_num is not None
        else (issue_from_paren if issue_from_paren is not None else leading_num)
    )
    series_key = normalize_series_key(cleaned_title) or normalize_series_key(raw_title)

    return {
        "series_id": make_series_id(series_key),
        "series_key": series_key,
        "series_title": cleaned_title,
        "issue_number": issue_number,
        "issue_label": _format_issue_label(issue_number),
        "leading_number": leading_num,
    }


def parse_comic_series(
    raw_title: str,
    relative_folder: str = "",
    *,
    file_format: str = "",
    category: str = "",
) -> dict[str, Any]:
    """Dosya adından temiz seri başlığı, eşleştirme anahtarı ve sayı numarasını çıkarır."""
    return clean_series_title_and_issue(
        raw_title, relative_folder, file_format=file_format, category=category
    )


def build_series_groups(comics: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Çizgi roman listesini serilere göre gruplar ve her seriyi sayı sırasına dizer."""
    grouped: dict[str, list[dict[str, Any]]] = {}
    for comic in comics:
        key = comic.get("series_key") or normalize_series_key(comic.get("title", ""))
        grouped.setdefault(key, []).append(comic)

    series_list: list[dict[str, Any]] = []

    for key, items in grouped.items():
        def issue_sort_key(c: dict[str, Any]) -> tuple[Any, ...]:
            issue_num = c.get("issue_number")
            lead_num = c.get("leading_number")
            has_num = 0 if (issue_num is not None or lead_num is not None) else 1
            primary = issue_num if issue_num is not None else (lead_num if lead_num is not None else 0.0)
            secondary = lead_num if lead_num is not None else primary
            return (has_num, primary, secondary, natural_sort_key(c.get("filename", "")))

        sorted_items = sorted(items, key=issue_sort_key)
        first = sorted_items[0]

        formats = {c.get("format", "") for c in sorted_items if c.get("format")}
        format_label = next(iter(formats)) if len(formats) == 1 else "/".join(sorted(formats))

        total_pages = sum(int(c.get("page_count") or 0) for c in sorted_items)
        read_pages = 0
        completed_count = 0
        last_read_at = 0.0
        resume_comic = first

        for c in sorted_items:
            pages = int(c.get("page_count") or 0)
            prog = c.get("progress")
            if isinstance(prog, dict) and pages > 0:
                current_p = min(pages, int(prog.get("page", 0)) + 1)
                read_pages += current_p
                if current_p >= pages:
                    completed_count += 1
                updated = float(prog.get("updated_at") or 0.0)
                if updated > last_read_at:
                    last_read_at = updated
                    resume_comic = c

        progress_pct = round((read_pages / total_pages) * 100) if total_pages > 0 and read_pages > 0 else 0
        display_title = _pick_display_title(
            [str(c.get("series_title") or "") for c in sorted_items],
            first.get("title") or "Adsız Seri",
        )

        series_list.append(
            {
                "id": first.get("series_id") or make_series_id(key),
                "series_key": key,
                "title": display_title if len(sorted_items) > 1 else first.get("title", display_title),
                "series_title": display_title,
                "count": len(sorted_items),
                "is_series": len(sorted_items) > 1,
                "cover_url": first.get("cover_url", ""),
                "format": format_label,
                "folder": first.get("folder", ""),
                "total_pages": total_pages,
                "completed_count": completed_count,
                "progress_pct": min(100, progress_pct),
                "last_read_at": last_read_at,
                "resume_comic_id": resume_comic.get("id"),
                "error": first.get("error") if len(sorted_items) == 1 else None,
                "comics": sorted_items,
            }
        )

    series_list.sort(key=lambda s: natural_sort_key(s["title"]))
    return series_list


@dataclass
class ComicMeta:
    id: str
    title: str
    filename: str
    path: Path
    relative_folder: str
    format: str
    size_bytes: int
    mtime: float
    page_count: int | None = None
    error: str | None = None


class ArchiveService:
    """Yerel .cbr ve .cbz arşivlerini tarar, kapak üretir ve sayfaları sunar."""

    def __init__(self, custom_unrar_path: str = "") -> None:
        ensure_data_dirs()
        self._lock = threading.Lock()
        self._comics: dict[str, ComicMeta] = {}
        self._pages_cache: dict[str, tuple[float, int, list[str]]] = {}
        self._pdf_text_cache: dict[tuple[str, float, int], dict[str, Any]] = {}
        self._index_cache: dict[str, dict[str, Any]] = self._load_index_cache()
        self._rar_tool_path: str | None = None
        self._rar_tool_kind: str | None = None
        self.configure_rar_tool(custom_unrar_path)

    def _load_index_cache(self) -> dict[str, dict[str, Any]]:
        if not INDEX_CACHE_FILE.exists():
            return {}
        try:
            with INDEX_CACHE_FILE.open("r", encoding="utf-8") as fh:
                data = json.load(fh)
                if isinstance(data, dict):
                    return data
        except (OSError, json.JSONDecodeError):
            pass
        return {}

    def _save_index_cache(self) -> None:
        ensure_data_dirs()
        tmp = INDEX_CACHE_FILE.with_suffix(".tmp")
        try:
            with tmp.open("w", encoding="utf-8") as fh:
                json.dump(self._index_cache, fh, ensure_ascii=False)
            tmp.replace(INDEX_CACHE_FILE)
        except OSError:
            pass

    def configure_rar_tool(self, custom_path: str = "") -> dict[str, Any]:
        """Windows ve Linux/macOS üzerinde UnRAR veya 7-Zip aracını algılar."""
        self._rar_tool_path = None
        self._rar_tool_kind = None

        if rarfile is None:
            return self.get_tool_status()

        # Önce özel yol (kullanıcı ayarı veya ortam değişkeni)
        candidates: list[tuple[str, str]] = []
        for raw in (custom_path.strip(), os.getenv("UNRAR_TOOL", "").strip()):
            if raw:
                p = Path(raw)
                if p.is_file():
                    kind = "7z" if "7z" in p.name.lower() else "unrar"
                    candidates.append((kind, str(p)))

        # PATH içindeki araçlar
        for binary, kind in (
            ("unrar", "unrar"),
            ("UnRAR", "unrar"),
            ("7z", "7z"),
            ("7zz", "7z"),
        ):
            found = shutil.which(binary)
            if found:
                candidates.append((kind, found))

        # Windows'ta yaygın WinRAR / 7-Zip kurulum dizinleri
        common_windows_paths = [
            ("unrar", r"C:\Program Files\WinRAR\UnRAR.exe"),
            ("unrar", r"C:\Program Files (x86)\WinRAR\UnRAR.exe"),
            ("unrar", r"C:\Program Files\WinRAR\Rar.exe"),
            ("unrar", r"C:\Program Files (x86)\WinRAR\Rar.exe"),
            ("7z", r"C:\Program Files\7-Zip\7z.exe"),
            ("7z", r"C:\Program Files (x86)\7-Zip\7z.exe"),
        ]
        for kind, path_str in common_windows_paths:
            if Path(path_str).is_file():
                candidates.append((kind, path_str))

        for kind, path_str in candidates:
            if kind == "unrar":
                rarfile.UNRAR_TOOL = path_str
            elif kind == "7z":
                rarfile.SEVENZIP_TOOL = path_str
                # rarfile'ın 7z'yi de kullanabilmesi için önceliği koru
                rarfile.UNRAR_TOOL = "unrar"
            self._rar_tool_path = path_str
            self._rar_tool_kind = kind
            try:
                rarfile.tool_setup(force=True)
            except Exception:
                pass
            break

        return self.get_tool_status()

    def get_tool_status(self) -> dict[str, Any]:
        return {
            "rarfile_installed": rarfile is not None,
            "pillow_installed": Image is not None,
            "pymupdf_installed": fitz is not None,
            "epub_installed": epub is not None and BeautifulSoup is not None,
            "rar_tool_available": bool(self._rar_tool_path),
            "rar_tool_path": self._rar_tool_path or "",
            "rar_tool_kind": self._rar_tool_kind or "",
        }

    def scan_library(self, folder_path: str, refresh: bool = False) -> tuple[list[dict[str, Any]], dict[str, Any]]:
        cleaned = folder_path.strip()
        if not cleaned:
            with self._lock:
                self._comics = {}
            return [], {
                "folder": "",
                "total": 0,
                "cbr_count": 0,
                "cbz_count": 0,
                "pdf_count": 0,
                "epub_count": 0,
            }

        root = Path(cleaned)
        if not root.exists() or not root.is_dir():
            raise FileNotFoundError(f"Klasör bulunamadı: {cleaned}")

        if refresh:
            with self._lock:
                self._pages_cache.clear()
                self._index_cache.clear()

        discovered: list[ComicMeta] = []
        cbr_count = 0
        cbz_count = 0
        pdf_count = 0
        epub_count = 0

        for dirpath, dirnames, filenames in os.walk(root):
            # Gizli klasörleri atla
            dirnames[:] = sorted(
                [d for d in dirnames if not d.startswith(".") and d != "__MACOSX"],
                key=natural_sort_key,
            )
            for fname in sorted(filenames, key=natural_sort_key):
                ext = Path(fname).suffix.lower()
                if ext not in SUPPORTED_EXTENSIONS:
                    continue
                full_path = Path(dirpath) / fname
                try:
                    stat = full_path.stat()
                except OSError:
                    continue

                if ext == ".cbr":
                    cbr_count += 1
                elif ext == ".cbz":
                    cbz_count += 1
                elif ext == ".pdf":
                    pdf_count += 1
                elif ext == ".epub":
                    epub_count += 1

                rel_dir = os.path.relpath(dirpath, root)
                relative_folder = "" if rel_dir == "." else rel_dir.replace("\\", "/")
                comic_id = make_comic_id(full_path)

                cached = self._index_cache.get(comic_id)
                page_count: int | None = None
                if (
                    not refresh
                    and cached
                    and cached.get("mtime") == stat.st_mtime
                    and cached.get("size") == stat.st_size
                    and isinstance(cached.get("pages"), list)
                ):
                    page_count = len(cached["pages"])

                meta = ComicMeta(
                    id=comic_id,
                    title=full_path.stem,
                    filename=fname,
                    path=full_path,
                    relative_folder=relative_folder,
                    format=ext.lstrip(".").upper(),
                    size_bytes=stat.st_size,
                    mtime=stat.st_mtime,
                    page_count=page_count,
                )
                discovered.append(meta)

        discovered.sort(key=lambda c: natural_sort_key(f"{c.relative_folder}/{c.title}"))

        with self._lock:
            self._comics = {c.id: c for c in discovered}

        # Arşivlerin sayfa listelerini hafifçe indeksle (henüz önbellekte olmayanları)
        cache_dirty = False
        for meta in discovered:
            if meta.page_count is None:
                try:
                    pages = self._list_pages_for_meta(meta, persist_cache=False)
                    meta.page_count = len(pages)
                    cache_dirty = True
                except Exception as exc:
                    meta.error = str(exc)
                    meta.page_count = 0

        if cache_dirty:
            with self._lock:
                self._save_index_cache()

        items = [self._serialize_comic(c) for c in discovered]
        stats = {
            "folder": str(root.resolve()),
            "total": len(discovered),
            "cbr_count": cbr_count,
            "cbz_count": cbz_count,
            "pdf_count": pdf_count,
            "epub_count": epub_count,
        }
        return items, stats

    def _serialize_comic(self, meta: ComicMeta) -> dict[str, Any]:
        parsed = parse_comic_series(
            meta.title,
            meta.relative_folder,
            file_format=meta.format,
            category="Kitap" if str(meta.format or "").upper() == "EPUB" else "",
        )
        return {
            "id": meta.id,
            "title": meta.title,
            "filename": meta.filename,
            "folder": meta.relative_folder,
            "format": meta.format,
            "size_mb": round(meta.size_bytes / (1024 * 1024), 2),
            "mtime": meta.mtime,
            "page_count": meta.page_count or 0,
            "cover_url": f"/api/comics/{meta.id}/cover?v={int(meta.mtime)}",
            "error": meta.error,
            "series_id": parsed["series_id"],
            "series_key": parsed["series_key"],
            "series_title": parsed["series_title"],
            "issue_number": parsed["issue_number"],
            "issue_label": parsed["issue_label"],
            "leading_number": parsed["leading_number"],
        }

    def get_comic(self, comic_id: str) -> ComicMeta | None:
        with self._lock:
            return self._comics.get(comic_id)

    def _is_zip_archive(self, path: Path) -> bool:
        try:
            return zipfile.is_zipfile(path)
        except OSError:
            return False

    def _list_pages_for_meta(self, meta: ComicMeta, persist_cache: bool = True) -> list[str]:
        with self._lock:
            mem = self._pages_cache.get(meta.id)
            if mem and mem[0] == meta.mtime and mem[1] == meta.size_bytes:
                return mem[2]

            disk = self._index_cache.get(meta.id)
            if (
                disk
                and disk.get("mtime") == meta.mtime
                and disk.get("size") == meta.size_bytes
                and isinstance(disk.get("pages"), list)
            ):
                pages = list(disk["pages"])
                self._pages_cache[meta.id] = (meta.mtime, meta.size_bytes, pages)
                return pages

        pages = self._read_archive_page_names(meta.path)

        with self._lock:
            self._pages_cache[meta.id] = (meta.mtime, meta.size_bytes, pages)
            self._index_cache[meta.id] = {
                "mtime": meta.mtime,
                "size": meta.size_bytes,
                "pages": pages,
            }
            if persist_cache:
                self._save_index_cache()

        return pages

    def _open_epub(self, path: Path) -> Any:
        if epub is None or ebooklib is None:
            raise RuntimeError(
                "EPUB dosyalarını okumak için 'ebooklib' kurulu değil. 'py -m pip install ebooklib beautifulsoup4' ile kurabilirsiniz."
            )
        try:
            return epub.read_epub(str(path), options={"ignore_ncx": True})
        except TypeError:
            return epub.read_epub(str(path))

    def _get_epub_spine_items(self, book: Any) -> list[Any]:
        items: list[Any] = []
        seen_names: set[str] = set()
        for entry in getattr(book, "spine", []) or []:
            item_id = entry[0] if isinstance(entry, (tuple, list)) else entry
            item = book.get_item_with_id(item_id)
            if item is not None and item.get_type() == ebooklib.ITEM_DOCUMENT:
                name = item.get_name()
                if name not in seen_names:
                    seen_names.add(name)
                    items.append(item)

        if not items:
            for item in book.get_items_of_type(ebooklib.ITEM_DOCUMENT):
                name = item.get_name()
                if name not in seen_names:
                    seen_names.add(name)
                    items.append(item)
        return items

    def _read_archive_page_names(self, path: Path) -> list[str]:
        if not path.exists():
            raise FileNotFoundError(f"Dosya bulunamadı: {path.name}")

        ext = path.suffix.lower()

        if ext == ".pdf":
            if fitz is None:
                raise RuntimeError(
                    "PDF dosyalarını okumak için 'PyMuPDF' kurulu değil. 'py -m pip install PyMuPDF' ile kurabilirsiniz."
                )
            with fitz.open(str(path)) as doc:
                return [f"pdf_page_{i}" for i in range(doc.page_count)]

        if ext == ".epub":
            book = self._open_epub(path)
            spine_items = self._get_epub_spine_items(book)
            return [it.get_name() for it in spine_items]

        # Bazı .cbr dosyaları aslında yeniden adlandırılmış ZIP arşivi olabiliyor
        if self._is_zip_archive(path):
            with zipfile.ZipFile(path, "r") as zf:
                names = [n for n in zf.namelist() if is_valid_image_member(n)]
            return sorted(names, key=natural_sort_key)

        if rarfile is None:
            raise RuntimeError("CBR dosyalarını okumak için 'rarfile' kütüphanesi kurulu değil.")

        try:
            with rarfile.RarFile(str(path), "r") as rf:
                names = [
                    info.filename
                    for info in rf.infolist()
                    if not info.is_dir() and is_valid_image_member(info.filename)
                ]
            return sorted(names, key=natural_sort_key)
        except rarfile.NeedFirstVolume:
            raise RuntimeError("Çok parçalı RAR arşivi eksik.")
        except rarfile.RarCannotExec as exc:
            raise RuntimeError(
                "UnRAR / 7-Zip aracı bulunamadı. Ayarlardan UnRAR.exe veya 7z.exe yolunu belirtebilirsiniz."
            ) from exc
        except rarfile.BadRarFile as exc:
            raise RuntimeError(f"Bozuk veya desteklenmeyen RAR arşivi: {path.name}") from exc

    def _render_pdf_page(self, path: Path, page_index: int, max_dim: int = 2200) -> tuple[bytes, str]:
        if fitz is None:
            raise RuntimeError(
                "PDF dosyalarını okumak için 'PyMuPDF' kurulu değil. 'py -m pip install PyMuPDF' ile kurabilirsiniz."
            )
        with fitz.open(str(path)) as doc:
            if page_index < 0 or page_index >= doc.page_count:
                raise IndexError(f"Geçersiz sayfa numarası: {page_index + 1}")
            page = doc.load_page(page_index)
            rect = page.rect
            longest = max(rect.width, rect.height, 1.0)
            scale = min(2.2, max(1.0, max_dim / longest))
            pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False)
            return pix.tobytes("jpeg", jpg_quality=88), "image/jpeg"

    def get_pdf_page_text_layer(self, comic_id: str, page_index: int) -> dict[str, Any]:
        """PDF sayfasındaki metin blok ve satırlarını 0..1 normalize koordinatlarla döndürür."""
        meta = self.get_comic(comic_id)
        if meta is None:
            raise KeyError("PDF dosyası bulunamadı.")
        if meta.format != "PDF":
            return {"page_index": page_index, "blocks": []}
        if fitz is None:
            raise RuntimeError(
                "PDF dosyalarını okumak için 'PyMuPDF' kurulu değil. 'py -m pip install PyMuPDF' ile kurabilirsiniz."
            )

        cache_key = (meta.id, meta.mtime, page_index)
        with self._lock:
            cached = self._pdf_text_cache.get(cache_key)
            if cached is not None:
                return cached

        with fitz.open(str(meta.path)) as doc:
            if page_index < 0 or page_index >= doc.page_count:
                raise IndexError(f"Geçersiz sayfa numarası: {page_index + 1}")
            page = doc.load_page(page_index)
            rect = page.rect
            page_w = max(float(rect.width), 1.0)
            page_h = max(float(rect.height), 1.0)
            raw_words = page.get_text("words") or []

        # Kelimeleri (block_no, line_no) bazında okuma sırasına göre grupla
        raw_words.sort(key=lambda w: (w[5], w[6], w[7]))
        blocks_map: dict[int, dict[int, list[Any]]] = {}
        for item in raw_words:
            word_text = str(item[4]).strip()
            if not word_text:
                continue
            b_no = int(item[5])
            l_no = int(item[6])
            blocks_map.setdefault(b_no, {}).setdefault(l_no, []).append(item)

        blocks_out: list[dict[str, Any]] = []
        for b_no in sorted(blocks_map.keys()):
            lines_out: list[dict[str, Any]] = []
            for l_no in sorted(blocks_map[b_no].keys()):
                w_items = blocks_map[b_no][l_no]
                x0 = min(float(w[0]) for w in w_items)
                y0 = min(float(w[1]) for w in w_items)
                x1 = max(float(w[2]) for w in w_items)
                y1 = max(float(w[3]) for w in w_items)
                line_text = " ".join(str(w[4]).strip() for w in w_items if str(w[4]).strip())
                if not line_text:
                    continue

                nx = max(0.0, min(1.0, (x0 - float(rect.x0)) / page_w))
                ny = max(0.0, min(1.0, (y0 - float(rect.y0)) / page_h))
                nw = max(0.002, min(1.0 - nx, (x1 - x0) / page_w))
                nh = max(0.004, min(1.0 - ny, (y1 - y0) / page_h))

                lines_out.append(
                    {
                        "x": round(nx, 5),
                        "y": round(ny, 5),
                        "w": round(nw, 5),
                        "h": round(nh, 5),
                        "text": line_text,
                    }
                )
            if lines_out:
                blocks_out.append({"lines": lines_out})

        result = {
            "page_index": page_index,
            "width": round(page_w, 2),
            "height": round(page_h, 2),
            "blocks": blocks_out,
        }

        with self._lock:
            if len(self._pdf_text_cache) >= 200:
                self._pdf_text_cache.clear()
            self._pdf_text_cache[cache_key] = result

        return result

    def _build_default_epub_cover_svg(self, title: str, author: str = "") -> bytes:
        clean_title = title.strip() or "EPUB Kitap"
        words = clean_title.split()
        lines: list[str] = []
        current = ""
        for word in words:
            candidate = f"{current} {word}".strip()
            if len(candidate) <= 18 or not current:
                current = candidate
            else:
                lines.append(current)
                current = word
            if len(lines) >= 4:
                break
        if current and len(lines) < 4:
            lines.append(current)
        if not lines:
            lines = [clean_title[:18]]

        text_nodes = []
        start_y = 290 - (len(lines) - 1) * 22
        for idx, line in enumerate(lines):
            y = start_y + idx * 44
            text_nodes.append(
                f'<text x="240" y="{y}" text-anchor="middle" fill="#f4f4f5" '
                f'font-family="Segoe UI, Inter, sans-serif" font-size="30" font-weight="600">'
                f"{html_lib.escape(line)}</text>"
            )

        author_node = ""
        if author.strip():
            author_node = (
                f'<text x="240" y="{start_y + len(lines) * 44 + 24}" text-anchor="middle" '
                f'fill="#a1a1aa" font-family="Segoe UI, Inter, sans-serif" font-size="18">'
                f"{html_lib.escape(author.strip()[:34])}</text>"
            )

        svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="480" height="720" viewBox="0 0 480 720">
  <rect width="480" height="720" fill="#141417"/>
  <rect x="28" y="28" width="424" height="664" rx="8" fill="#1a1a1d" stroke="#2d2d33" stroke-width="2"/>
  <line x1="80" y1="150" x2="400" y2="150" stroke="#2d2d33" stroke-width="1"/>
  <line x1="80" y1="570" x2="400" y2="570" stroke="#2d2d33" stroke-width="1"/>
  <text x="240" y="120" text-anchor="middle" fill="#71717a" font-family="Segoe UI, Inter, sans-serif" font-size="14" letter-spacing="4">EPUB KİTAP</text>
  {''.join(text_nodes)}
  {author_node}
</svg>"""
        return svg.encode("utf-8")

    def _extract_epub_cover_bytes(self, meta: ComicMeta) -> tuple[bytes, str]:
        try:
            book = self._open_epub(meta.path)
        except Exception:
            return self._build_default_epub_cover_svg(meta.title), "image/svg+xml"

        # 1) ITEM_COVER
        for item in book.get_items_of_type(ebooklib.ITEM_COVER):
            content = item.get_content()
            if content:
                return content, item.media_type or guess_image_mime(item.get_name())

        # 2) OPF meta[name="cover"]
        try:
            cover_meta = book.get_metadata("OPF", "cover")
            for _, attrs in cover_meta or []:
                cover_id = attrs.get("content") if isinstance(attrs, dict) else None
                if cover_id:
                    item = book.get_item_with_id(cover_id)
                    if item is not None and item.get_content():
                        return item.get_content(), item.media_type or guess_image_mime(item.get_name())
        except Exception:
            pass

        # 3) Adında veya kimliğinde "cover" geçen görsel öğesi
        all_images = list(book.get_items_of_type(ebooklib.ITEM_IMAGE))
        for item in all_images:
            name_low = (item.get_name() or "").lower()
            id_low = str(getattr(item, "id", "") or "").lower()
            if "cover" in name_low or "cover" in id_low or "kapak" in name_low:
                content = item.get_content()
                if content:
                    return content, item.media_type or guess_image_mime(item.get_name())

        # 4) İlk bölümdeki ilk gömülü resim (sıklıkla kapak sayfası)
        if BeautifulSoup is not None:
            spine_items = self._get_epub_spine_items(book)
            if spine_items:
                first_doc = spine_items[0]
                try:
                    soup = BeautifulSoup(first_doc.get_content(), "html.parser")
                    img_tag = soup.find("img") or soup.find("image")
                    if img_tag:
                        src = (
                            img_tag.get("src")
                            or img_tag.get("xlink:href")
                            or img_tag.get("href")
                            or ""
                        )
                        if src:
                            base_dir = posixpath.dirname(first_doc.get_name())
                            resolved = posixpath.normpath(posixpath.join(base_dir, src)).lstrip("/")
                            for item in all_images:
                                item_norm = item.get_name().replace("\\", "/").lstrip("/")
                                if item_norm == resolved or item_norm.endswith("/" + resolved):
                                    content = item.get_content()
                                    if content:
                                        return content, item.media_type or guess_image_mime(item_norm)
                except Exception:
                    pass

        # 5) Kapak yoksa temiz varsayılan SVG kapak
        author = ""
        try:
            creators = book.get_metadata("DC", "creator")
            if creators:
                author = str(creators[0][0] or "")
        except Exception:
            pass
        return self._build_default_epub_cover_svg(meta.title, author), "image/svg+xml"

    def _extract_epub_toc_map(self, book: Any) -> dict[str, str]:
        toc_map: dict[str, str] = {}

        def walk(nodes: Any) -> None:
            if not nodes:
                return
            for node in nodes:
                if isinstance(node, (tuple, list)):
                    if len(node) >= 1:
                        head = node[0]
                        href = getattr(head, "href", None)
                        title = getattr(head, "title", None)
                        if href and title:
                            clean_href = href.split("#")[0].lstrip("/")
                            toc_map.setdefault(clean_href, str(title).strip())
                    if len(node) >= 2:
                        walk(node[1])
                else:
                    href = getattr(node, "href", None)
                    title = getattr(node, "title", None)
                    if href and title:
                        clean_href = href.split("#")[0].lstrip("/")
                        toc_map.setdefault(clean_href, str(title).strip())

        try:
            walk(getattr(book, "toc", None))
        except Exception:
            pass
        return toc_map

    def get_epub_chapters(self, comic_id: str) -> dict[str, Any]:
        meta = self.get_comic(comic_id)
        if meta is None:
            raise KeyError("Kitap bulunamadı.")
        if meta.format != "EPUB":
            raise ValueError("Bu dosya EPUB formatında değil.")

        book = self._open_epub(meta.path)
        spine_items = self._get_epub_spine_items(book)
        toc_map = self._extract_epub_toc_map(book)

        book_title = meta.title
        author = ""
        try:
            titles = book.get_metadata("DC", "title")
            if titles and titles[0][0]:
                book_title = str(titles[0][0]).strip() or meta.title
            creators = book.get_metadata("DC", "creator")
            if creators and creators[0][0]:
                author = str(creators[0][0]).strip()
        except Exception:
            pass

        chapters: list[dict[str, Any]] = []
        for idx, item in enumerate(spine_items):
            href = item.get_name().replace("\\", "/").lstrip("/")
            ch_title = toc_map.get(href) or toc_map.get(posixpath.basename(href)) or ""

            if not ch_title and BeautifulSoup is not None:
                try:
                    soup = BeautifulSoup(item.get_content(), "html.parser")
                    heading = soup.find(["h1", "h2", "h3"])
                    if heading:
                        candidate = " ".join(heading.get_text(" ", strip=True).split())
                        if candidate and len(candidate) <= 90:
                            ch_title = candidate
                except Exception:
                    pass

            if not ch_title:
                ch_title = f"Bölüm {idx + 1}"

            chapters.append(
                {
                    "index": idx,
                    "title": ch_title,
                    "href": href,
                }
            )

        return {
            "id": meta.id,
            "title": book_title,
            "filename": meta.filename,
            "author": author,
            "chapter_count": len(chapters),
            "chapters": chapters,
        }

    def get_epub_chapter_html(self, comic_id: str, chapter_index: int) -> dict[str, Any]:
        meta = self.get_comic(comic_id)
        if meta is None:
            raise KeyError("Kitap bulunamadı.")
        if meta.format != "EPUB":
            raise ValueError("Bu dosya EPUB formatında değil.")
        if BeautifulSoup is None:
            raise RuntimeError(
                "EPUB metnini işlemek için 'beautifulsoup4' kurulu değil. 'py -m pip install beautifulsoup4' ile kurabilirsiniz."
            )

        book = self._open_epub(meta.path)
        spine_items = self._get_epub_spine_items(book)
        if not spine_items:
            raise ValueError("Bu EPUB dosyasında okunabilir bölüm bulunamadı.")
        if chapter_index < 0 or chapter_index >= len(spine_items):
            raise IndexError(f"Geçersiz bölüm numarası: {chapter_index + 1}")

        item = spine_items[chapter_index]
        chapter_href = item.get_name().replace("\\", "/")
        chapter_dir = posixpath.dirname(chapter_href)

        toc_map = self._extract_epub_toc_map(book)
        ch_title = toc_map.get(chapter_href.lstrip("/")) or toc_map.get(posixpath.basename(chapter_href)) or ""

        soup = BeautifulSoup(item.get_content(), "html.parser")

        # Güvenlik ve temiz tema için betik/stil etiketlerini kaldır
        for bad in soup.find_all(["script", "style", "iframe", "object", "embed", "link", "meta"]):
            bad.decompose()

        if not ch_title:
            heading = soup.find(["h1", "h2", "h3"])
            if heading:
                candidate = " ".join(heading.get_text(" ", strip=True).split())
                if candidate and len(candidate) <= 90:
                    ch_title = candidate
        if not ch_title:
            ch_title = f"Bölüm {chapter_index + 1}"

        # Tema renkleriyle çakışabilecek inline renk/arka plan stillerini temizle
        for tag in soup.find_all(True):
            if tag.has_attr("style"):
                del tag["style"]
            if tag.has_attr("color"):
                del tag["color"]
            if tag.has_attr("bgcolor"):
                del tag["bgcolor"]
            # Tehlikeli inline olay işleyicilerini kaldır
            for attr in list(tag.attrs.keys()):
                if str(attr).lower().startswith("on"):
                    del tag[attr]

        # Gömülü resimleri yerel EPUB kaynak uç noktasına yönlendir
        for img_tag in soup.find_all("img"):
            src = (img_tag.get("src") or "").strip()
            if not src or src.startswith(("http://", "https://", "data:")):
                continue
            resolved = posixpath.normpath(posixpath.join(chapter_dir, src)).lstrip("/")
            encoded = urllib.parse.quote(resolved, safe="")
            img_tag["src"] = f"/api/comics/{comic_id}/epub/resource?href={encoded}"
            img_tag["loading"] = "lazy"

        # SVG içindeki <image> kapak/illüstrasyonlarını da <img> olarak yönlendir
        for svg_img in soup.find_all("image"):
            src = (svg_img.get("xlink:href") or svg_img.get("href") or "").strip()
            if not src or src.startswith(("http://", "https://", "data:")):
                continue
            resolved = posixpath.normpath(posixpath.join(chapter_dir, src)).lstrip("/")
            encoded = urllib.parse.quote(resolved, safe="")
            new_img = soup.new_tag(
                "img",
                src=f"/api/comics/{comic_id}/epub/resource?href={encoded}",
                loading="lazy",
            )
            parent_svg = svg_img.find_parent("svg")
            if parent_svg:
                parent_svg.replace_with(new_img)
            else:
                svg_img.replace_with(new_img)

        body = soup.body
        inner_html = body.decode_contents() if body is not None else str(soup)

        return {
            "index": chapter_index,
            "total": len(spine_items),
            "title": ch_title,
            "html": inner_html,
        }

    def get_epub_resource(self, comic_id: str, href: str) -> tuple[bytes, str]:
        meta = self.get_comic(comic_id)
        if meta is None:
            raise KeyError("Kitap bulunamadı.")
        if meta.format != "EPUB":
            raise ValueError("Bu dosya EPUB formatında değil.")

        cleaned = posixpath.normpath(href.replace("\\", "/")).lstrip("/")
        if not cleaned or cleaned.startswith(".."):
            raise ValueError("Geçersiz kaynak yolu.")

        book = self._open_epub(meta.path)
        cleaned_low = cleaned.lower()
        target_item = None

        for item in book.get_items():
            name = (item.get_name() or "").replace("\\", "/").lstrip("/")
            if name == cleaned or name.lower() == cleaned_low:
                target_item = item
                break

        if target_item is None:
            base_low = posixpath.basename(cleaned_low)
            for item in book.get_items():
                name = (item.get_name() or "").replace("\\", "/").lstrip("/").lower()
                if name.endswith("/" + cleaned_low) or posixpath.basename(name) == base_low:
                    target_item = item
                    break

        if target_item is None:
            raise FileNotFoundError(f"EPUB kaynağı bulunamadı: {cleaned}")

        content = target_item.get_content()
        media_type = target_item.media_type or guess_image_mime(target_item.get_name())
        return content, media_type

    def _extract_member_bytes(self, path: Path, member_name: str) -> bytes:
        if self._is_zip_archive(path):
            with zipfile.ZipFile(path, "r") as zf:
                return zf.read(member_name)

        if rarfile is None:
            raise RuntimeError("CBR dosyalarını okumak için 'rarfile' kütüphanesi kurulu değil.")

        try:
            with rarfile.RarFile(str(path), "r") as rf:
                return rf.read(member_name)
        except rarfile.RarCannotExec as exc:
            raise RuntimeError(
                "UnRAR / 7-Zip aracı çalıştırılamadı. WinRAR veya 7-Zip kurulu olduğundan emin olun."
            ) from exc

    def get_comic_details(self, comic_id: str) -> dict[str, Any]:
        meta = self.get_comic(comic_id)
        if meta is None:
            raise KeyError("Çizgi roman bulunamadı.")
        pages = self._list_pages_for_meta(meta)
        meta.page_count = len(pages)
        data = self._serialize_comic(meta)
        data["page_count"] = len(pages)
        return data

    def get_page_image(self, comic_id: str, page_index: int) -> tuple[bytes, str]:
        meta = self.get_comic(comic_id)
        if meta is None:
            raise KeyError("Çizgi roman bulunamadı.")

        if meta.format == "PDF":
            return self._render_pdf_page(meta.path, page_index)

        if meta.format == "EPUB":
            return self._extract_epub_cover_bytes(meta)

        pages = self._list_pages_for_meta(meta)
        if not pages:
            raise ValueError("Bu arşivde geçerli bir görsel sayfası bulunamadı.")
        if page_index < 0 or page_index >= len(pages):
            raise IndexError(f"Geçersiz sayfa numarası: {page_index + 1}")

        member_name = pages[page_index]
        raw_bytes = self._extract_member_bytes(meta.path, member_name)
        mime_type = guess_image_mime(member_name)
        return raw_bytes, mime_type

    def get_cover_image(self, comic_id: str) -> tuple[bytes, str]:
        meta = self.get_comic(comic_id)
        if meta is None:
            raise KeyError("Çizgi roman bulunamadı.")

        ensure_data_dirs()
        cache_file = COVERS_DIR / f"{meta.id}_{int(meta.mtime)}.webp"
        if cache_file.exists():
            return cache_file.read_bytes(), "image/webp"

        if meta.format == "PDF":
            raw_bytes, mime_type = self._render_pdf_page(meta.path, 0, max_dim=960)
        elif meta.format == "EPUB":
            raw_bytes, mime_type = self._extract_epub_cover_bytes(meta)
            if mime_type == "image/svg+xml":
                return raw_bytes, mime_type
        else:
            raw_bytes, mime_type = self.get_page_image(comic_id, 0)

        if Image is not None:
            try:
                with Image.open(io.BytesIO(raw_bytes)) as img:
                    if ImageOps is not None:
                        img = ImageOps.exif_transpose(img)
                    if img.mode not in ("RGB", "RGBA"):
                        img = img.convert("RGB")
                    img.thumbnail((480, 720), Image.Resampling.LANCZOS)
                    out = io.BytesIO()
                    img.save(out, format="WEBP", quality=82, method=4)
                    thumb_bytes = out.getvalue()
                    try:
                        cache_file.write_bytes(thumb_bytes)
                    except OSError:
                        pass
                    return thumb_bytes, "image/webp"
            except Exception:
                pass

        return raw_bytes, mime_type


def browse_filesystem(path_str: str = "") -> dict[str, Any]:
    """Klasör seçici penceresi için sürücüleri veya alt klasörleri listeler."""
    cleaned = path_str.strip()

    # Boşsa Windows'ta sürücüleri, POSIX'te kök/ev dizinini listele
    if not cleaned:
        if os.name == "nt":
            drives = []
            for letter in string.ascii_uppercase:
                drive_path = f"{letter}:\\"
                if os.path.exists(drive_path):
                    drives.append(
                        {
                            "name": f"{letter}: Sürücüsü",
                            "path": drive_path,
                            "comic_count": 0,
                        }
                    )
            return {
                "current_path": "",
                "parent_path": None,
                "directories": drives,
                "comic_count": 0,
            }
        cleaned = str(Path.home())

    target = Path(cleaned)
    if not target.exists() or not target.is_dir():
        raise FileNotFoundError(f"Klasör bulunamadı: {cleaned}")

    resolved = target.resolve()
    parent_path: str | None
    if os.name == "nt" and resolved.parent == resolved:
        parent_path = ""  # Sürücü listesine geri dön
    elif resolved.parent == resolved:
        parent_path = None
    else:
        parent_path = str(resolved.parent)

    directories: list[dict[str, Any]] = []
    comic_count = 0

    try:
        entries = list(os.scandir(resolved))
    except PermissionError as exc:
        raise PermissionError(f"Bu klasöre erişim izni yok: {resolved}") from exc

    for entry in entries:
        try:
            if entry.is_dir(follow_symlinks=False):
                if entry.name.startswith(".") or entry.name.startswith("$"):
                    continue
                directories.append(
                    {
                        "name": entry.name,
                        "path": str(Path(entry.path)),
                    }
                )
            elif entry.is_file():
                if Path(entry.name).suffix.lower() in SUPPORTED_EXTENSIONS:
                    comic_count += 1
        except OSError:
            continue

    directories.sort(key=lambda d: natural_sort_key(d["name"]))

    return {
        "current_path": str(resolved),
        "parent_path": parent_path,
        "directories": directories,
        "comic_count": comic_count,
    }
