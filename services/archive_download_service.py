from __future__ import annotations

import base64
import json
import random
import re
import struct
import threading
import time
import urllib.parse
from pathlib import Path
from typing import Any, Callable

from services.archive_service import (
    SUPPORTED_EXTENSIONS,
    ArchiveService,
    _extract_series_from_folder,
    make_series_id,
    natural_sort_key,
    normalize_series_key,
    parse_comic_series,
)
from services.config_service import (
    REMOTE_CATALOG_FILE,
    VALID_CATEGORIES,
    ConfigService,
)

try:
    import requests  # type: ignore
except ImportError:
    requests = None

try:
    from Crypto.Cipher import AES  # type: ignore
    from Crypto.Util import Counter  # type: ignore
except ImportError:
    AES = None
    Counter = None


MISSING_DEPS_MESSAGE = (
    "İndirme için gerekli Python paketleri eksik. "
    "Lütfen 'py -m pip install requests pycryptodome' komutunu çalıştırın."
)
TEMPLATE_URL_MESSAGE = (
    "Bu kayıt yalnızca örnek bir şablondur. Gerçek indirme için "
    "data/remote_catalog.json dosyasını düzenleyin veya Ayarlar'dan kendi "
    "Uzak Arşiv Linkinizi ekleyin."
)
MEGA_QUOTA_MESSAGE = (
    "MEGA indirme kotası veya sunucu yoğunluğu aşıldı. "
    "Lütfen bir süre sonra tekrar deneyin."
)
MEGA_NOT_FOUND_MESSAGE = "Bu MEGA dosyası bulunamadı veya erişime kapalı."
MEGA_CONNECT_MESSAGE = (
    "MEGA sunucusuna bağlanılamadı. Lütfen bağlantıyı kontrol edip tekrar deneyin."
)

INVALID_FILENAME_CHARS = re.compile(r'[<>:"/\\|?*\x00-\x1f]')
CATALOG_CACHE_TTL_SECONDS = 60.0
CHUNK_SIZE = 131072
MAX_CONCURRENT_DOWNLOADS = 2

MARVEL_KEYWORDS = (
    "spider-man",
    "spiderman",
    "fantastic four",
    "x-men",
    "avengers",
    "hulk",
    "iron man",
    "thor",
    "marvel",
    "secret wars",
    "dark reign",
    "ultron",
    "deadpool",
    "daredevil",
    "wolverine",
    "venom",
    "moon knight",
    "doctor strange",
    "captain america",
    "civil war",
    "infinity",
    "punisher",
    "guardians of the galaxy",
    "black panther",
    "scarlet witch",
)

DC_KEYWORDS = (
    "batman",
    "superman",
    "justice league",
    "flash",
    "green lantern",
    "wonder woman",
    "nightwing",
    "joker",
    "harley quinn",
    "aquaman",
    "watchmen",
    "sandman",
    "swamp thing",
    "teen titans",
    "crisis",
    "detective comics",
    "action comics",
    "hellblazer",
    "constantine",
)

MANGA_KEYWORDS = (
    "berserk",
    "one piece",
    "naruto",
    "bleach",
    "attack on titan",
    "shingeki",
    "jujutsu",
    "chainsaw man",
    "dragon ball",
    "vagabond",
    "vinland",
    "monster",
    "death note",
    "fullmetal",
    "hunter x hunter",
    "demon slayer",
    "kimetsu",
    "my hero academia",
    "tokyo ghoul",
    "jojo",
    "akira",
    "slam dunk",
    "kingdom",
    "punpun",
    "20th century boys",
    "gantz",
    "claymore",
    "dorohedoro",
    "frieren",
    "solo leveling",
    "manga",
    "tankobon",
)

BOOK_KEYWORDS = (
    "edebi",
    "edebiyat",
    "klasik",
    "oyku",
    "deneme",
    "felsefe",
    "tarih",
    "biyografi",
    "novel",
    "ebook",
    "kitap",
)

CATEGORY_RULES_VERSION = 4


def _fold_tr(text: str) -> str:
    lowered = (
        str(text or "")
        .replace("İ", "i")
        .replace("I", "i")
        .replace("ı", "i")
        .lower()
    )
    return lowered.translate(str.maketrans("çğöşü", "cgosu"))


class _DownloadCancelled(Exception):
    """Kullanıcı tarafından durdurulan/iptal edilen indirme sinyali."""


class _DriveFolderUnsupportedError(ValueError):
    """Google Drive klasör linki girildiğinde anlaşılır uyarı döndürür."""

    code = "DRIVE_FOLDER_UNSUPPORTED"


DRIVE_FOLDER_UNSUPPORTED_MESSAGE = (
    "Bu bir Google Drive klasör linki. Google Drive klasörleri doğrudan desteklenmiyor; "
    "tekil Google Drive dosya paylaşım linki, JSON katalog URL'si veya MEGA klasör linki kullanın."
)


def _is_google_drive_folder_url(url: str) -> bool:
    u = str(url or "").strip()
    return bool(
        re.search(
            r"drive\.google\.com/(?:drive/(?:u/\d+/)?folders/|folderview\b)",
            u,
            flags=re.IGNORECASE,
        )
    )


def _convert_google_drive_file_url(url: str) -> tuple[str, str | None]:
    """Google Drive dosya paylaşım linkini doğrudan indirme URL'sine çevirir."""
    raw = str(url or "").strip()
    if _is_google_drive_folder_url(raw):
        raise _DriveFolderUnsupportedError(DRIVE_FOLDER_UNSUPPORTED_MESSAGE)

    # https://drive.google.com/file/d/<FILE_ID>/view?...
    m_file = re.search(
        r"drive\.google\.com/file/d/([a-zA-Z0-9_-]+)",
        raw,
        flags=re.IGNORECASE,
    )
    if m_file:
        fid = m_file.group(1)
        return f"https://drive.google.com/uc?export=download&id={fid}", fid

    # https://drive.google.com/open?id=<FILE_ID>
    m_open = re.search(
        r"drive\.google\.com/open\?[^#]*\bid=([a-zA-Z0-9_-]+)",
        raw,
        flags=re.IGNORECASE,
    )
    if m_open:
        fid = m_open.group(1)
        return f"https://drive.google.com/uc?export=download&id={fid}", fid

    # Zaten uc?export=download&id=... formatındaysa
    m_uc = re.search(
        r"drive\.google\.com/uc\?[^#]*\bid=([a-zA-Z0-9_-]+)",
        raw,
        flags=re.IGNORECASE,
    )
    if m_uc:
        return raw, m_uc.group(1)

    return raw, None


def _ensure_download_deps() -> None:
    if requests is None or AES is None or Counter is None:
        raise RuntimeError(MISSING_DEPS_MESSAGE)


def _format_size(num_bytes: int | float | None) -> str:
    if not num_bytes or num_bytes <= 0:
        return ""
    size = float(num_bytes)
    for unit in ("B", "KB", "MB", "GB"):
        if size < 1024 or unit == "GB":
            if unit in ("B", "KB"):
                return f"{int(round(size))} {unit}"
            return f"{size:.1f} {unit}"
        size /= 1024.0
    return f"{size:.1f} GB"


def _sanitize_filename(
    name: str, fallback_stem: str = "arsiv_dosya", default_ext: str = ".cbz"
) -> str:
    cleaned = INVALID_FILENAME_CHARS.sub(" ", str(name or "")).strip()
    cleaned = re.sub(r"\s+", " ", cleaned).strip(" .")
    if not cleaned:
        cleaned = INVALID_FILENAME_CHARS.sub(" ", fallback_stem).strip() or "arsiv_dosya"
    p = Path(cleaned)
    ext = p.suffix.lower()
    if ext not in SUPPORTED_EXTENSIONS:
        norm_ext = default_ext.lower()
        if not norm_ext.startswith("."):
            norm_ext = f".{norm_ext}"
        if norm_ext not in SUPPORTED_EXTENSIONS:
            norm_ext = ".cbz"
        cleaned = f"{cleaned}{norm_ext}"
    return cleaned


def _sanitize_folder_name(name: str) -> str:
    cleaned = INVALID_FILENAME_CHARS.sub(" ", str(name or "")).strip()
    cleaned = re.sub(r"\s+", " ", cleaned).strip(" .")
    if not cleaned or cleaned in (".", ".."):
        return ""
    return cleaned[:100].strip(" .")


def _normalize_format(raw_fmt: str, filename: str = "", url: str = "") -> str:
    cleaned = str(raw_fmt or "").strip().upper().lstrip(".")
    if cleaned in ("CBR", "CBZ", "PDF", "EPUB"):
        return cleaned
    for candidate in (filename, urllib.parse.urlparse(url).path):
        ext = Path(candidate).suffix.lower().lstrip(".").upper()
        if ext in ("CBR", "CBZ", "PDF", "EPUB"):
            return ext
    return "CBZ"


def _detect_category(
    title: str,
    filename: str = "",
    fmt: str = "",
    remote_folder: str = "",
    explicit_category: str = "",
) -> str:
    fmt_upper = str(fmt or "").strip().upper().lstrip(".")
    if not fmt_upper and filename:
        fmt_upper = Path(filename).suffix.lower().lstrip(".").upper()

    # 0) Katalog JSON içinde açık geçerli bir kategori belirtilmişse koru
    exp = str(explicit_category or "").strip()
    if exp:
        for valid in VALID_CATEGORIES:
            if exp.lower() == valid.lower():
                return valid
        if _fold_tr(exp) in ("bagimsiz", "indie"):
            return "Bağımsız"

    # 1) Klasör Yolu Önceliği (En Yüksek Öncelik — tüm segmentler taranır)
    folder_folded = _fold_tr(remote_folder).replace("\\", "/")
    segments = [s.strip() for s in folder_folded.split("/") if s.strip()]
    wrapped_path = f"/{'/'.join(segments)}/" if segments else ""

    if wrapped_path:
        if "/manga/" in wrapped_path or any(
            seg == "manga" or re.search(r"\bmanga\b", seg) for seg in segments
        ):
            return "Manga"
        if "/dc/" in wrapped_path or any(
            seg == "dc" or "dc comics" in seg or re.search(r"\bdc\b", seg)
            for seg in segments
        ):
            return "DC"
        if "/marvel/" in wrapped_path or any("marvel" in seg for seg in segments):
            return "Marvel"
        if any(
            token in wrapped_path
            for token in (
                "diger studyolar",
                "bagimsiz",
                "indie",
                "image",
                "dark horse",
                "vertigo",
            )
        ):
            if fmt_upper in ("EPUB", "PDF"):
                return "Kitap"
            return "Bağımsız"

    # 2) Uzantı ve Dosya/Seri Adı Kontrolü (Klasör Yolu Eşleşmezse)
    if fmt_upper == "EPUB":
        return "Kitap"

    name_folded = _fold_tr(f"{title} {filename}")
    if any(_fold_tr(k) in name_folded for k in MARVEL_KEYWORDS):
        return "Marvel"
    if any(_fold_tr(k) in name_folded for k in DC_KEYWORDS) or re.search(
        r"\bdc\b", name_folded
    ):
        return "DC"
    if any(_fold_tr(k) in name_folded for k in MANGA_KEYWORDS) or re.search(
        r"\bcilt\s*\d+", name_folded
    ):
        return "Manga"

    # .cbr ve .cbz dosyaları asla "roman" kelimesi yüzünden Kitap kategorisine düşmesin
    if fmt_upper in ("CBR", "CBZ"):
        return "Bağımsız"

    if fmt_upper == "PDF":
        folder_without_comic_word = wrapped_path.replace("cizgi roman", " ")
        if any(
            k in folder_without_comic_word
            for k in ("kitap", "book", "ebook", "edebiyat", "novel")
        ):
            return "Kitap"
        if any(k in name_folded for k in BOOK_KEYWORDS):
            return "Kitap"
        return "Bağımsız"

    return "Bağımsız"


def _is_template_url(url: str) -> bool:
    u = str(url or "").strip().lower()
    if not u:
        return True
    return "example.com/" in u or "ornek_dosya_id" in u or "ornek_anahtar" in u


_GENERIC_COMIC_CONTAINER_FOLDERS = {
    "cizgi roman",
    "cizgi romanlar",
    "marvel",
    "marvel comics",
    "dc",
    "dc comics",
    "krizler",
    "eventler",
    "events",
    "one shot",
    "oneshot",
    "tek sayilar",
    "seriler",
    "ciltler",
    "bolumler",
    "pdf",
    "cbr",
    "cbz",
    "turkce",
    "tr",
}

_LEADING_ORDER_RE = re.compile(r"^\s*#?(\d+(?:\.\d+)?)(?:[\s._-]+)(.+)$")


def _format_issue_label_simple(num: float | None) -> str | None:
    if num is None:
        return None
    if num.is_integer():
        return f"#{int(num)}"
    return f"#{num:g}"


def _enrich_series_metadata(item: dict[str, Any]) -> dict[str, Any]:
    remote_folder = str(item.get("remote_folder") or "")
    raw_title = str(item.get("title") or "").strip()
    file_format = str(item.get("format") or "")
    category = str(item.get("category") or "")

    # Manga, Kitap ve Bağımsız kategorilerindeki mevcut davranışa dokunma
    if category not in ("Marvel", "DC"):
        parsed = parse_comic_series(
            raw_title,
            remote_folder,
            file_format=file_format,
            category=category,
        )
        item["series_id"] = parsed["series_id"]
        item["series_key"] = parsed["series_key"]
        item["series_title"] = parsed["series_title"]
        item["issue_number"] = parsed["issue_number"]
        item["issue_label"] = parsed["issue_label"]
        item["leading_number"] = parsed["leading_number"]
        return item

    # Marvel & DC: baştaki okuma sırası numarasını temizle (orijinal title korunur)
    leading_order_num: float | None = None
    stripped_title = raw_title
    order_match = _LEADING_ORDER_RE.match(raw_title)
    if order_match:
        try:
            leading_order_num = float(order_match.group(1))
        except ValueError:
            leading_order_num = None
        candidate_rest = order_match.group(2).strip(" -–—.:")
        if candidate_rest:
            stripped_title = candidate_rest

    parsed = parse_comic_series(
        stripped_title,
        remote_folder,
        file_format=file_format,
        category=category,
    )

    # Marvel & DC'de hikâye arkı / üst klasör önceliği (tie-in alt başlıkları dahil)
    arc_folder_title = _extract_series_from_folder(remote_folder)
    if arc_folder_title and _fold_tr(arc_folder_title) not in _GENERIC_COMIC_CONTAINER_FOLDERS:
        series_title = arc_folder_title
    else:
        series_title = parsed["series_title"]

    issue_number = leading_order_num if leading_order_num is not None else parsed["issue_number"]
    leading_number = (
        leading_order_num if leading_order_num is not None else parsed["leading_number"]
    )
    series_key = normalize_series_key(series_title) or parsed["series_key"]

    item["series_id"] = make_series_id(series_key)
    item["series_key"] = series_key
    item["series_title"] = series_title
    item["issue_number"] = issue_number
    item["issue_label"] = _format_issue_label_simple(issue_number)
    item["leading_number"] = leading_number
    return item


def _issue_sort_key(item: dict[str, Any]) -> tuple[Any, ...]:
    issue_num = item.get("issue_number")
    lead_num = item.get("leading_number")
    has_num = 0 if (issue_num is not None or lead_num is not None) else 1
    primary = issue_num if issue_num is not None else (lead_num if lead_num is not None else 0.0)
    secondary = lead_num if lead_num is not None else primary
    return (has_num, primary, secondary, natural_sort_key(str(item.get("filename") or item.get("title") or "")))


# --- MEGA Yardımcıları (Saf Python) ---


def _mega_b64_decode(data: str) -> bytes:
    cleaned = str(data or "").strip().replace(",", "")
    cleaned = cleaned.replace("-", "+").replace("_", "/")
    pad = (-len(cleaned)) % 4
    if pad:
        cleaned += "=" * pad
    return base64.b64decode(cleaned)


def _mega_b64_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode("ascii").rstrip("=")


def _is_mega_url(url: str) -> bool:
    u = str(url or "").strip().lower()
    if u.startswith("mega-node://"):
        return True
    return "mega.nz/" in u or "mega.co.nz/" in u


def _parse_mega_url(url: str) -> dict[str, str]:
    raw = str(url or "").strip()

    if raw.lower().startswith("mega-node://"):
        without_scheme = raw[len("mega-node://") :]
        path_part, _, key_b64 = without_scheme.partition("#")
        parts = [p for p in path_part.split("/") if p]
        if len(parts) == 2 and key_b64:
            return {
                "kind": "folder_file",
                "folder_id": parts[0],
                "node_id": parts[1],
                "key_b64": key_b64,
            }
        raise ValueError("Geçersiz MEGA dosya referansı.")

    m = re.search(
        r"mega\.(?:co\.)?nz/folder/([^#/?]+)#([^/?]+)/file/([^#/?]+)",
        raw,
        flags=re.IGNORECASE,
    )
    if m:
        return {
            "kind": "folder_file_ref",
            "folder_id": m.group(1),
            "key_b64": m.group(2),
            "node_id": m.group(3),
        }

    m = re.search(
        r"mega\.(?:co\.)?nz/folder/([^#/?]+)#([^/?]+)",
        raw,
        flags=re.IGNORECASE,
    )
    if m:
        return {
            "kind": "folder",
            "folder_id": m.group(1),
            "key_b64": m.group(2),
        }

    m = re.search(
        r"mega\.(?:co\.)?nz/#F!([^!]+)!([^!?&#/]+)",
        raw,
        flags=re.IGNORECASE,
    )
    if m:
        return {
            "kind": "folder",
            "folder_id": m.group(1),
            "key_b64": m.group(2),
        }

    m = re.search(
        r"mega\.(?:co\.)?nz/file/([^#/?]+)#([^/?]+)",
        raw,
        flags=re.IGNORECASE,
    )
    if m:
        return {
            "kind": "file",
            "file_id": m.group(1),
            "key_b64": m.group(2),
        }

    m = re.search(
        r"mega\.(?:co\.)?nz/#!([^!]+)!([^!?&#/]+)",
        raw,
        flags=re.IGNORECASE,
    )
    if m:
        return {
            "kind": "file",
            "file_id": m.group(1),
            "key_b64": m.group(2),
        }

    raise ValueError("MEGA bağlantısı tanınmadı. Lütfen geçerli bir dosya veya klasör linki girin.")


def _mega_key_to_aes_and_nonce(raw_key: bytes) -> tuple[bytes, bytes]:
    if len(raw_key) < 32:
        raise ValueError("MEGA şifre çözme anahtarı eksik veya geçersiz.")
    k = struct.unpack(">8I", raw_key[:32])
    aes_key = struct.pack(">4I", k[0] ^ k[4], k[1] ^ k[5], k[2] ^ k[6], k[3] ^ k[7])
    nonce = struct.pack(">2I", k[4], k[5])
    return aes_key, nonce


def _mega_folder_key_to_aes(raw_key: bytes) -> bytes:
    if len(raw_key) < 16:
        raise ValueError("MEGA klasör anahtarı geçersiz.")
    return raw_key[:16]


def _mega_decrypt_attr(at_b64: str, aes_key: bytes) -> dict[str, Any]:
    if not at_b64:
        return {}
    encrypted = _mega_b64_decode(at_b64)
    if len(encrypted) % 16 != 0:
        encrypted = encrypted + (b"\x00" * (16 - (len(encrypted) % 16)))
    cipher = AES.new(aes_key, AES.MODE_CBC, iv=b"\x00" * 16)
    decrypted = cipher.decrypt(encrypted).rstrip(b"\x00")
    if decrypted.startswith(b"MEGA"):
        try:
            payload = json.loads(decrypted[4:].decode("utf-8", errors="replace"))
            if isinstance(payload, dict):
                return payload
        except json.JSONDecodeError:
            pass
    return {}


def _mega_error_message(code: int) -> str:
    if code in (-18, -4):
        return MEGA_QUOTA_MESSAGE
    if code in (-9, -16, -11, -17):
        return MEGA_NOT_FOUND_MESSAGE
    return MEGA_CONNECT_MESSAGE


def _mega_api_request(payload: list[dict[str, Any]], folder_id: str | None = None) -> Any:
    _ensure_download_deps()
    params: dict[str, Any] = {"id": random.randint(100000, 9999999)}
    if folder_id:
        params["n"] = folder_id
    try:
        resp = requests.post(
            "https://g.api.mega.co.nz/cs",
            params=params,
            json=payload,
            timeout=25,
        )
    except requests.RequestException as exc:
        raise RuntimeError(MEGA_CONNECT_MESSAGE) from exc

    if resp.status_code == 509:
        raise RuntimeError(MEGA_QUOTA_MESSAGE)
    if resp.status_code >= 400:
        raise RuntimeError(MEGA_CONNECT_MESSAGE)

    try:
        data = resp.json()
    except ValueError as exc:
        raise RuntimeError(MEGA_CONNECT_MESSAGE) from exc

    if isinstance(data, int) and data < 0:
        raise RuntimeError(_mega_error_message(data))
    if isinstance(data, list) and data and isinstance(data[0], int) and data[0] < 0:
        raise RuntimeError(_mega_error_message(data[0]))
    if not isinstance(data, list) or not data:
        raise RuntimeError(MEGA_CONNECT_MESSAGE)
    return data[0]


def _decrypt_folder_node_key(raw_k_field: str, folder_key: bytes) -> bytes | None:
    if not raw_k_field or ":" not in raw_k_field:
        return None
    enc_part = raw_k_field.split(":", 1)[1].split("/", 1)[0]
    try:
        enc_bytes = _mega_b64_decode(enc_part)
    except Exception:
        return None
    if len(enc_bytes) not in (16, 32):
        return None
    cipher = AES.new(folder_key[:16], AES.MODE_ECB)
    return cipher.decrypt(enc_bytes)


def _list_mega_folder_catalog(folder_id: str, folder_key_b64: str) -> list[dict[str, Any]]:
    _ensure_download_deps()
    folder_key = _mega_folder_key_to_aes(_mega_b64_decode(folder_key_b64))

    tree = _mega_api_request([{"a": "f", "c": 1, "r": 1}], folder_id=folder_id)
    nodes = tree.get("f") if isinstance(tree, dict) else None
    if not isinstance(nodes, list):
        raise RuntimeError(MEGA_NOT_FOUND_MESSAGE)

    # 1) Klasör düğümlerinden (t == 1) handle -> (name, parent_handle) haritası oluştur
    folder_nodes: dict[str, tuple[str, str]] = {}
    for node in nodes:
        if not isinstance(node, dict) or node.get("t") != 1:
            continue
        handle = str(node.get("h") or "").strip()
        parent = str(node.get("p") or "").strip()
        if not handle:
            continue
        node_key = _decrypt_folder_node_key(str(node.get("k") or ""), folder_key)
        if not node_key or len(node_key) < 16:
            continue
        try:
            attr = _mega_decrypt_attr(str(node.get("a") or ""), node_key[:16])
            name = str(attr.get("n") or "").strip()
        except Exception:
            name = ""
        if name:
            folder_nodes[handle] = (name, parent)

    def build_remote_folder_path(parent_handle: str) -> str:
        parts: list[str] = []
        visited: set[str] = set()
        cur = parent_handle
        while cur and cur in folder_nodes and cur not in visited:
            visited.add(cur)
            name, next_parent = folder_nodes[cur]
            if name:
                parts.append(name)
            cur = next_parent
        parts.reverse()
        return "/".join(parts)

    # 2) Dosya düğümlerini (t == 0) çıkar ve klasör yoluna göre kategorize et
    items: list[dict[str, Any]] = []
    for node in nodes:
        if not isinstance(node, dict) or node.get("t") != 0:
            continue
        node_handle = str(node.get("h") or "").strip()
        if not node_handle:
            continue
        file_key = _decrypt_folder_node_key(str(node.get("k") or ""), folder_key)
        if not file_key or len(file_key) < 32:
            continue
        try:
            aes_key, _ = _mega_key_to_aes_and_nonce(file_key)
            attr = _mega_decrypt_attr(str(node.get("a") or ""), aes_key)
        except Exception:
            continue

        filename = str(attr.get("n") or "").strip()
        if not filename:
            continue
        ext = Path(filename).suffix.lower()
        if ext not in SUPPORTED_EXTENSIONS:
            continue

        fmt = ext.lstrip(".").upper()
        size_bytes = int(node.get("s") or 0)
        remote_folder = build_remote_folder_path(str(node.get("p") or "").strip())
        title = Path(filename).stem
        safe_name = _sanitize_filename(filename, default_ext=ext)
        category = _detect_category(title, safe_name, fmt, remote_folder)

        item: dict[str, Any] = {
            "id": f"mega-{folder_id[:8]}-{node_handle}",
            "title": title,
            "category": category,
            "format": fmt,
            "size": _format_size(size_bytes),
            "size_bytes": size_bytes,
            "filename": safe_name,
            "remote_folder": remote_folder,
            "download_url": f"mega-node://{folder_id}/{node_handle}#{_mega_b64_encode(file_key[:32])}",
            "is_template": False,
        }
        items.append(_enrich_series_metadata(item))

    items.sort(key=lambda x: (natural_sort_key(x["series_title"]), _issue_sort_key(x)))
    return items


def _inspect_mega_single_file(file_id: str, key_b64: str) -> dict[str, Any]:
    _ensure_download_deps()
    raw_key = _mega_b64_decode(key_b64)
    aes_key, _ = _mega_key_to_aes_and_nonce(raw_key)
    info = _mega_api_request([{"a": "g", "p": file_id}])
    if not isinstance(info, dict):
        raise RuntimeError(MEGA_NOT_FOUND_MESSAGE)
    attr = _mega_decrypt_attr(str(info.get("at") or ""), aes_key)
    filename = str(attr.get("n") or f"{file_id}.cbz").strip()
    fmt = _normalize_format("", filename=filename)
    safe_name = _sanitize_filename(filename, fallback_stem=file_id, default_ext=f".{fmt.lower()}")
    title = Path(safe_name).stem
    size_bytes = int(info.get("s") or 0)
    item: dict[str, Any] = {
        "id": f"mega-file-{file_id}",
        "title": title,
        "category": _detect_category(title, safe_name, fmt, ""),
        "format": fmt,
        "size": _format_size(size_bytes),
        "size_bytes": size_bytes,
        "filename": safe_name,
        "remote_folder": "",
        "download_url": f"https://mega.nz/file/{file_id}#{key_b64}",
        "is_template": False,
    }
    return _enrich_series_metadata(item)


def _resolve_folder_file_ref(
    folder_id: str, folder_key_b64: str, target_node_id: str
) -> tuple[str, bytes]:
    folder_key = _mega_folder_key_to_aes(_mega_b64_decode(folder_key_b64))
    tree = _mega_api_request([{"a": "f", "c": 1, "r": 1}], folder_id=folder_id)
    nodes = tree.get("f") if isinstance(tree, dict) else None
    if not isinstance(nodes, list):
        raise RuntimeError(MEGA_NOT_FOUND_MESSAGE)
    for node in nodes:
        if isinstance(node, dict) and node.get("h") == target_node_id and node.get("t") == 0:
            file_key = _decrypt_folder_node_key(str(node.get("k") or ""), folder_key)
            if file_key and len(file_key) >= 32:
                return target_node_id, file_key[:32]
    raise RuntimeError(MEGA_NOT_FOUND_MESSAGE)


def _download_mega_file(
    url: str,
    target_part: Path,
    on_progress: Callable[[int, int], None],
    cancel_event: threading.Event | None = None,
) -> str:
    _ensure_download_deps()
    if cancel_event and cancel_event.is_set():
        raise _DownloadCancelled()

    parsed = _parse_mega_url(url)
    kind = parsed["kind"]

    if kind == "folder_file":
        folder_id = parsed["folder_id"]
        node_id = parsed["node_id"]
        raw_key = _mega_b64_decode(parsed["key_b64"])
        info = _mega_api_request([{"a": "g", "g": 1, "n": node_id}], folder_id=folder_id)
    elif kind == "folder_file_ref":
        folder_id = parsed["folder_id"]
        node_id, raw_key = _resolve_folder_file_ref(
            folder_id, parsed["key_b64"], parsed["node_id"]
        )
        info = _mega_api_request([{"a": "g", "g": 1, "n": node_id}], folder_id=folder_id)
    elif kind == "file":
        raw_key = _mega_b64_decode(parsed["key_b64"])
        info = _mega_api_request([{"a": "g", "g": 1, "p": parsed["file_id"]}])
    else:
        raise ValueError("Klasör bağlantısı doğrudan tek dosya olarak indirilemez.")

    if cancel_event and cancel_event.is_set():
        raise _DownloadCancelled()

    if not isinstance(info, dict) or not info.get("g"):
        raise RuntimeError(MEGA_NOT_FOUND_MESSAGE)

    dl_url = str(info["g"])
    total_size = int(info.get("s") or 0)
    aes_key, nonce = _mega_key_to_aes_and_nonce(raw_key)
    attr = _mega_decrypt_attr(str(info.get("at") or ""), aes_key)
    real_filename = str(attr.get("n") or "").strip()

    try:
        resp = requests.get(dl_url, stream=True, timeout=(15, 60))
    except requests.RequestException as exc:
        raise RuntimeError(MEGA_CONNECT_MESSAGE) from exc

    with resp:
        if resp.status_code == 509:
            raise RuntimeError(MEGA_QUOTA_MESSAGE)
        if resp.status_code in (403, 404):
            raise RuntimeError(MEGA_NOT_FOUND_MESSAGE)
        if resp.status_code >= 400:
            raise RuntimeError(MEGA_CONNECT_MESSAGE)

        if total_size <= 0:
            content_len = resp.headers.get("Content-Length")
            if content_len and content_len.isdigit():
                total_size = int(content_len)

        ctr = Counter.new(64, prefix=nonce, initial_value=0, little_endian=False)
        cipher = AES.new(aes_key, AES.MODE_CTR, counter=ctr)

        downloaded = 0
        with target_part.open("wb") as out_fh:
            for chunk in resp.iter_content(chunk_size=CHUNK_SIZE):
                if cancel_event and cancel_event.is_set():
                    raise _DownloadCancelled()
                if not chunk:
                    continue
                decrypted = cipher.decrypt(chunk)
                out_fh.write(decrypted)
                downloaded += len(chunk)
                on_progress(downloaded, total_size)

    return real_filename


# --- HTTP/HTTPS İndirici ---


def _extract_filename_from_cd(content_disposition: str) -> str:
    if not content_disposition:
        return ""
    m_utf8 = re.search(
        r"filename\*\s*=\s*UTF-8''([^;]+)", content_disposition, flags=re.IGNORECASE
    )
    if m_utf8:
        return urllib.parse.unquote(m_utf8.group(1)).strip().strip('"')
    m_basic = re.search(r'filename\s*=\s*"?([^";]+)"?', content_disposition, flags=re.IGNORECASE)
    if m_basic:
        return m_basic.group(1).strip().strip('"')
    return ""


def _download_http_file(
    url: str,
    target_part: Path,
    on_progress: Callable[[int, int], None],
    cancel_event: threading.Event | None = None,
) -> str:
    _ensure_download_deps()
    if cancel_event and cancel_event.is_set():
        raise _DownloadCancelled()

    effective_url, _ = _convert_google_drive_file_url(url)

    try:
        resp = requests.get(
            effective_url,
            stream=True,
            allow_redirects=True,
            timeout=(15, 60),
            headers={"User-Agent": "CizgiKutuphane/1.0"},
        )
    except requests.RequestException as exc:
        raise RuntimeError(
            "Bağlantı kurulamadı. Lütfen internet bağlantısını veya bağlantının adresini kontrol edin."
        ) from exc

    with resp:
        if resp.status_code == 404:
            raise RuntimeError("İndirilmek istenen dosya uzak sunucuda bulunamadı.")
        if resp.status_code in (401, 403):
            raise RuntimeError("Bu dosyaya erişim izni yok veya bağlantı süresi dolmuş.")
        if resp.status_code in (429, 509):
            raise RuntimeError("Uzak sunucu şu an yoğun veya kota dolu. Birazdan tekrar deneyin.")
        if resp.status_code >= 500:
            raise RuntimeError("Uzak sunucu geçici bir hata döndürdü. Lütfen birazdan tekrar deneyin.")
        if resp.status_code >= 400:
            raise RuntimeError("Dosya indirilemedi. Lütfen bağlantıyı kontrol edin.")

        content_len = resp.headers.get("Content-Length")
        total_size = int(content_len) if (content_len and content_len.isdigit()) else 0

        cd_name = _extract_filename_from_cd(resp.headers.get("Content-Disposition", ""))
        url_name = Path(urllib.parse.unquote(urllib.parse.urlparse(resp.url).path)).name
        suggested_name = cd_name or url_name

        downloaded = 0
        with target_part.open("wb") as out_fh:
            for chunk in resp.iter_content(chunk_size=CHUNK_SIZE):
                if cancel_event and cancel_event.is_set():
                    raise _DownloadCancelled()
                if not chunk:
                    continue
                out_fh.write(chunk)
                downloaded += len(chunk)
                on_progress(downloaded, total_size)

    return suggested_name


# --- Ana Katalog & Kuyruk Tabanlı İndirme Yöneticisi ---


class ArchiveDownloadService:
    """Yerel veya uzak katalog okuma, seri/kategori gruplama ve kuyruk tabanlı indirme servisi."""

    def __init__(self, config_service: ConfigService, archive_service: ArchiveService) -> None:
        self.config_service = config_service
        self.archive_service = archive_service
        self._lock = threading.Lock()
        self._catalog_cache_url: str = ""
        self._catalog_cache_time: float = 0.0
        self._catalog_cache_source_label: str = ""
        self._catalog_cache_items: list[dict[str, Any]] = []
        self._catalog_cache_errors: list[dict[str, str]] = []
        self._catalog_cache_version: int = 0

        # Kuyruk tabanlı İndirme Yöneticisi durumu
        self._queue_order: list[str] = []
        self._active_ids: set[str] = set()
        self._cancel_events: dict[str, threading.Event] = {}
        self._job_items: dict[str, dict[str, Any]] = {}
        self._jobs: dict[str, dict[str, Any]] = {}

    def clear_catalog_cache(self) -> None:
        with self._lock:
            self._catalog_cache_url = ""
            self._catalog_cache_time = 0.0
            self._catalog_cache_items = []
            self._catalog_cache_errors = []
            self._catalog_cache_source_label = ""
            self._catalog_cache_version = 0

    def _normalize_catalog_entries(self, raw_data: Any) -> list[dict[str, Any]]:
        if isinstance(raw_data, dict):
            entries = raw_data.get("items") or raw_data.get("catalog") or []
        elif isinstance(raw_data, list):
            entries = raw_data
        else:
            entries = []

        normalized: list[dict[str, Any]] = []
        for idx, raw in enumerate(entries):
            if not isinstance(raw, dict):
                continue
            title = str(raw.get("title") or "").strip()
            download_url = str(raw.get("download_url") or raw.get("url") or "").strip()
            if not title:
                continue

            item_id = str(raw.get("id") or f"item-{idx + 1}").strip()
            explicit_filename = str(raw.get("filename") or "").strip()
            remote_folder = str(raw.get("folder") or raw.get("remote_folder") or "").strip()
            fmt = _normalize_format(str(raw.get("format") or ""), explicit_filename, download_url)
            filename = _sanitize_filename(
                explicit_filename or title,
                fallback_stem=title or item_id,
                default_ext=f".{fmt.lower()}",
            )
            explicit_cat = str(raw.get("category") or "").strip()
            category = _detect_category(
                title=title,
                filename=filename,
                fmt=fmt,
                remote_folder=remote_folder,
                explicit_category=explicit_cat,
            )
            size = str(raw.get("size") or "").strip()

            item: dict[str, Any] = {
                "id": item_id,
                "title": title,
                "category": category,
                "explicit_category": explicit_cat,
                "format": fmt,
                "size": size,
                "filename": filename,
                "remote_folder": remote_folder,
                "download_url": download_url,
                "is_template": _is_template_url(download_url),
            }
            normalized.append(_enrich_series_metadata(item))

        normalized.sort(key=lambda x: (natural_sort_key(x["series_title"]), _issue_sort_key(x)))
        return normalized

    def _load_single_source(self, source_url: str, source_name: str = "") -> tuple[list[dict[str, Any]], str]:
        configured_url = str(source_url or "").strip()
        if not configured_url:
            return [], source_name or "Uzak Kaynak"

        if _is_google_drive_folder_url(configured_url):
            raise _DriveFolderUnsupportedError(DRIVE_FOLDER_UNSUPPORTED_MESSAGE)

        if _is_mega_url(configured_url):
            parsed = _parse_mega_url(configured_url)
            kind = parsed["kind"]
            if kind == "folder":
                items = _list_mega_folder_catalog(parsed["folder_id"], parsed["key_b64"])
                return items, source_name or "MEGA Klasör"
            if kind == "file":
                items = [_inspect_mega_single_file(parsed["file_id"], parsed["key_b64"])]
                return items, source_name or "MEGA Dosya"
            if kind == "folder_file_ref":
                node_id, file_key = _resolve_folder_file_ref(
                    parsed["folder_id"], parsed["key_b64"], parsed["node_id"]
                )
                aes_key, _ = _mega_key_to_aes_and_nonce(file_key)
                info = _mega_api_request(
                    [{"a": "g", "n": node_id}], folder_id=parsed["folder_id"]
                )
                attr = (
                    _mega_decrypt_attr(str(info.get("at") or ""), aes_key)
                    if isinstance(info, dict)
                    else {}
                )
                filename = str(attr.get("n") or f"{node_id}.cbz").strip()
                fmt = _normalize_format("", filename=filename)
                safe_name = _sanitize_filename(filename, default_ext=f".{fmt.lower()}")
                title = Path(safe_name).stem
                size_bytes = int(info.get("s") or 0) if isinstance(info, dict) else 0
                item: dict[str, Any] = {
                    "id": f"mega-{parsed['folder_id'][:8]}-{node_id}",
                    "title": title,
                    "category": _detect_category(title, safe_name, fmt, ""),
                    "format": fmt,
                    "size": _format_size(size_bytes),
                    "size_bytes": size_bytes,
                    "filename": safe_name,
                    "remote_folder": "",
                    "download_url": f"mega-node://{parsed['folder_id']}/{node_id}#{_mega_b64_encode(file_key)}",
                    "is_template": False,
                }
                return [_enrich_series_metadata(item)], source_name or "MEGA Dosya"
            raise ValueError("Desteklenmeyen MEGA bağlantısı.")

        if configured_url.lower().startswith(("http://", "https://")):
            _ensure_download_deps()
            effective_url, drive_file_id = _convert_google_drive_file_url(configured_url)
            try:
                resp = requests.get(
                    effective_url,
                    timeout=18,
                    allow_redirects=True,
                    stream=bool(drive_file_id),
                    headers={"User-Agent": "CizgiKutuphane/1.0"},
                )
            except requests.RequestException as exc:
                raise RuntimeError("Uzak kaynağa bağlanılamadı.") from exc

            with resp:
                if resp.status_code >= 400:
                    raise RuntimeError("Uzak katalog listesi alınamadı. Lütfen adresi kontrol edin.")

                content_type = str(resp.headers.get("Content-Type") or "").lower()
                cd_name = _extract_filename_from_cd(resp.headers.get("Content-Disposition", ""))

                # Google Drive doğrudan bir .cbr/.cbz/.pdf/.epub dosyasına işaret ediyorsa tekil kayıt olarak ekle
                if drive_file_id and cd_name and Path(cd_name).suffix.lower() in SUPPORTED_EXTENSIONS:
                    ext = Path(cd_name).suffix.lower()
                    fmt = ext.lstrip(".").upper()
                    safe_name = _sanitize_filename(cd_name, fallback_stem=drive_file_id, default_ext=ext)
                    title = Path(safe_name).stem
                    content_len = resp.headers.get("Content-Length")
                    size_bytes = int(content_len) if (content_len and content_len.isdigit()) else 0
                    single_item: dict[str, Any] = {
                        "id": f"gdrive-{drive_file_id}",
                        "title": title,
                        "category": _detect_category(title, safe_name, fmt, ""),
                        "format": fmt,
                        "size": _format_size(size_bytes),
                        "size_bytes": size_bytes,
                        "filename": safe_name,
                        "remote_folder": "",
                        "download_url": effective_url,
                        "is_template": False,
                    }
                    return [_enrich_series_metadata(single_item)], source_name or "Google Drive"

                if drive_file_id and "text/html" in content_type:
                    raise RuntimeError(
                        "Bu Google Drive dosyasına erişilemedi veya dosya herkese açık paylaşım değil."
                    )

                try:
                    raw_data = resp.json()
                except ValueError as exc:
                    raise RuntimeError("Uzak katalog geçerli bir JSON listesi değil.") from exc

            return self._normalize_catalog_entries(raw_data), source_name or "Uzak Katalog"

        local_path = Path(configured_url)
        if not local_path.exists() or not local_path.is_file():
            raise FileNotFoundError("Belirtilen katalog dosyası bulunamadı.")
        try:
            with local_path.open("r", encoding="utf-8") as fh:
                raw_data = json.load(fh)
        except (OSError, json.JSONDecodeError) as exc:
            raise RuntimeError("Belirtilen katalog JSON dosyası okunamadı.") from exc
        return self._normalize_catalog_entries(raw_data), source_name or local_path.name

    def _load_catalog_raw(
        self, refresh: bool = False
    ) -> tuple[list[dict[str, Any]], str, list[dict[str, str]]]:
        sources = self.config_service.get_remote_sources()
        cache_key = (
            json.dumps(sources, ensure_ascii=False, sort_keys=True)
            if sources
            else str(REMOTE_CATALOG_FILE)
        )
        now = time.time()

        with self._lock:
            if (
                not refresh
                and self._catalog_cache_url == cache_key
                and self._catalog_cache_version == CATEGORY_RULES_VERSION
                and self._catalog_cache_items is not None
                and (now - self._catalog_cache_time) < CATALOG_CACHE_TTL_SECONDS
                and self._catalog_cache_source_label
            ):
                return (
                    [dict(item) for item in self._catalog_cache_items],
                    self._catalog_cache_source_label,
                    [dict(err) for err in self._catalog_cache_errors],
                )

        merged_items: list[dict[str, Any]] = []
        source_errors: list[dict[str, str]] = []
        seen_ids: set[str] = set()

        if sources:
            loaded_labels: list[str] = []
            for src in sources:
                sid = str(src.get("id") or "").strip() or "src"
                sname = str(src.get("name") or "").strip() or "Uzak Kaynak"
                surl = str(src.get("url") or "").strip()
                if not surl:
                    continue
                try:
                    src_items, resolved_label = self._load_single_source(surl, sname)
                    loaded_labels.append(resolved_label)
                    for it in src_items:
                        entry = dict(it)
                        raw_id = str(entry.get("id") or "")
                        if not raw_id or raw_id in seen_ids:
                            raw_id = f"{sid}-{raw_id or len(merged_items) + 1}"
                        seen_ids.add(raw_id)
                        entry["id"] = raw_id
                        entry["source_id"] = sid
                        entry["source_name"] = sname
                        merged_items.append(entry)
                except Exception as exc:
                    source_errors.append(
                        {
                            "id": sid,
                            "name": sname,
                            "url": surl,
                            "error": str(exc).strip() or "Kaynak yüklenemedi.",
                            "error_code": str(getattr(exc, "code", "") or ""),
                        }
                    )

            if len(sources) == 1:
                source_label = loaded_labels[0] if loaded_labels else sources[0]["name"]
            else:
                source_label = f"{len(sources)} kaynak"
        else:
            if not REMOTE_CATALOG_FILE.exists():
                merged_items = []
                source_label = "Yerel Katalog"
            else:
                try:
                    with REMOTE_CATALOG_FILE.open("r", encoding="utf-8") as fh:
                        raw_data = json.load(fh)
                    merged_items = self._normalize_catalog_entries(raw_data)
                except (OSError, json.JSONDecodeError) as exc:
                    source_errors.append(
                        {
                            "id": "local",
                            "name": "Yerel Katalog",
                            "url": str(REMOTE_CATALOG_FILE),
                            "error": f"Yerel remote_catalog.json dosyası okunamadı: {exc}",
                            "error_code": "",
                        }
                    )
                source_label = "Yerel Katalog"

        with self._lock:
            self._catalog_cache_url = cache_key
            self._catalog_cache_time = now
            self._catalog_cache_items = [dict(item) for item in merged_items]
            self._catalog_cache_errors = [dict(err) for err in source_errors]
            self._catalog_cache_source_label = source_label
            self._catalog_cache_version = CATEGORY_RULES_VERSION

        return (
            [dict(item) for item in merged_items],
            source_label,
            [dict(err) for err in source_errors],
        )

    def _build_local_lookup(
        self, library_path: str
    ) -> tuple[dict[str, str], dict[tuple[str, str], str]]:
        by_filename: dict[str, str] = {}
        by_title_fmt: dict[tuple[str, str], str] = {}
        if not library_path:
            return by_filename, by_title_fmt
        target_dir = Path(library_path)
        if not target_dir.exists() or not target_dir.is_dir():
            return by_filename, by_title_fmt

        try:
            comics, _ = self.archive_service.scan_library(library_path, refresh=False)
        except Exception:
            return by_filename, by_title_fmt

        for comic in comics:
            cid = str(comic.get("id") or "")
            if not cid:
                continue
            fname = str(comic.get("filename") or "").strip().lower()
            if fname:
                by_filename[fname] = cid
            fmt = str(comic.get("format") or "").strip().upper()
            title_key = normalize_series_key(str(comic.get("title") or ""))
            if title_key and fmt:
                by_title_fmt[(title_key, fmt)] = cid

        return by_filename, by_title_fmt

    def _match_local_item(
        self,
        item: dict[str, Any],
        library_path: str,
        by_filename: dict[str, str],
        by_title_fmt: dict[tuple[str, str], str],
    ) -> tuple[bool, str | None]:
        filename = str(item.get("filename") or "").strip()
        fname_lower = filename.lower()
        if fname_lower and fname_lower in by_filename:
            return True, by_filename[fname_lower]

        fmt = str(item.get("format") or "").upper()
        title_key = normalize_series_key(str(item.get("title") or ""))
        if title_key and fmt and (title_key, fmt) in by_title_fmt:
            return True, by_title_fmt[(title_key, fmt)]

        if library_path and filename:
            series_folder = _sanitize_folder_name(str(item.get("series_title") or ""))
            candidates = [Path(library_path) / filename]
            if series_folder:
                candidates.insert(0, Path(library_path) / series_folder / filename)
            for candidate in candidates:
                if candidate.exists() and candidate.is_file():
                    return True, by_filename.get(fname_lower)

        return False, None

    def _build_series_groups(self, items: list[dict[str, Any]]) -> list[dict[str, Any]]:
        grouped: dict[str, list[dict[str, Any]]] = {}
        for item in items:
            key = str(item.get("series_key") or normalize_series_key(str(item.get("title") or "")))
            grouped.setdefault(key, []).append(item)

        series_groups: list[dict[str, Any]] = []
        for key, group_items in grouped.items():
            sorted_items = sorted(group_items, key=_issue_sort_key)
            first = sorted_items[0]
            formats = sorted({str(x.get("format") or "") for x in sorted_items if x.get("format")})
            categories = [str(x.get("category") or "Bağımsız") for x in sorted_items]
            # Çoğunluk kategorisi (Bağımsız olmayan varsa önceliklendir)
            non_indie = [c for c in categories if c != "Bağımsız"]
            cat_pool = non_indie or categories
            chosen_cat = max(set(cat_pool), key=cat_pool.count)

            downloaded_count = sum(1 for x in sorted_items if x.get("downloaded"))
            undownloaded_ids = [
                str(x["id"])
                for x in sorted_items
                if not x.get("downloaded")
                and not x.get("is_template")
                and x.get("download_status") not in ("downloading", "queued")
            ]

            series_groups.append(
                {
                    "series_id": first.get("series_id"),
                    "series_key": key,
                    "title": first.get("series_title") or first.get("title"),
                    "category": chosen_cat,
                    "format": formats[0] if len(formats) == 1 else "/".join(formats),
                    "total_count": len(sorted_items),
                    "downloaded_count": downloaded_count,
                    "pending_count": len(sorted_items) - downloaded_count,
                    "item_ids": [str(x["id"]) for x in sorted_items],
                    "undownloaded_ids": undownloaded_ids,
                }
            )

        series_groups.sort(key=lambda g: natural_sort_key(str(g.get("title") or "")))
        return series_groups

    def get_catalog(self, refresh: bool = False) -> dict[str, Any]:
        items, source_label, source_errors = self._load_catalog_raw(refresh=refresh)
        library_path = self.config_service.get_library_path()
        by_filename, by_title_fmt = self._build_local_lookup(library_path)

        enriched: list[dict[str, Any]] = []
        with self._lock:
            jobs_snapshot = {k: dict(v) for k, v in self._jobs.items()}

        for item in items:
            item_category = _detect_category(
                title=str(item.get("title") or ""),
                filename=str(item.get("filename") or ""),
                fmt=str(item.get("format") or ""),
                remote_folder=str(item.get("remote_folder") or ""),
                explicit_category=str(item.get("explicit_category") or ""),
            )
            working_item = _enrich_series_metadata({**item, "category": item_category})
            downloaded, comic_id = self._match_local_item(
                working_item, library_path, by_filename, by_title_fmt
            )
            job = jobs_snapshot.get(working_item["id"])
            status = "completed" if downloaded else (job["status"] if job else "idle")
            progress_pct = 100 if downloaded else (int(job.get("progress_pct", 0)) if job else 0)
            message = "" if downloaded else (str(job.get("message", "")) if job else "")
            if job and job.get("status") in ("downloading", "queued"):
                status = str(job["status"])
                progress_pct = int(job.get("progress_pct", 0))
                message = str(job.get("message", ""))

            enriched.append(
                {
                    **working_item,
                    "downloaded": downloaded,
                    "comic_id": comic_id or (job.get("comic_id") if job else None),
                    "download_status": status,
                    "progress_pct": progress_pct,
                    "download_message": message,
                }
            )

        enriched.sort(key=lambda x: (natural_sort_key(x["series_title"]), _issue_sort_key(x)))
        series_groups = self._build_series_groups(enriched)

        return {
            "ok": True,
            "source_label": source_label,
            "source_errors": source_errors,
            "total": len(enriched),
            "series_count": len(series_groups),
            "library_ready": bool(library_path and Path(library_path).is_dir()),
            "items": enriched,
            "series_groups": series_groups,
        }

    def get_status(self, item_id: str) -> dict[str, Any]:
        with self._lock:
            job = self._jobs.get(item_id)
            if job:
                return {"ok": True, **job}
        return {
            "ok": True,
            "item_id": item_id,
            "title": "",
            "series_title": "",
            "format": "",
            "status": "idle",
            "progress_pct": 0,
            "downloaded_bytes": 0,
            "total_bytes": 0,
            "message": "",
            "comic_id": None,
            "updated_at": 0.0,
        }

    def get_queue(self) -> dict[str, Any]:
        with self._lock:
            jobs = [dict(v) for v in self._jobs.values()]

        status_rank = {
            "downloading": 0,
            "queued": 1,
            "error": 2,
            "cancelled": 3,
            "completed": 4,
            "idle": 5,
        }
        jobs.sort(
            key=lambda j: (
                status_rank.get(str(j.get("status")), 9),
                -float(j.get("updated_at") or 0.0),
            )
        )

        summary = {
            "active": sum(1 for j in jobs if j.get("status") == "downloading"),
            "queued": sum(1 for j in jobs if j.get("status") == "queued"),
            "completed": sum(1 for j in jobs if j.get("status") == "completed"),
            "error": sum(1 for j in jobs if j.get("status") == "error"),
            "cancelled": sum(1 for j in jobs if j.get("status") == "cancelled"),
            "total": len(jobs),
        }
        return {"ok": True, "jobs": jobs, "summary": summary}

    def _enqueue_item_locked(self, target_item: dict[str, Any]) -> dict[str, Any]:
        item_id = str(target_item["id"])
        existing = self._jobs.get(item_id)
        if existing and existing.get("status") in ("downloading", "queued"):
            return dict(existing)

        now = time.time()
        self._job_items[item_id] = dict(target_item)
        job = {
            "item_id": item_id,
            "title": str(target_item.get("title") or item_id),
            "series_title": str(target_item.get("series_title") or ""),
            "format": str(target_item.get("format") or ""),
            "status": "queued",
            "progress_pct": 0,
            "downloaded_bytes": 0,
            "total_bytes": 0,
            "message": "Sırada bekliyor...",
            "comic_id": None,
            "updated_at": now,
        }
        self._jobs[item_id] = job
        if item_id not in self._queue_order:
            self._queue_order.append(item_id)
        return dict(job)

    def _dispatch_queue(self, library_path: str) -> None:
        to_start: list[tuple[dict[str, Any], threading.Event]] = []
        with self._lock:
            while len(self._active_ids) < MAX_CONCURRENT_DOWNLOADS and self._queue_order:
                next_id = self._queue_order.pop(0)
                job = self._jobs.get(next_id)
                item = self._job_items.get(next_id)
                if not job or not item or job.get("status") != "queued":
                    continue
                cancel_event = threading.Event()
                self._cancel_events[next_id] = cancel_event
                self._active_ids.add(next_id)
                job.update(
                    {
                        "status": "downloading",
                        "progress_pct": 0,
                        "message": "İndirme başlatılıyor...",
                        "updated_at": time.time(),
                    }
                )
                to_start.append((dict(item), cancel_event))

        for item, cancel_event in to_start:
            worker = threading.Thread(
                target=self._run_download_worker,
                args=(item, library_path, cancel_event),
                daemon=True,
            )
            worker.start()

    def start_download(self, item_id: str) -> dict[str, Any]:
        library_path = self.config_service.get_library_path()
        if not library_path or not Path(library_path).is_dir():
            raise ValueError("İndirme yapabilmek için önce geçerli bir kütüphane klasörü seçin.")

        items, _, _ = self._load_catalog_raw(refresh=False)
        target_item = next((x for x in items if x["id"] == item_id), None)
        if target_item is None:
            raise LookupError("Seçilen öğe arşiv kataloğunda bulunamadı.")

        url = str(target_item.get("download_url") or "").strip()
        if _is_template_url(url):
            raise ValueError(TEMPLATE_URL_MESSAGE)

        _ensure_download_deps()

        by_filename, by_title_fmt = self._build_local_lookup(library_path)
        already, existing_comic_id = self._match_local_item(
            target_item, library_path, by_filename, by_title_fmt
        )
        if already:
            return {
                "ok": True,
                "already_exists": True,
                "item_id": item_id,
                "status": "completed",
                "progress_pct": 100,
                "comic_id": existing_comic_id,
                "message": "Bu dosya kütüphanenizde zaten mevcut.",
            }

        with self._lock:
            current_job = self._jobs.get(item_id)
            if current_job and current_job.get("status") in ("downloading", "queued"):
                return {"ok": True, "already_exists": False, **current_job}
            self._enqueue_item_locked(target_item)

        self._dispatch_queue(library_path)

        with self._lock:
            latest = dict(self._jobs[item_id])
        return {"ok": True, "already_exists": False, **latest}

    def start_batch_download(self, item_ids: list[str]) -> dict[str, Any]:
        library_path = self.config_service.get_library_path()
        if not library_path or not Path(library_path).is_dir():
            raise ValueError("İndirme yapabilmek için önce geçerli bir kütüphane klasörü seçin.")

        _ensure_download_deps()

        items, _, _ = self._load_catalog_raw(refresh=False)
        item_map = {str(x["id"]): x for x in items}
        by_filename, by_title_fmt = self._build_local_lookup(library_path)

        unique_ids: list[str] = []
        seen: set[str] = set()
        for raw_id in item_ids:
            cid = str(raw_id or "").strip()
            if cid and cid not in seen:
                seen.add(cid)
                unique_ids.append(cid)

        selected_items = [item_map[cid] for cid in unique_ids if cid in item_map]
        selected_items.sort(key=_issue_sort_key)

        queued_count = 0
        already_downloaded_count = 0
        skipped_count = 0
        errors: list[str] = []
        queued_ids: list[str] = []

        for target_item in selected_items:
            cid = str(target_item["id"])
            url = str(target_item.get("download_url") or "").strip()
            if _is_template_url(url):
                skipped_count += 1
                errors.append(f"{target_item.get('title')}: örnek şablon kaydı.")
                continue

            already, _ = self._match_local_item(
                target_item, library_path, by_filename, by_title_fmt
            )
            if already:
                already_downloaded_count += 1
                continue

            with self._lock:
                existing = self._jobs.get(cid)
                if existing and existing.get("status") in ("downloading", "queued"):
                    skipped_count += 1
                    continue
                self._enqueue_item_locked(target_item)
                queued_count += 1
                queued_ids.append(cid)

        if queued_count > 0:
            self._dispatch_queue(library_path)

        with self._lock:
            jobs = [dict(self._jobs[cid]) for cid in queued_ids if cid in self._jobs]

        return {
            "ok": True,
            "queued_count": queued_count,
            "already_downloaded_count": already_downloaded_count,
            "skipped_count": skipped_count,
            "errors": errors,
            "jobs": jobs,
        }

    def cancel_download(self, item_id: str) -> dict[str, Any]:
        with self._lock:
            job = self._jobs.get(item_id)
            if not job:
                return {"ok": False, "item_id": item_id, "message": "İndirme kaydı bulunamadı."}

            status = job.get("status")
            if status == "queued":
                if item_id in self._queue_order:
                    self._queue_order.remove(item_id)
                job.update(
                    {
                        "status": "cancelled",
                        "message": "İndirme iptal edildi.",
                        "updated_at": time.time(),
                    }
                )
                return {"ok": True, **job}

            if status == "downloading":
                cancel_ev = self._cancel_events.get(item_id)
                if cancel_ev:
                    cancel_ev.set()
                job.update(
                    {
                        "status": "cancelled",
                        "message": "İndirme iptal ediliyor...",
                        "updated_at": time.time(),
                    }
                )
                return {"ok": True, **job}

            return {"ok": True, **job}

    def retry_download(self, item_id: str) -> dict[str, Any]:
        library_path = self.config_service.get_library_path()
        if not library_path or not Path(library_path).is_dir():
            raise ValueError("İndirme yapabilmek için önce geçerli bir kütüphane klasörü seçin.")

        _ensure_download_deps()

        with self._lock:
            target_item = self._job_items.get(item_id)

        if target_item is None:
            items, _, _ = self._load_catalog_raw(refresh=False)
            target_item = next((x for x in items if x["id"] == item_id), None)

        if target_item is None:
            raise LookupError("Yeniden denenecek öğe bulunamadı.")

        url = str(target_item.get("download_url") or "").strip()
        if _is_template_url(url):
            raise ValueError(TEMPLATE_URL_MESSAGE)

        with self._lock:
            self._enqueue_item_locked(target_item)

        self._dispatch_queue(library_path)

        with self._lock:
            latest = dict(self._jobs[item_id])
        return {"ok": True, **latest}

    def clear_finished_jobs(self) -> dict[str, Any]:
        with self._lock:
            to_remove = [
                cid
                for cid, job in self._jobs.items()
                if job.get("status") not in ("downloading", "queued")
            ]
            for cid in to_remove:
                self._jobs.pop(cid, None)
                self._cancel_events.pop(cid, None)
        return self.get_queue()

    def _update_job(self, item_id: str, **fields: Any) -> None:
        with self._lock:
            job = self._jobs.setdefault(
                item_id,
                {
                    "item_id": item_id,
                    "title": item_id,
                    "series_title": "",
                    "format": "",
                    "status": "idle",
                    "progress_pct": 0,
                    "downloaded_bytes": 0,
                    "total_bytes": 0,
                    "message": "",
                    "comic_id": None,
                    "updated_at": time.time(),
                },
            )
            fields["updated_at"] = time.time()
            job.update(fields)

    def _run_download_worker(
        self,
        item: dict[str, Any],
        library_path: str,
        cancel_event: threading.Event,
    ) -> None:
        item_id = item["id"]
        url = str(item.get("download_url") or "").strip()
        fmt = str(item.get("format") or "CBZ").upper()
        default_ext = f".{fmt.lower()}"
        desired_name = _sanitize_filename(
            str(item.get("filename") or item.get("title") or item_id),
            fallback_stem=str(item.get("title") or item_id),
            default_ext=default_ext,
        )

        root_dir = Path(library_path)
        series_folder_name = _sanitize_folder_name(str(item.get("series_title") or ""))
        dest_dir = (root_dir / series_folder_name) if series_folder_name else root_dir

        part_path = dest_dir / f".{item_id}.download.part"
        final_path = dest_dir / desired_name

        last_reported_pct = -1

        def on_progress(downloaded: int, total: int) -> None:
            nonlocal last_reported_pct
            if cancel_event.is_set():
                raise _DownloadCancelled()
            pct = int(min(99, (downloaded * 100) // total)) if total > 0 else 0
            if pct != last_reported_pct or total == 0:
                last_reported_pct = pct
                msg = (
                    f"İndiriliyor... (%{pct})"
                    if total > 0
                    else f"İndiriliyor... ({_format_size(downloaded)})"
                )
                self._update_job(
                    item_id,
                    status="downloading",
                    progress_pct=pct,
                    downloaded_bytes=downloaded,
                    total_bytes=total,
                    message=msg,
                )

        try:
            dest_dir.mkdir(parents=True, exist_ok=True)

            if final_path.exists() and final_path.is_file():
                by_filename, by_title_fmt = self._build_local_lookup(library_path)
                _, existing_id = self._match_local_item(
                    item, library_path, by_filename, by_title_fmt
                )
                self._update_job(
                    item_id,
                    status="completed",
                    progress_pct=100,
                    comic_id=existing_id,
                    message="Bu dosya kütüphanenizde zaten mevcut.",
                )
                return

            if _is_mega_url(url):
                suggested_name = _download_mega_file(url, part_path, on_progress, cancel_event)
            else:
                suggested_name = _download_http_file(url, part_path, on_progress, cancel_event)

            if cancel_event.is_set():
                raise _DownloadCancelled()

            if suggested_name and Path(suggested_name).suffix.lower() in SUPPORTED_EXTENSIONS:
                if not item.get("filename"):
                    final_path = dest_dir / _sanitize_filename(suggested_name, default_ext=default_ext)

            if final_path.exists() and final_path.is_file():
                if part_path.exists():
                    part_path.unlink(missing_ok=True)
            else:
                part_path.replace(final_path)

            new_comic_id: str | None = None
            try:
                comics, _ = self.archive_service.scan_library(library_path, refresh=True)
                target_lower = final_path.name.lower()
                for c in comics:
                    if str(c.get("filename") or "").lower() == target_lower:
                        new_comic_id = str(c.get("id") or "")
                        break
            except Exception:
                new_comic_id = None

            self._update_job(
                item_id,
                status="completed",
                progress_pct=100,
                comic_id=new_comic_id,
                message="Tamamlandı ve kütüphaneye eklendi.",
            )
        except _DownloadCancelled:
            try:
                if part_path.exists():
                    part_path.unlink(missing_ok=True)
            except OSError:
                pass
            self._update_job(
                item_id,
                status="cancelled",
                message="İndirme iptal edildi.",
            )
        except Exception as exc:
            try:
                if part_path.exists():
                    part_path.unlink(missing_ok=True)
            except OSError:
                pass
            err_msg = str(exc).strip() or "İndirme sırasında beklenmeyen bir hata oluştu."
            self._update_job(
                item_id,
                status="error",
                message=err_msg,
            )
        finally:
            with self._lock:
                self._active_ids.discard(item_id)
                self._cancel_events.pop(item_id, None)
            self._dispatch_queue(library_path)
