from __future__ import annotations

import hashlib
import json
import os
import sys
import threading
import time
from pathlib import Path
from typing import Any

from dotenv import load_dotenv

# PyInstaller (.exe) ile paketlendiğinde kalıcı veriler (.env, data/) .exe'nin yanında tutulur;
# salt-okunur arayüz kaynakları (static/) ise geçici paket dizininden (sys._MEIPASS) okunur.
if getattr(sys, "frozen", False):
    BASE_DIR = Path(sys.executable).resolve().parent
    RESOURCE_DIR = Path(getattr(sys, "_MEIPASS", BASE_DIR))
else:
    BASE_DIR = Path(__file__).resolve().parent.parent
    RESOURCE_DIR = BASE_DIR

DATA_DIR = BASE_DIR / "data"
CACHE_DIR = DATA_DIR / "cache"
COVERS_DIR = CACHE_DIR / "covers"
CONFIG_FILE = DATA_DIR / "config.json"
PROGRESS_FILE = DATA_DIR / "progress.json"
THEME_COLORS_FILE = DATA_DIR / "theme_colors.json"
CATEGORIES_FILE = DATA_DIR / "categories.json"
AI_READING_ORDERS_FILE = DATA_DIR / "ai_reading_orders.json"
PREREQUISITES_FILE = DATA_DIR / "prerequisites.json"
REMOTE_CATALOG_FILE = DATA_DIR / "remote_catalog.json"
CUSTOM_LISTS_FILE = DATA_DIR / "custom_lists.json"
BOOKMARKS_FILE = DATA_DIR / "bookmarks.json"

VALID_CATEGORIES = ("Marvel", "DC", "Manga", "Bağımsız", "Kitap")

DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"

# .env dosyasını yükle (varsa)
load_dotenv(BASE_DIR / ".env", override=False)

_lock = threading.Lock()


def ensure_data_dirs() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    COVERS_DIR.mkdir(parents=True, exist_ok=True)


def _read_json(path: Path, default: dict[str, Any]) -> dict[str, Any]:
    if not path.exists():
        return dict(default)
    try:
        with path.open("r", encoding="utf-8") as fh:
            data = json.load(fh)
            if isinstance(data, dict):
                return data
    except (OSError, json.JSONDecodeError):
        pass
    return dict(default)


def _write_json(path: Path, payload: dict[str, Any]) -> None:
    ensure_data_dirs()
    tmp_path = path.with_suffix(".tmp")
    with tmp_path.open("w", encoding="utf-8") as fh:
        json.dump(payload, fh, ensure_ascii=False, indent=2)
    tmp_path.replace(path)


def mask_api_key(key: str) -> str:
    key = key.strip()
    if not key:
        return ""
    if len(key) <= 8:
        return "*" * len(key)
    return f"{key[:4]}{'*' * min(12, len(key) - 8)}{key[-4:]}"


class ConfigService:
    """Uygulama ayarlarını (.env + data/config.json) ve okuma ilerlemesini yönetir."""

    def __init__(self) -> None:
        ensure_data_dirs()

    def _load_raw_config(self) -> dict[str, Any]:
        return _read_json(CONFIG_FILE, {})

    def get_library_path(self) -> str:
        with _lock:
            raw = self._load_raw_config()
            saved = str(raw.get("library_path", "")).strip()
            if saved:
                return saved
            return os.getenv("COMICS_DIR", "").strip()

    def get_unrar_path(self) -> str:
        with _lock:
            raw = self._load_raw_config()
            saved = str(raw.get("unrar_path", "")).strip()
            if saved:
                return saved
            return os.getenv("UNRAR_TOOL", "").strip()

    def get_remote_archive_url(self) -> str:
        with _lock:
            raw = self._load_raw_config()
            saved = str(raw.get("remote_archive_url", "")).strip()
            if saved:
                return saved
            return os.getenv("REMOTE_ARCHIVE_URL", "").strip()

    def get_remote_sources(self) -> list[dict[str, str]]:
        with _lock:
            raw = self._load_raw_config()
            if "remote_sources" in raw and isinstance(raw.get("remote_sources"), list):
                cleaned: list[dict[str, str]] = []
                for entry in raw["remote_sources"]:
                    if not isinstance(entry, dict):
                        continue
                    url = str(entry.get("url", "")).strip()
                    if not url:
                        continue
                    sid = str(entry.get("id", "")).strip() or f"src-{hashlib.sha1(url.encode('utf-8')).hexdigest()[:8]}"
                    name = str(entry.get("name", "")).strip() or "Uzak Kaynak"
                    cleaned.append({"id": sid, "name": name, "url": url})
                return cleaned

            # Geriye dönük uyumluluk: eski tekil remote_archive_url varsa ilk kaynak olarak sun
            legacy = str(raw.get("remote_archive_url", "")).strip() or os.getenv("REMOTE_ARCHIVE_URL", "").strip()
            if legacy:
                return [{"id": "src-legacy", "name": "Ana Kaynak", "url": legacy}]
            return []

    def add_remote_source(self, name: str, url: str) -> dict[str, str]:
        cleaned_url = str(url or "").strip()
        if not cleaned_url:
            raise ValueError("Kaynak URL'si boş olamaz.")
        cleaned_name = " ".join(str(name or "").split()).strip() or "Uzak Kaynak"
        if len(cleaned_name) > 64:
            cleaned_name = cleaned_name[:64].strip()

        with _lock:
            raw = self._load_raw_config()
            if "remote_sources" in raw and isinstance(raw.get("remote_sources"), list):
                sources = [dict(x) for x in raw["remote_sources"] if isinstance(x, dict)]
            else:
                sources = []
                legacy = str(raw.get("remote_archive_url", "")).strip()
                if legacy:
                    sources.append({"id": "src-legacy", "name": "Ana Kaynak", "url": legacy})

            for existing in sources:
                if str(existing.get("url", "")).strip() == cleaned_url:
                    raise ValueError("Bu kaynak URL'si zaten ekli.")

            seed = f"{cleaned_url}:{time.time()}"
            entry = {
                "id": f"src-{hashlib.sha1(seed.encode('utf-8')).hexdigest()[:8]}",
                "name": cleaned_name,
                "url": cleaned_url,
            }
            sources.append(entry)
            raw["remote_sources"] = sources
            _write_json(CONFIG_FILE, raw)
            return entry

    def delete_remote_source(self, source_id: str) -> list[dict[str, str]]:
        with _lock:
            raw = self._load_raw_config()
            if "remote_sources" in raw and isinstance(raw.get("remote_sources"), list):
                sources = [
                    dict(x)
                    for x in raw["remote_sources"]
                    if isinstance(x, dict) and str(x.get("id", "")) != source_id
                ]
            else:
                sources = []
                if source_id == "src-legacy":
                    raw["remote_archive_url"] = ""
            raw["remote_sources"] = sources
            if source_id == "src-legacy":
                raw["remote_archive_url"] = ""
            _write_json(CONFIG_FILE, raw)
        return self.get_remote_sources()

    def get_tutorial_seen(self) -> bool:
        with _lock:
            raw = self._load_raw_config()
            return bool(raw.get("tutorial_seen", False))

    def get_language(self) -> str:
        with _lock:
            raw = self._load_raw_config()
            lang = str(raw.get("language", "tr")).strip().lower()
            return "en" if lang == "en" else "tr"

    def get_gemini_model(self) -> str:
        with _lock:
            raw = self._load_raw_config()
            saved = str(raw.get("gemini_model", "")).strip()
            if saved:
                return saved
            return os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip() or DEFAULT_GEMINI_MODEL

    def get_gemini_api_key(self) -> tuple[str, str]:
        """(api_key, kaynak) döner. Kaynak: 'settings', 'env' veya 'none'."""
        with _lock:
            raw = self._load_raw_config()
            saved = str(raw.get("gemini_api_key", "")).strip()
            if saved:
                return saved, "settings"
            env_key = os.getenv("GEMINI_API_KEY", "").strip()
            if env_key:
                return env_key, "env"
            return "", "none"

    def get_public_settings(self) -> dict[str, Any]:
        api_key, source = self.get_gemini_api_key()
        return {
            "library_path": self.get_library_path(),
            "gemini_model": self.get_gemini_model(),
            "unrar_path": self.get_unrar_path(),
            "remote_archive_url": self.get_remote_archive_url(),
            "remote_sources": self.get_remote_sources(),
            "tutorial_seen": self.get_tutorial_seen(),
            "language": self.get_language(),
            "has_api_key": bool(api_key),
            "api_key_source": source,
            "api_key_masked": mask_api_key(api_key) if api_key else "",
        }

    def update_settings(
        self,
        *,
        library_path: str | None = None,
        gemini_api_key: str | None = None,
        clear_api_key: bool = False,
        gemini_model: str | None = None,
        unrar_path: str | None = None,
        remote_archive_url: str | None = None,
        tutorial_seen: bool | None = None,
        language: str | None = None,
    ) -> dict[str, Any]:
        with _lock:
            raw = self._load_raw_config()

            if library_path is not None:
                raw["library_path"] = library_path.strip()

            if clear_api_key:
                raw.pop("gemini_api_key", None)
            elif gemini_api_key is not None and gemini_api_key.strip():
                raw["gemini_api_key"] = gemini_api_key.strip()

            if gemini_model is not None:
                cleaned_model = gemini_model.strip()
                if cleaned_model:
                    raw["gemini_model"] = cleaned_model
                else:
                    raw.pop("gemini_model", None)

            if unrar_path is not None:
                raw["unrar_path"] = unrar_path.strip()

            if remote_archive_url is not None:
                raw["remote_archive_url"] = remote_archive_url.strip()

            if tutorial_seen is not None:
                raw["tutorial_seen"] = bool(tutorial_seen)

            if language is not None:
                norm_lang = str(language).strip().lower()
                if norm_lang in ("tr", "en"):
                    raw["language"] = norm_lang

            _write_json(CONFIG_FILE, raw)

        return self.get_public_settings()

    # --- Okuma İlerlemesi ---

    def get_all_progress(self) -> dict[str, dict[str, Any]]:
        with _lock:
            return _read_json(PROGRESS_FILE, {})

    def get_progress(self, comic_id: str) -> dict[str, Any] | None:
        all_progress = self.get_all_progress()
        item = all_progress.get(comic_id)
        return item if isinstance(item, dict) else None

    def set_progress(
        self,
        comic_id: str,
        page: int,
        total: int,
        scroll_ratio: float | None = None,
    ) -> dict[str, Any]:
        with _lock:
            all_progress = _read_json(PROGRESS_FILE, {})
            entry: dict[str, Any] = {
                "page": max(0, int(page)),
                "total": max(1, int(total)),
                "updated_at": time.time(),
            }
            if scroll_ratio is not None:
                entry["scroll_ratio"] = max(0.0, min(1.0, float(scroll_ratio)))
            all_progress[comic_id] = entry
            _write_json(PROGRESS_FILE, all_progress)
            return entry

    # --- Dinamik Tema Renkleri Önbelleği ---

    def get_theme_color(self, key: str) -> dict[str, Any] | None:
        if not key:
            return None
        with _lock:
            all_colors = _read_json(THEME_COLORS_FILE, {})
            item = all_colors.get(key)
            if (
                isinstance(item, dict)
                and isinstance(item.get("primary"), str)
                and isinstance(item.get("secondary"), str)
            ):
                return item
            return None

    def set_theme_color(
        self, key: str, primary: str, secondary: str, title: str = ""
    ) -> dict[str, Any]:
        with _lock:
            all_colors = _read_json(THEME_COLORS_FILE, {})
            entry = {
                "title": title,
                "primary": primary,
                "secondary": secondary,
                "updated_at": time.time(),
            }
            all_colors[key] = entry
            _write_json(THEME_COLORS_FILE, all_colors)
            return entry

    # --- Kategori / Yayıncı Önbelleği ---

    def get_all_categories(self) -> dict[str, dict[str, Any]]:
        with _lock:
            raw = _read_json(CATEGORIES_FILE, {})
            result: dict[str, dict[str, Any]] = {}
            for k, v in raw.items():
                if isinstance(v, dict) and v.get("category") in VALID_CATEGORIES:
                    result[k] = v
                elif isinstance(v, str) and v in VALID_CATEGORIES:
                    result[k] = {"category": v, "title": "", "manual": False}
            return result

    def get_category(self, key: str) -> dict[str, Any] | None:
        if not key:
            return None
        return self.get_all_categories().get(key)

    def set_category(
        self, key: str, category: str, title: str = "", manual: bool = False
    ) -> dict[str, Any]:
        if category not in VALID_CATEGORIES:
            raise ValueError(f"Geçersiz kategori: {category}")
        with _lock:
            all_cats = _read_json(CATEGORIES_FILE, {})
            entry = {
                "title": title,
                "category": category,
                "manual": bool(manual),
                "updated_at": time.time(),
            }
            all_cats[key] = entry
            _write_json(CATEGORIES_FILE, all_cats)
            return entry

    def set_categories_bulk(
        self, items: dict[str, dict[str, Any]]
    ) -> dict[str, dict[str, Any]]:
        if not items:
            return self.get_all_categories()
        with _lock:
            all_cats = _read_json(CATEGORIES_FILE, {})
            now = time.time()
            changed = False
            for key, info in items.items():
                cat = info.get("category")
                if not key or cat not in VALID_CATEGORIES:
                    continue
                existing = all_cats.get(key)
                # Kullanıcının elle düzelttiği kategoriyi otomatik işlemle ezme
                if isinstance(existing, dict) and existing.get("manual"):
                    continue
                all_cats[key] = {
                    "title": str(info.get("title", "")),
                    "category": cat,
                    "manual": False,
                    "updated_at": now,
                }
                changed = True
            if changed:
                _write_json(CATEGORIES_FILE, all_cats)
        return self.get_all_categories()

    # --- AI Okuma Sıraları Önbelleği ---

    def get_ai_reading_orders(self) -> list[dict[str, Any]]:
        with _lock:
            raw = _read_json(AI_READING_ORDERS_FILE, {"orders": []})
            orders = raw.get("orders")
            if isinstance(orders, list):
                return [o for o in orders if isinstance(o, dict)]
            return []

    def save_ai_reading_orders(self, orders: list[dict[str, Any]]) -> list[dict[str, Any]]:
        cleaned = [o for o in orders if isinstance(o, dict)]
        with _lock:
            _write_json(
                AI_READING_ORDERS_FILE,
                {"updated_at": time.time(), "orders": cleaned},
            )
        return cleaned

    def delete_ai_reading_order(self, order_id: str) -> list[dict[str, Any]]:
        with _lock:
            raw = _read_json(AI_READING_ORDERS_FILE, {"orders": []})
            orders = raw.get("orders") if isinstance(raw.get("orders"), list) else []
            filtered = [
                o for o in orders if isinstance(o, dict) and str(o.get("id", "")) != order_id
            ]
            _write_json(
                AI_READING_ORDERS_FILE,
                {"updated_at": time.time(), "orders": filtered},
            )
            return filtered

    # --- AI Ön Okuma Rehberi (Prerequisites) Önbelleği ---

    def get_prerequisite(self, key: str) -> dict[str, Any] | None:
        if not key:
            return None
        with _lock:
            all_prereqs = _read_json(PREREQUISITES_FILE, {})
            entry = all_prereqs.get(key)
            return entry if isinstance(entry, dict) else None

    def set_prerequisite(self, key: str, payload: dict[str, Any]) -> dict[str, Any]:
        with _lock:
            all_prereqs = _read_json(PREREQUISITES_FILE, {})
            stored = {
                **payload,
                "updated_at": time.time(),
            }
            all_prereqs[key] = stored
            _write_json(PREREQUISITES_FILE, all_prereqs)
            return stored

    # --- Özel Kategoriler & Listeler ---

    def get_custom_lists(self) -> list[dict[str, Any]]:
        with _lock:
            raw = _read_json(CUSTOM_LISTS_FILE, {"lists": []})
            items = raw.get("lists")
            if isinstance(items, list):
                return [x for x in items if isinstance(x, dict)]
            return []

    def create_custom_list(self, name: str) -> dict[str, Any]:
        cleaned = " ".join(str(name or "").split()).strip()
        if not cleaned:
            raise ValueError("Liste adı boş olamaz.")
        if len(cleaned) > 48:
            raise ValueError("Liste adı en fazla 48 karakter olabilir.")

        with _lock:
            raw = _read_json(CUSTOM_LISTS_FILE, {"lists": []})
            lists = raw.get("lists") if isinstance(raw.get("lists"), list) else []
            for existing in lists:
                if (
                    isinstance(existing, dict)
                    and str(existing.get("name", "")).strip().lower() == cleaned.lower()
                ):
                    raise ValueError("Bu isimde bir liste zaten mevcut.")

            seed = f"{cleaned.lower()}:{time.time()}"
            list_id = f"list-{hashlib.sha1(seed.encode('utf-8')).hexdigest()[:8]}"
            entry = {
                "id": list_id,
                "name": cleaned,
                "item_keys": [],
                "created_at": time.time(),
            }
            lists.append(entry)
            _write_json(CUSTOM_LISTS_FILE, {"lists": lists})
            return entry

    def delete_custom_list(self, list_id: str) -> list[dict[str, Any]]:
        with _lock:
            raw = _read_json(CUSTOM_LISTS_FILE, {"lists": []})
            lists = raw.get("lists") if isinstance(raw.get("lists"), list) else []
            filtered = [
                x for x in lists if isinstance(x, dict) and str(x.get("id", "")) != list_id
            ]
            _write_json(CUSTOM_LISTS_FILE, {"lists": filtered})
            return filtered

    def update_custom_list_items(self, list_id: str, item_keys: list[str]) -> dict[str, Any]:
        deduped: list[str] = []
        seen: set[str] = set()
        for raw_key in item_keys:
            k = str(raw_key or "").strip()
            if k and k not in seen:
                seen.add(k)
                deduped.append(k)

        with _lock:
            raw = _read_json(CUSTOM_LISTS_FILE, {"lists": []})
            lists = raw.get("lists") if isinstance(raw.get("lists"), list) else []
            target: dict[str, Any] | None = None
            for entry in lists:
                if isinstance(entry, dict) and str(entry.get("id", "")) == list_id:
                    entry["item_keys"] = deduped
                    entry["updated_at"] = time.time()
                    target = dict(entry)
                    break
            if target is None:
                raise KeyError("Belirtilen özel liste bulunamadı.")
            _write_json(CUSTOM_LISTS_FILE, {"lists": lists})
            return target

    def toggle_item_in_custom_list(self, list_id: str, item_key: str) -> dict[str, Any]:
        cleaned_key = str(item_key or "").strip()
        if not cleaned_key:
            raise ValueError("Geçersiz öğe anahtarı.")

        with _lock:
            raw = _read_json(CUSTOM_LISTS_FILE, {"lists": []})
            lists = raw.get("lists") if isinstance(raw.get("lists"), list) else []
            target: dict[str, Any] | None = None
            added = False
            for entry in lists:
                if isinstance(entry, dict) and str(entry.get("id", "")) == list_id:
                    keys = [str(k).strip() for k in (entry.get("item_keys") or []) if str(k).strip()]
                    if cleaned_key in keys:
                        keys = [k for k in keys if k != cleaned_key]
                        added = False
                    else:
                        keys.append(cleaned_key)
                        added = True
                    entry["item_keys"] = keys
                    entry["updated_at"] = time.time()
                    target = dict(entry)
                    break
            if target is None:
                raise KeyError("Belirtilen özel liste bulunamadı.")
            _write_json(CUSTOM_LISTS_FILE, {"lists": lists})
            return {"added": added, "list": target, "lists": lists}

    # --- Yer İmleri (Sayfa Kaydetme) ---

    def get_bookmarks(self, comic_id: str) -> list[dict[str, Any]]:
        if not comic_id:
            return []
        with _lock:
            raw = _read_json(BOOKMARKS_FILE, {})
            entries = raw.get(comic_id)
            if not isinstance(entries, list):
                return []
            cleaned = [x for x in entries if isinstance(x, dict) and isinstance(x.get("page"), int)]
            cleaned.sort(key=lambda x: int(x["page"]))
            return cleaned

    def toggle_bookmark(self, comic_id: str, page: int, label: str = "") -> dict[str, Any]:
        if not comic_id:
            raise ValueError("Geçersiz eser kimliği.")
        page_num = max(0, int(page))
        clean_label = str(label or "").strip()

        with _lock:
            raw = _read_json(BOOKMARKS_FILE, {})
            entries = raw.get(comic_id)
            current = (
                [x for x in entries if isinstance(x, dict) and isinstance(x.get("page"), int)]
                if isinstance(entries, list)
                else []
            )
            exists = any(int(x["page"]) == page_num for x in current)
            if exists:
                updated = [x for x in current if int(x["page"]) != page_num]
                bookmarked = False
            else:
                updated = current + [
                    {
                        "page": page_num,
                        "label": clean_label or f"Sayfa {page_num + 1}",
                        "updated_at": time.time(),
                    }
                ]
                bookmarked = True

            updated.sort(key=lambda x: int(x["page"]))
            if updated:
                raw[comic_id] = updated
            else:
                raw.pop(comic_id, None)
            _write_json(BOOKMARKS_FILE, raw)
            return {"bookmarked": bookmarked, "page": page_num, "bookmarks": updated}

    def delete_bookmark(self, comic_id: str, page: int) -> list[dict[str, Any]]:
        page_num = max(0, int(page))
        with _lock:
            raw = _read_json(BOOKMARKS_FILE, {})
            entries = raw.get(comic_id)
            current = (
                [x for x in entries if isinstance(x, dict) and isinstance(x.get("page"), int)]
                if isinstance(entries, list)
                else []
            )
            updated = [x for x in current if int(x["page"]) != page_num]
            updated.sort(key=lambda x: int(x["page"]))
            if updated:
                raw[comic_id] = updated
            else:
                raw.pop(comic_id, None)
            _write_json(BOOKMARKS_FILE, raw)
            return updated
