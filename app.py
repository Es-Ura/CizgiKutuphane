from __future__ import annotations

from pathlib import Path
import threading
from typing import Any

import uvicorn
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from services.ai_service import (
    classify_series_categories,
    generate_ai_reading_orders,
    generate_prerequisites,
    generate_theme_colors,
    identify_character,
    is_genai_installed,
    normalize_category_label,
    translate_comic_image,
    translate_contextual_text,
)
from services.archive_download_service import ArchiveDownloadService
from services.archive_service import (
    ArchiveService,
    browse_filesystem,
    build_series_groups,
    normalize_series_key,
    parse_comic_series,
)
from services.config_service import RESOURCE_DIR, VALID_CATEGORIES, ConfigService

STATIC_DIR = RESOURCE_DIR / "static"

config_service = ConfigService()
archive_service = ArchiveService(custom_unrar_path=config_service.get_unrar_path())
download_service = ArchiveDownloadService(
    config_service=config_service,
    archive_service=archive_service,
)
_theme_locks_guard = threading.Lock()
_theme_locks: dict[str, threading.Lock] = {}
_classify_lock = threading.Lock()


def _get_theme_lock(key: str) -> threading.Lock:
    with _theme_locks_guard:
        lock = _theme_locks.get(key)
        if lock is None:
            lock = threading.Lock()
            _theme_locks[key] = lock
        return lock

app = FastAPI(
    title="Çizgi Kütüphane — CBR/CBZ Okuyucu",
    description="Yerel .cbr ve .cbz çizgi roman kütüphanesi, koyu temalı okuyucu ve Gemini AI karakter tanıma.",
    version="1.0.0",
)

app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


# --- İstek Modelleri ---


class SettingsUpdateRequest(BaseModel):
    library_path: str | None = None
    gemini_api_key: str | None = None
    clear_api_key: bool = False
    gemini_model: str | None = None
    unrar_path: str | None = None
    remote_archive_url: str | None = None
    tutorial_seen: bool | None = None
    language: str | None = None


class RemoteDownloadRequest(BaseModel):
    item_id: str


class RemoteBatchDownloadRequest(BaseModel):
    item_ids: list[str] = Field(default_factory=list)


class RemoteSourceCreateRequest(BaseModel):
    name: str = ""
    url: str


class CustomListCreateRequest(BaseModel):
    name: str


class CustomListItemsRequest(BaseModel):
    item_keys: list[str] = Field(default_factory=list)


class CustomListToggleRequest(BaseModel):
    item_key: str


class BookmarkToggleRequest(BaseModel):
    page: int = Field(ge=0)
    label: str = ""


class ProgressUpdateRequest(BaseModel):
    page: int = Field(ge=0)
    total: int = Field(ge=1)
    scroll_ratio: float | None = Field(default=None, ge=0.0, le=1.0)


class IdentifyCharacterRequest(BaseModel):
    comic_id: str | None = None
    page_index: int | None = Field(default=None, ge=0)
    include_page: bool = True
    query: str = ""


class CategoryClassifyRequest(BaseModel):
    titles: list[str] | None = None
    classify_missing: bool = True


class CategoryUpdateRequest(BaseModel):
    key: str = ""
    title: str = ""
    category: str


class ReadingOrderGenerateRequest(BaseModel):
    query: str = ""
    replace_auto: bool = True


class PrerequisitesRequest(BaseModel):
    target_id: str = ""
    target_kind: str = "series"
    title: str = ""
    force_refresh: bool = False


class CropRegion(BaseModel):
    x: float = Field(ge=0.0, le=1.0)
    y: float = Field(ge=0.0, le=1.0)
    w: float = Field(gt=0.0, le=1.0)
    h: float = Field(gt=0.0, le=1.0)


class TranslateRequest(BaseModel):
    mode: str = "text"  # "text" | "image"
    selected_text: str = ""
    context_sentence: str = ""
    comic_id: str | None = None
    page_index: int | None = Field(default=None, ge=0)
    crop: CropRegion | None = None


# --- Sayfa & Durum Uç Noktaları ---


@app.get("/", include_in_schema=False)
def serve_index() -> FileResponse:
    index_path = STATIC_DIR / "index.html"
    if not index_path.exists():
        raise HTTPException(status_code=404, detail="Arayüz dosyası bulunamadı.")
    return FileResponse(index_path)


@app.get("/api/status")
def get_status() -> dict[str, Any]:
    tool_status = archive_service.get_tool_status()
    settings = config_service.get_public_settings()
    return {
        "ok": True,
        "tools": {
            **tool_status,
            "genai_installed": is_genai_installed(),
        },
        "settings": settings,
    }


@app.get("/api/settings")
def get_settings() -> dict[str, Any]:
    return {
        "settings": config_service.get_public_settings(),
        "tools": {
            **archive_service.get_tool_status(),
            "genai_installed": is_genai_installed(),
        },
    }


@app.post("/api/settings")
def update_settings(payload: SettingsUpdateRequest) -> dict[str, Any]:
    if payload.library_path is not None and payload.library_path.strip():
        target = Path(payload.library_path.strip())
        if not target.exists() or not target.is_dir():
            raise HTTPException(
                status_code=400,
                detail=f"Belirtilen klasör bulunamadı: {payload.library_path.strip()}",
            )

    if payload.unrar_path is not None and payload.unrar_path.strip():
        tool_file = Path(payload.unrar_path.strip())
        if not tool_file.exists() or not tool_file.is_file():
            raise HTTPException(
                status_code=400,
                detail=f"Belirtilen UnRAR/7-Zip dosyası bulunamadı: {payload.unrar_path.strip()}",
            )

    updated = config_service.update_settings(
        library_path=payload.library_path,
        gemini_api_key=payload.gemini_api_key,
        clear_api_key=payload.clear_api_key,
        gemini_model=payload.gemini_model,
        unrar_path=payload.unrar_path,
        remote_archive_url=payload.remote_archive_url,
        tutorial_seen=payload.tutorial_seen,
        language=payload.language,
    )

    if payload.unrar_path is not None:
        archive_service.configure_rar_tool(updated["unrar_path"])

    if payload.remote_archive_url is not None:
        download_service.clear_catalog_cache()

    return {
        "settings": updated,
        "tools": {
            **archive_service.get_tool_status(),
            "genai_installed": is_genai_installed(),
        },
    }


@app.post("/api/tutorial/seen")
def mark_tutorial_seen() -> dict[str, Any]:
    updated = config_service.update_settings(tutorial_seen=True)
    return {"ok": True, "tutorial_seen": updated["tutorial_seen"]}


@app.get("/api/browse")
def browse_folders(path: str = Query(default="")) -> dict[str, Any]:
    try:
        return browse_filesystem(path)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Klasörler listelenemedi: {exc}")


# --- Kütüphane ve Okuyucu Uç Noktaları ---


@app.get("/api/library")
def get_library(refresh: bool = Query(default=False)) -> dict[str, Any]:
    library_path = config_service.get_library_path()
    if not library_path:
        return {
            "comics": [],
            "series": [],
            "stats": {
                "folder": "",
                "total": 0,
                "series_count": 0,
                "cbr_count": 0,
                "cbz_count": 0,
                "pdf_count": 0,
                "epub_count": 0,
            },
            "tools": archive_service.get_tool_status(),
        }

    try:
        comics, stats = archive_service.scan_library(library_path, refresh=refresh)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Kütüphane taranırken hata oluştu: {exc}")

    progress_map = config_service.get_all_progress()
    category_map = config_service.get_all_categories()
    for comic in comics:
        prog = progress_map.get(comic["id"])
        comic["progress"] = prog if isinstance(prog, dict) else None
        cat_entry = category_map.get(comic.get("series_key", ""))
        if cat_entry:
            comic["category"] = cat_entry["category"]
        elif str(comic.get("format", "")).upper() == "EPUB":
            comic["category"] = "Kitap"
        else:
            comic["category"] = None

    series = build_series_groups(comics)
    uncategorized_count = 0
    for s in series:
        cat_entry = category_map.get(s.get("series_key", ""))
        if cat_entry:
            s["category"] = cat_entry["category"]
        elif str(s.get("format", "")).upper() == "EPUB":
            s["category"] = "Kitap"
        else:
            s["category"] = None
            uncategorized_count += 1

    stats["series_count"] = len(series)
    stats["uncategorized_count"] = uncategorized_count

    return {
        "comics": comics,
        "series": series,
        "stats": stats,
        "tools": archive_service.get_tool_status(),
    }


@app.get("/api/comics/{comic_id}")
def get_comic_info(comic_id: str) -> dict[str, Any]:
    try:
        details = archive_service.get_comic_details(comic_id)
    except KeyError:
        raise HTTPException(status_code=404, detail="Çizgi roman bulunamadı. Kütüphaneyi yenileyin.")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    details["progress"] = config_service.get_progress(comic_id)
    return details


@app.get("/api/comics/{comic_id}/cover")
def get_comic_cover(comic_id: str) -> Response:
    try:
        data, mime_type = archive_service.get_cover_image(comic_id)
    except KeyError:
        raise HTTPException(status_code=404, detail="Çizgi roman bulunamadı.")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    return Response(
        content=data,
        media_type=mime_type,
        headers={"Cache-Control": "public, max-age=86400"},
    )


@app.get("/api/comics/{comic_id}/page/{page_index}")
def get_comic_page(comic_id: str, page_index: int) -> Response:
    try:
        data, mime_type = archive_service.get_page_image(comic_id, page_index)
    except KeyError:
        raise HTTPException(status_code=404, detail="Çizgi roman bulunamadı.")
    except IndexError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    return Response(
        content=data,
        media_type=mime_type,
        headers={"Cache-Control": "public, max-age=3600"},
    )


@app.get("/api/comics/{comic_id}/pdf/text/{page_index}")
def get_pdf_page_text(comic_id: str, page_index: int) -> dict[str, Any]:
    """PDF sayfası için şeffaf seçilebilir metin katmanı koordinatlarını döndürür."""
    try:
        return archive_service.get_pdf_page_text_layer(comic_id, page_index)
    except KeyError:
        raise HTTPException(status_code=404, detail="PDF dosyası bulunamadı.")
    except IndexError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.post("/api/comics/{comic_id}/progress")
def save_comic_progress(comic_id: str, payload: ProgressUpdateRequest) -> dict[str, Any]:
    if archive_service.get_comic(comic_id) is None:
        raise HTTPException(status_code=404, detail="Dosya bulunamadı.")
    saved = config_service.set_progress(
        comic_id, payload.page, payload.total, scroll_ratio=payload.scroll_ratio
    )
    return {"ok": True, "progress": saved}


# --- EPUB Kitap Okuyucu Uç Noktaları ---


@app.get("/api/comics/{comic_id}/epub/chapters")
def get_epub_chapters(comic_id: str) -> dict[str, Any]:
    try:
        data = archive_service.get_epub_chapters(comic_id)
    except KeyError:
        raise HTTPException(status_code=404, detail="Kitap bulunamadı.")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    data["progress"] = config_service.get_progress(comic_id)
    return data


@app.get("/api/comics/{comic_id}/epub/chapter/{chapter_index}")
def get_epub_chapter(comic_id: str, chapter_index: int) -> dict[str, Any]:
    try:
        return archive_service.get_epub_chapter_html(comic_id, chapter_index)
    except KeyError:
        raise HTTPException(status_code=404, detail="Kitap bulunamadı.")
    except IndexError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.get("/api/comics/{comic_id}/epub/resource")
def get_epub_resource(comic_id: str, href: str = Query(default="")) -> Response:
    try:
        data, mime_type = archive_service.get_epub_resource(comic_id, href)
    except (KeyError, FileNotFoundError) as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    return Response(
        content=data,
        media_type=mime_type,
        headers={"Cache-Control": "public, max-age=86400"},
    )


# --- Yapay Zeka Karakter Tanıma Uç Noktası ---


@app.post("/api/ai/identify")
def ai_identify_character(payload: IdentifyCharacterRequest) -> dict[str, Any]:
    api_key, _ = config_service.get_gemini_api_key()
    model = config_service.get_gemini_model()

    image_bytes: bytes | None = None
    image_mime: str | None = None
    comic_title = ""

    if payload.comic_id:
        meta = archive_service.get_comic(payload.comic_id)
        if meta is not None:
            comic_title = meta.title
        if payload.include_page and payload.page_index is not None:
            try:
                image_bytes, image_mime = archive_service.get_page_image(
                    payload.comic_id, payload.page_index
                )
            except Exception as exc:
                raise HTTPException(
                    status_code=400,
                    detail=f"Açık sayfa görüntüsü okunamadı: {exc}",
                )

    try:
        result = identify_character(
            api_key=api_key,
            model=model,
            query=payload.query,
            comic_title=comic_title,
            image_bytes=image_bytes,
            image_mime=image_mime,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))

    return result


@app.get("/api/theme-color")
def get_theme_color(title: str = Query(default="")) -> dict[str, Any]:
    """Çizgi roman/seri adına göre önbellekli dinamik tema renklerini döndürür."""
    raw_title = title.strip()
    if not raw_title:
        return {"active": False, "primary": None, "secondary": None, "cached": False}

    parsed = parse_comic_series(raw_title)
    clean_title = parsed.get("series_title") or raw_title
    cache_key = parsed.get("series_key") or normalize_series_key(clean_title)
    if not cache_key:
        return {"active": False, "primary": None, "secondary": None, "cached": False}

    # 1) Önce kalıcı disk önbelleğini (data/theme_colors.json) kontrol et
    cached = config_service.get_theme_color(cache_key)
    if cached:
        return {
            "active": True,
            "primary": cached["primary"],
            "secondary": cached["secondary"],
            "cached": True,
            "key": cache_key,
        }

    # 2) API anahtarı yoksa sessizce nötr varsayılan dön
    api_key, _ = config_service.get_gemini_api_key()
    if not api_key or not is_genai_installed():
        return {
            "active": False,
            "primary": None,
            "secondary": None,
            "cached": False,
            "key": cache_key,
        }

    # 3) Aynı seri için eşzamanlı çift Gemini isteğini engelle
    lock = _get_theme_lock(cache_key)
    with lock:
        cached = config_service.get_theme_color(cache_key)
        if cached:
            return {
                "active": True,
                "primary": cached["primary"],
                "secondary": cached["secondary"],
                "cached": True,
                "key": cache_key,
            }

        model = config_service.get_gemini_model()
        generated = generate_theme_colors(
            api_key=api_key,
            model=model,
            title=clean_title,
        )
        if not generated:
            return {
                "active": False,
                "primary": None,
                "secondary": None,
                "cached": False,
                "key": cache_key,
            }

        saved = config_service.set_theme_color(
            cache_key,
            generated["primary"],
            generated["secondary"],
            title=clean_title,
        )
        return {
            "active": True,
            "primary": saved["primary"],
            "secondary": saved["secondary"],
            "cached": False,
            "key": cache_key,
        }


# --- AI Kategori Tespiti & Manuel Kategori Uç Noktaları ---


@app.get("/api/categories")
def get_all_categories() -> dict[str, Any]:
    """Kayıtlı tüm seri/çizgi roman kategorilerini döndürür."""
    stored = config_service.get_all_categories()
    return {
        "categories": {k: v["category"] for k, v in stored.items()},
        "valid_categories": list(VALID_CATEGORIES),
    }


@app.get("/api/category")
def get_or_classify_single_category(title: str = Query(default="")) -> dict[str, Any]:
    """Tek bir çizgi roman/seri için kategoriyi önbellekten veya Gemini'den döndürür."""
    raw_title = title.strip()
    if not raw_title:
        return {"key": "", "category": None, "cached": False}

    parsed = parse_comic_series(raw_title)
    clean_title = parsed.get("series_title") or raw_title
    cache_key = parsed.get("series_key") or normalize_series_key(clean_title)
    if not cache_key:
        return {"key": "", "category": None, "cached": False}

    existing = config_service.get_category(cache_key)
    if existing:
        return {"key": cache_key, "category": existing["category"], "cached": True}

    api_key, _ = config_service.get_gemini_api_key()
    if not api_key or not is_genai_installed():
        return {"key": cache_key, "category": None, "cached": False}

    with _classify_lock:
        existing = config_service.get_category(cache_key)
        if existing:
            return {"key": cache_key, "category": existing["category"], "cached": True}

        model = config_service.get_gemini_model()
        classified = classify_series_categories(
            api_key=api_key,
            model=model,
            items=[{"key": cache_key, "title": clean_title}],
        )
        cat = classified.get(cache_key)
        if not cat:
            return {"key": cache_key, "category": None, "cached": False}

        config_service.set_category(cache_key, cat, title=clean_title, manual=False)
        return {"key": cache_key, "category": cat, "cached": False}


@app.post("/api/categories/classify")
def classify_categories_batch(payload: CategoryClassifyRequest) -> dict[str, Any]:
    """Henüz kategorize edilmemiş serileri toplu olarak Gemini ile sınıflandırır."""
    existing = config_service.get_all_categories()
    api_key, _ = config_service.get_gemini_api_key()
    if not api_key or not is_genai_installed():
        return {
            "ok": True,
            "classified_count": 0,
            "categories": {k: v["category"] for k, v in existing.items()},
        }

    candidates_by_key: dict[str, dict[str, str]] = {}

    if payload.titles:
        for raw_title in payload.titles:
            cleaned = raw_title.strip()
            if not cleaned:
                continue
            parsed = parse_comic_series(cleaned)
            c_title = parsed.get("series_title") or cleaned
            c_key = parsed.get("series_key") or normalize_series_key(c_title)
            if c_key and c_key not in existing:
                candidates_by_key.setdefault(c_key, {"title": c_title, "format": ""})
    elif payload.classify_missing:
        library_path = config_service.get_library_path()
        if library_path:
            try:
                comics, _ = archive_service.scan_library(library_path, refresh=False)
                for c in comics:
                    c_fmt = str(c.get("format", "")).upper()
                    # EPUB dosyaları varsayılan olarak Kitap kategorisinde gruplanır
                    if c_fmt == "EPUB":
                        continue
                    c_key = c.get("series_key") or ""
                    c_title = c.get("series_title") or c.get("title") or ""
                    if c_key and c_title and c_key not in existing:
                        candidates_by_key.setdefault(c_key, {"title": c_title, "format": c_fmt})
            except Exception:
                pass

    if not candidates_by_key:
        return {
            "ok": True,
            "classified_count": 0,
            "categories": {k: v["category"] for k, v in existing.items()},
        }

    with _classify_lock:
        # Kilit alındıktan sonra tekrar kontrol et
        fresh_existing = config_service.get_all_categories()
        to_classify = [
            {"key": k, "title": info["title"], "format": info["format"]}
            for k, info in candidates_by_key.items()
            if k not in fresh_existing
        ]
        if not to_classify:
            return {
                "ok": True,
                "classified_count": 0,
                "categories": {k: v["category"] for k, v in fresh_existing.items()},
            }

        model = config_service.get_gemini_model()
        classified = classify_series_categories(
            api_key=api_key,
            model=model,
            items=to_classify,
        )

        bulk_payload = {
            k: {"category": cat, "title": candidates_by_key.get(k, {}).get("title", "")}
            for k, cat in classified.items()
        }
        updated_all = config_service.set_categories_bulk(bulk_payload)

    return {
        "ok": True,
        "classified_count": len(bulk_payload),
        "categories": {k: v["category"] for k, v in updated_all.items()},
    }


@app.post("/api/category")
def update_category_manual(payload: CategoryUpdateRequest) -> dict[str, Any]:
    """Kullanıcının manuel kategori seçimini data/categories.json dosyasına kaydeder."""
    normalized_cat = normalize_category_label(payload.category)
    if not normalized_cat or normalized_cat not in VALID_CATEGORIES:
        raise HTTPException(
            status_code=400,
            detail=f"Geçersiz kategori. Kullanılabilir seçenekler: {', '.join(VALID_CATEGORIES)}",
        )

    cache_key = payload.key.strip()
    clean_title = payload.title.strip()
    if not cache_key and clean_title:
        parsed = parse_comic_series(clean_title)
        clean_title = parsed.get("series_title") or clean_title
        cache_key = parsed.get("series_key") or normalize_series_key(clean_title)

    if not cache_key:
        raise HTTPException(status_code=400, detail="Seri anahtarı veya başlık gerekli.")

    saved = config_service.set_category(
        cache_key, normalized_cat, title=clean_title, manual=True
    )
    return {
        "ok": True,
        "key": cache_key,
        "category": saved["category"],
        "manual": True,
    }


# --- AI Okuma Sırası (Reading Order) Uç Noktaları ---


def _load_current_comics_map() -> tuple[list[dict[str, Any]], dict[str, dict[str, Any]]]:
    library_path = config_service.get_library_path()
    if not library_path:
        return [], {}
    try:
        comics, _ = archive_service.scan_library(library_path, refresh=False)
    except Exception:
        return [], {}

    progress_map = config_service.get_all_progress()
    category_map = config_service.get_all_categories()
    for comic in comics:
        prog = progress_map.get(comic["id"])
        comic["progress"] = prog if isinstance(prog, dict) else None
        cat_entry = category_map.get(comic.get("series_key", ""))
        if cat_entry:
            comic["category"] = cat_entry["category"]
        elif str(comic.get("format", "")).upper() == "EPUB":
            comic["category"] = "Kitap"
        else:
            comic["category"] = None

    return comics, {c["id"]: c for c in comics}


def _hydrate_reading_orders(raw_orders: list[dict[str, Any]]) -> list[dict[str, Any]]:
    _, comics_by_id = _load_current_comics_map()
    hydrated: list[dict[str, Any]] = []

    for order in raw_orders:
        raw_items = order.get("items")
        if not isinstance(raw_items, list):
            continue

        enriched_items: list[dict[str, Any]] = []
        main_count = 0
        optional_count = 0
        completed_count = 0
        total_pages = 0
        read_pages = 0
        resume_comic_id: str | None = None
        last_read_at = 0.0

        for item in raw_items:
            if not isinstance(item, dict):
                continue
            cid = str(item.get("comic_id", "")).strip()
            comic = comics_by_id.get(cid)
            if not comic:
                continue

            is_opt = bool(item.get("is_optional", False))
            if is_opt:
                optional_count += 1
            else:
                main_count += 1

            pages = int(comic.get("page_count") or 0)
            total_pages += pages
            prog = comic.get("progress")
            is_completed = False
            if isinstance(prog, dict) and pages > 0:
                current_p = min(pages, int(prog.get("page", 0)) + 1)
                read_pages += current_p
                if current_p >= pages:
                    completed_count += 1
                    is_completed = True
                updated = float(prog.get("updated_at") or 0.0)
                if updated > last_read_at:
                    last_read_at = updated
                    resume_comic_id = cid

            enriched_items.append(
                {
                    "comic_id": cid,
                    "order": len(enriched_items) + 1,
                    "note": str(item.get("note", "")).strip()
                    or ("Opsiyonel tie-in" if is_opt else "Ana hikâye"),
                    "is_optional": is_opt,
                    "is_completed": is_completed,
                    "comic": comic,
                }
            )

        if not enriched_items:
            continue

        if resume_comic_id is None:
            first_unread = next((it for it in enriched_items if not it["is_completed"]), None)
            resume_comic_id = (first_unread or enriched_items[0])["comic_id"]

        progress_pct = (
            min(100, round((read_pages / total_pages) * 100))
            if total_pages > 0 and read_pages > 0
            else 0
        )

        hydrated.append(
            {
                "id": str(order.get("id", "")),
                "title": str(order.get("title", "Okuma Sırası")),
                "description": str(order.get("description", "")),
                "custom_query": str(order.get("custom_query", "")),
                "created_at": order.get("created_at", 0),
                "cover_url": enriched_items[0]["comic"].get("cover_url", ""),
                "total_count": len(enriched_items),
                "main_count": main_count,
                "optional_count": optional_count,
                "completed_count": completed_count,
                "total_pages": total_pages,
                "progress_pct": progress_pct,
                "last_read_at": last_read_at,
                "resume_comic_id": resume_comic_id,
                "items": enriched_items,
            }
        )

    return hydrated


@app.get("/api/ai/reading-orders")
def get_ai_reading_orders() -> dict[str, Any]:
    """Önbellekteki AI okuma sıralarını (Gemini'ye tekrar sormadan) döndürür."""
    stored = config_service.get_ai_reading_orders()
    return {
        "ok": True,
        "orders": _hydrate_reading_orders(stored),
    }


@app.post("/api/ai/reading-orders")
def create_ai_reading_orders(payload: ReadingOrderGenerateRequest) -> dict[str, Any]:
    """Kütüphanedeki dosyaları Gemini'ye göndererek otomatik veya özel okuma sırası oluşturur."""
    comics, _ = _load_current_comics_map()
    if not comics:
        raise HTTPException(
            status_code=400,
            detail="Okuma sırası oluşturmak için önce çizgi roman klasörünüzü seçin.",
        )

    api_key, _ = config_service.get_gemini_api_key()
    model = config_service.get_gemini_model()

    catalog = [
        {
            "id": c["id"],
            "title": c["title"],
            "series": c.get("series_title") or c["title"],
            "issue": c.get("issue_label") or "",
        }
        for c in comics
    ]

    try:
        generated = generate_ai_reading_orders(
            api_key=api_key,
            model=model,
            comics_catalog=catalog,
            custom_query=payload.query,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))

    existing = config_service.get_ai_reading_orders()
    cleaned_query = payload.query.strip()

    if cleaned_query:
        # Özel istekle üretilen sırayı en üste ekle, öncekileri koru
        new_ids = {o["id"] for o in generated}
        merged = generated + [o for o in existing if o.get("id") not in new_ids]
    else:
        # Otomatik sıralamayı yenile, kullanıcının özel oluşturduğu sıraları koru
        preserved_custom = [o for o in existing if str(o.get("custom_query", "")).strip()]
        merged = generated + preserved_custom if payload.replace_auto else generated + existing

    config_service.save_ai_reading_orders(merged)
    return {
        "ok": True,
        "created_count": len(generated),
        "orders": _hydrate_reading_orders(merged),
    }


@app.delete("/api/ai/reading-orders/{order_id}")
def remove_ai_reading_order(order_id: str) -> dict[str, Any]:
    """Kayıtlı bir AI okuma sırasını önbellekten siler."""
    remaining = config_service.delete_ai_reading_order(order_id)
    return {
        "ok": True,
        "orders": _hydrate_reading_orders(remaining),
    }


# --- AI Ön Okuma Rehberi ("Öncesinde Ne Okumalı?") Uç Noktası ---


def _build_prereq_lookup() -> tuple[list[dict[str, Any]], dict[str, dict[str, Any]]]:
    comics, comics_by_id = _load_current_comics_map()
    series_list = build_series_groups(comics)

    catalog_entries: list[dict[str, Any]] = []
    lookup_by_id: dict[str, dict[str, Any]] = {}

    for s in series_list:
        if s.get("is_series"):
            first_comic = (s.get("comics") or [None])[0]
            open_comic_id = s.get("resume_comic_id") or (first_comic["id"] if first_comic else "")
            entry = {
                "id": f"series:{s['id']}",
                "kind": "series",
                "series_id": s["id"],
                "series_key": s.get("series_key", ""),
                "open_comic_id": open_comic_id,
                "title": s["title"],
                "cover_url": s.get("cover_url", ""),
                "count": s.get("count", 1),
            }
            catalog_entries.append(entry)
            lookup_by_id[entry["id"]] = entry
            lookup_by_id[s["id"]] = entry
        else:
            c = (s.get("comics") or [None])[0]
            if not c:
                continue
            entry = {
                "id": f"comic:{c['id']}",
                "kind": "comic",
                "series_id": s["id"],
                "series_key": c.get("series_key", ""),
                "open_comic_id": c["id"],
                "title": c["title"],
                "cover_url": c.get("cover_url", ""),
                "count": 1,
            }
            catalog_entries.append(entry)
            lookup_by_id[entry["id"]] = entry
            lookup_by_id[c["id"]] = entry

    # Tekil sayılar da doğrudan referans verilebilsin
    for cid, c in comics_by_id.items():
        key_id = f"comic:{cid}"
        if key_id not in lookup_by_id:
            entry = {
                "id": key_id,
                "kind": "comic",
                "series_id": c.get("series_id", ""),
                "series_key": c.get("series_key", ""),
                "open_comic_id": cid,
                "title": c["title"],
                "cover_url": c.get("cover_url", ""),
                "count": 1,
            }
            lookup_by_id[key_id] = entry
            lookup_by_id[cid] = entry

    return catalog_entries, lookup_by_id


def _hydrate_prerequisites(
    raw: dict[str, Any], lookup_by_id: dict[str, dict[str, Any]]
) -> dict[str, Any]:
    hydrated_in_lib: list[dict[str, Any]] = []
    seen_open_ids: set[str] = set()

    for item in raw.get("in_library") or []:
        if not isinstance(item, dict):
            continue
        ref = lookup_by_id.get(str(item.get("id", "")))
        if not ref or not ref.get("open_comic_id"):
            continue
        if ref["open_comic_id"] in seen_open_ids:
            continue
        seen_open_ids.add(ref["open_comic_id"])
        hydrated_in_lib.append(
            {
                "id": ref["id"],
                "kind": ref["kind"],
                "open_comic_id": ref["open_comic_id"],
                "series_id": ref.get("series_id", ""),
                "title": ref["title"],
                "cover_url": ref.get("cover_url", ""),
                "count": ref.get("count", 1),
                "priority": item.get("priority", "Zorunlu / Önerilen"),
                "reason": item.get("reason", ""),
            }
        )

    return {
        "target_title": raw.get("target_title", ""),
        "summary": raw.get("summary", ""),
        "in_library": hydrated_in_lib,
        "missing": raw.get("missing") or [],
        "model": raw.get("model", ""),
    }


@app.post("/api/ai/prerequisites")
def get_ai_prerequisites(payload: PrerequisitesRequest) -> dict[str, Any]:
    """Seçilen çizgi roman/seri için önbellekli 'Öncesinde Ne Okumalı?' rehberini döndürür."""
    raw_title = payload.title.strip()
    if not raw_title:
        raise HTTPException(status_code=400, detail="Çizgi roman veya seri adı gerekli.")

    parsed = parse_comic_series(raw_title)
    clean_title = parsed.get("series_title") or raw_title
    cache_key = parsed.get("series_key") or normalize_series_key(clean_title)
    if not cache_key:
        raise HTTPException(status_code=400, detail="Geçerli bir başlık belirtilmedi.")

    catalog_entries, lookup_by_id = _build_prereq_lookup()

    # 1) Önce kalıcı disk önbelleğini (data/prerequisites.json) kontrol et
    if not payload.force_refresh:
        cached = config_service.get_prerequisite(cache_key)
        if cached:
            hydrated = _hydrate_prerequisites(cached, lookup_by_id)
            return {"ok": True, "cached": True, "key": cache_key, **hydrated}

    # 2) Hedef seriyi/çizgi romanı katalogdan çıkararak diğerlerini Gemini'ye gönder
    other_catalog = [
        {"id": entry["id"], "title": entry["title"]}
        for entry in catalog_entries
        if entry.get("series_key") != cache_key
        and entry.get("id") != f"{payload.target_kind}:{payload.target_id}"
    ]

    api_key, _ = config_service.get_gemini_api_key()
    model = config_service.get_gemini_model()

    try:
        generated = generate_prerequisites(
            api_key=api_key,
            model=model,
            target_title=clean_title,
            library_catalog=other_catalog,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))

    saved = config_service.set_prerequisite(cache_key, generated)
    hydrated = _hydrate_prerequisites(saved, lookup_by_id)
    return {"ok": True, "cached": False, "key": cache_key, **hydrated}


# --- Bağlamsal AI Çeviri Uç Noktası (Metin + Görsel Baloncuk/Sayfa) ---


@app.post("/api/ai/translate")
def ai_translate(payload: TranslateRequest) -> dict[str, Any]:
    api_key, _ = config_service.get_gemini_api_key()
    model = config_service.get_gemini_model()

    if payload.mode == "image":
        if not payload.comic_id or payload.page_index is None:
            raise HTTPException(
                status_code=400,
                detail="Görsel çeviri için açık çizgi roman ve sayfa bilgisi gerekli.",
            )
        meta = archive_service.get_comic(payload.comic_id)
        if meta is None:
            raise HTTPException(status_code=404, detail="Çizgi roman bulunamadı.")
        try:
            image_bytes, image_mime = archive_service.get_page_image(
                payload.comic_id, payload.page_index
            )
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Sayfa görüntüsü okunamadı: {exc}")

        crop_dict = payload.crop.model_dump() if payload.crop is not None else None
        try:
            return translate_comic_image(
                api_key=api_key,
                model=model,
                image_bytes=image_bytes,
                image_mime=image_mime,
                crop=crop_dict,
                comic_title=meta.title,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc))
        except RuntimeError as exc:
            raise HTTPException(status_code=502, detail=str(exc))

    try:
        return translate_contextual_text(
            api_key=api_key,
            model=model,
            selected_text=payload.selected_text,
            context_sentence=payload.context_sentence,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))


# --- Uzak Arşiv & İndirme Uç Noktaları ---


@app.get("/api/remote/sources")
def get_remote_sources() -> dict[str, Any]:
    return {"ok": True, "sources": config_service.get_remote_sources()}


@app.post("/api/remote/sources")
def add_remote_source(payload: RemoteSourceCreateRequest) -> dict[str, Any]:
    try:
        created = config_service.add_remote_source(payload.name, payload.url)
        download_service.clear_catalog_cache()
        return {"ok": True, "source": created, "sources": config_service.get_remote_sources()}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@app.delete("/api/remote/sources/{source_id}")
def delete_remote_source(source_id: str) -> dict[str, Any]:
    updated = config_service.delete_remote_source(source_id)
    download_service.clear_catalog_cache()
    return {"ok": True, "sources": updated}


@app.get("/api/remote/catalog")
def get_remote_catalog(refresh: bool = Query(default=False)) -> dict[str, Any]:
    try:
        return download_service.get_catalog(refresh=refresh)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Arşiv listesi alınamadı: {exc}")


@app.post("/api/remote/download")
def start_remote_download(payload: RemoteDownloadRequest) -> dict[str, Any]:
    try:
        return download_service.start_download(payload.item_id)
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"İndirme başlatılamadı: {exc}")


@app.post("/api/remote/download/batch")
def start_remote_batch_download(payload: RemoteBatchDownloadRequest) -> dict[str, Any]:
    try:
        return download_service.start_batch_download(payload.item_ids)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Toplu indirme başlatılamadı: {exc}")


@app.get("/api/remote/queue")
def get_remote_download_queue() -> dict[str, Any]:
    return download_service.get_queue()


@app.post("/api/remote/cancel/{item_id}")
def cancel_remote_download(item_id: str) -> dict[str, Any]:
    return download_service.cancel_download(item_id)


@app.post("/api/remote/retry/{item_id}")
def retry_remote_download(item_id: str) -> dict[str, Any]:
    try:
        return download_service.retry_download(item_id)
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"İndirme yeniden başlatılamadı: {exc}")


@app.post("/api/remote/queue/clear")
def clear_remote_download_queue() -> dict[str, Any]:
    return download_service.clear_finished_jobs()


@app.get("/api/remote/status/{item_id}")
def get_remote_download_status(item_id: str) -> dict[str, Any]:
    return download_service.get_status(item_id)


# --- Özel Kategoriler & Listeler Uç Noktaları ---


@app.get("/api/lists")
def get_custom_lists() -> dict[str, Any]:
    return {"ok": True, "lists": config_service.get_custom_lists()}


@app.post("/api/lists")
def create_custom_list(payload: CustomListCreateRequest) -> dict[str, Any]:
    try:
        created = config_service.create_custom_list(payload.name)
        return {"ok": True, "list": created, "lists": config_service.get_custom_lists()}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@app.delete("/api/lists/{list_id}")
def delete_custom_list(list_id: str) -> dict[str, Any]:
    updated = config_service.delete_custom_list(list_id)
    return {"ok": True, "lists": updated}


@app.post("/api/lists/{list_id}/items")
def update_custom_list_items(list_id: str, payload: CustomListItemsRequest) -> dict[str, Any]:
    try:
        updated_list = config_service.update_custom_list_items(list_id, payload.item_keys)
        return {"ok": True, "list": updated_list, "lists": config_service.get_custom_lists()}
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@app.post("/api/lists/{list_id}/toggle")
def toggle_custom_list_item(list_id: str, payload: CustomListToggleRequest) -> dict[str, Any]:
    try:
        result = config_service.toggle_item_in_custom_list(list_id, payload.item_key)
        return {"ok": True, **result}
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


# --- Yer İmleri (Sayfa Kaydetme) Uç Noktaları ---


@app.get("/api/comics/{comic_id}/bookmarks")
def get_comic_bookmarks(comic_id: str) -> dict[str, Any]:
    return {"ok": True, "bookmarks": config_service.get_bookmarks(comic_id)}


@app.post("/api/comics/{comic_id}/bookmarks/toggle")
def toggle_comic_bookmark(comic_id: str, payload: BookmarkToggleRequest) -> dict[str, Any]:
    try:
        result = config_service.toggle_bookmark(comic_id, payload.page, payload.label)
        return {"ok": True, **result}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@app.delete("/api/comics/{comic_id}/bookmarks/{page}")
def delete_comic_bookmark(comic_id: str, page: int) -> dict[str, Any]:
    updated = config_service.delete_bookmark(comic_id, page)
    return {"ok": True, "bookmarks": updated}


if __name__ == "__main__":
    print("\n" + "=" * 54)
    print("  Çizgi Kütüphane — CBR/CBZ Okuyucu Başlatılıyor")
    print("  Tarayıcınızda açın: http://127.0.0.1:8000")
    print("=" * 54 + "\n")
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=False)
