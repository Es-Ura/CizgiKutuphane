from __future__ import annotations

import hashlib
import io
import json
import re
import time
from typing import Any

try:
    from google import genai  # type: ignore
    from google.genai import types  # type: ignore
except ImportError:
    genai = None
    types = None

try:
    from PIL import Image, ImageOps  # type: ignore
except ImportError:
    Image = None
    ImageOps = None

DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"

FALLBACK_FLASH_MODELS = (
    "gemini-3.5-flash-lite",
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
)

OVERLOAD_USER_MESSAGE = "Servis şu an yoğun, birazdan tekrar dene."
MISSING_MODULE_MESSAGE = "Gerekli çeviri ve otomasyon modülü kurulu değil."
MISSING_KEY_MESSAGE = "Bağlantı anahtarı tanımlı değil. Ayarlar penceresinden ekleyebilirsiniz."
INVALID_KEY_MESSAGE = "Bağlantı anahtarı geçersiz görünüyor. Ayarlardan kontrol edin."
EMPTY_RESPONSE_MESSAGE = "Şu an yanıt alınamadı, lütfen birazdan tekrar dene."


def _is_auth_error(err_text: str) -> bool:
    low = err_text.lower()
    return any(
        tok in low
        for tok in ("api_key", "api key", "401", "403", "unauthenticated", "permission_denied")
    )


def _is_transient_overload_error(err_text: str) -> bool:
    low = err_text.lower()
    return any(
        tok in low
        for tok in (
            "503",
            "unavailable",
            "overloaded",
            "429",
            "resource_exhausted",
            "quota",
            "too many requests",
            "rate limit",
            "504",
            "deadline_exceeded",
            "500",
            "internal",
        )
    )


def _is_model_unavailable_error(err_text: str) -> bool:
    low = err_text.lower()
    return "404" in low or "not_found" in low or "not found" in low


def _build_model_chain(primary_model: str) -> list[str]:
    primary = (primary_model or "").strip() or DEFAULT_GEMINI_MODEL
    chain = [primary]
    for fb in FALLBACK_FLASH_MODELS:
        if fb not in chain:
            chain.append(fb)
    return chain


def _generate_with_retry_and_fallback(
    *,
    api_key: str,
    primary_model: str,
    contents: Any,
    config: Any,
    retry_delay_sec: float = 1.5,
) -> tuple[Any, str]:
    """503/UNAVAILABLE ve 429 yoğunluk hatalarında 1 kez yeniden dener, ardından yedek Flash modellere geçer."""
    client = genai.Client(api_key=api_key)
    models = _build_model_chain(primary_model)
    saw_overload = False

    for idx, candidate_model in enumerate(models):
        # İlk modelde geçici yoğunluk hatası gelirse 1-2 sn bekleyip 1 kez yeniden dene
        max_attempts = 2 if idx == 0 else 1

        for attempt in range(max_attempts):
            try:
                response = client.models.generate_content(
                    model=candidate_model,
                    contents=contents,
                    config=config,
                )
                return response, candidate_model
            except Exception as exc:
                err_text = str(exc)
                if _is_auth_error(err_text):
                    raise ValueError(INVALID_KEY_MESSAGE) from exc

                if _is_transient_overload_error(err_text):
                    saw_overload = True
                    if attempt < max_attempts - 1:
                        time.sleep(retry_delay_sec)
                        continue
                    # Bir sonraki yedek Flash modele geç
                    break

                if _is_model_unavailable_error(err_text):
                    # Bu model aktif değilse beklemeden bir sonraki yedek modele geç
                    break

                # Beklenmeyen diğer geçici hatalarda da yedek modelleri dene
                saw_overload = True
                break

    if saw_overload:
        raise RuntimeError(OVERLOAD_USER_MESSAGE)
    raise RuntimeError(OVERLOAD_USER_MESSAGE)

SYSTEM_INSTRUCTION = """Sen uzman, yardımsever bir çizgi roman rehberisin.
Görevin: Kullanıcının sorduğu veya açık olan çizgi roman sayfasında yer alan karakter(ler) hakkında Türkçe, kısa, akıcı ve KESİNLİKLE SPOILER İÇERMEYEN bir tanıtım özeti sunmak.

Kurallar:
1. Sadece Türkçe yanıt ver.
2. Büyük hikâye sürprizlerini, ölümleri, ihanetleri veya serinin sonunu kesinlikle açıklama (spoiler verme).
3. Yanıtı şu temiz yapıda tut (kısa ve okunabilir olsun, toplamda 120-200 kelimeyi aşma):
   - **Karakter:** (Adı ve varsa bilinen lakabı/kod adı)
   - **Evren / Yayıncı:** (Örn. DC Comics, Marvel, Image Comics, Bağımsız vb.)
   - **Kimdir?** (2-3 cümlelik, spoilersız temel arka plan)
   - **Öne Çıkan Özellikler / Güçler:** (Kısa maddeler halinde)
4. Eğer sayfada birden fazla karakter varsa ve kullanıcı belirli bir karakteri tarif etmediyse, en belirgin 2-3 karakteri kısa kısa tanıt ve kullanıcının "sağ üstteki kırmızı pelerinli karakter" gibi konum vererek tek bir karakteri sorabileceğini belirt.
5. Görselden veya sorudan karakteri kesin tanıyamıyorsan uydurma; tahminini dürüstçe belirt ve kullanıcıdan karakter adını ya da seri bilgisini paylaşmasını iste.
"""


def is_genai_installed() -> bool:
    return genai is not None and types is not None


def _prepare_image_for_ai(image_bytes: bytes, mime_type: str) -> tuple[bytes, str]:
    """Büyük çizgi roman sayfalarını yapay zekaya göndermeden önce optimize eder."""
    if Image is None:
        return image_bytes, mime_type

    try:
        with Image.open(io.BytesIO(image_bytes)) as img:
            if ImageOps is not None:
                img = ImageOps.exif_transpose(img)
            if img.mode != "RGB":
                img = img.convert("RGB")
            max_dim = 1600
            if max(img.size) > max_dim:
                img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
            buf = io.BytesIO()
            img.save(buf, format="JPEG", quality=85, optimize=True)
            return buf.getvalue(), "image/jpeg"
    except Exception:
        return image_bytes, mime_type


def identify_character(
    *,
    api_key: str,
    model: str = DEFAULT_GEMINI_MODEL,
    query: str = "",
    comic_title: str = "",
    image_bytes: bytes | None = None,
    image_mime: str | None = None,
) -> dict[str, str]:
    if not is_genai_installed():
        raise RuntimeError(MISSING_MODULE_MESSAGE)

    cleaned_key = api_key.strip()
    if not cleaned_key:
        raise ValueError(MISSING_KEY_MESSAGE)

    cleaned_query = query.strip()
    if not cleaned_query and not image_bytes:
        raise ValueError("Lütfen bir karakter adı yazın veya açık sayfanın görüntüsünü gönderin.")

    parts: list[object] = []

    if image_bytes:
        prepared_bytes, prepared_mime = _prepare_image_for_ai(
            image_bytes, image_mime or "image/jpeg"
        )
        parts.append(
            types.Part.from_bytes(data=prepared_bytes, mime_type=prepared_mime)
        )

    prompt_lines: list[str] = []
    if comic_title.strip():
        prompt_lines.append(f"Okunan çizgi roman dosya adı (ipucu): {comic_title.strip()}")

    if cleaned_query and image_bytes:
        prompt_lines.append(
            f"Kullanıcının bu sayfa hakkındaki sorusu / sorduğu karakter: {cleaned_query}"
        )
    elif cleaned_query:
        prompt_lines.append(
            f"Kullanıcının merak ettiği karakter: {cleaned_query}. Bu karakteri spoiler vermeden kısaca tanıt."
        )
    else:
        prompt_lines.append(
            "Bu çizgi roman sayfasındaki öne çıkan karakter(ler)i tanı ve spoiler vermeden kısaca özetle."
        )

    parts.append("\n".join(prompt_lines))

    effective_model = (model or "").strip() or DEFAULT_GEMINI_MODEL

    response, used_model = _generate_with_retry_and_fallback(
        api_key=cleaned_key,
        primary_model=effective_model,
        contents=parts,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            temperature=0.4,
        ),
    )

    text = (getattr(response, "text", None) or "").strip()
    if not text:
        raise RuntimeError(EMPTY_RESPONSE_MESSAGE)

    return {
        "answer": text,
        "model": used_model,
    }


HEX_COLOR_RE = re.compile(r"^#[0-9a-fA-F]{6}$")

THEME_COLOR_INSTRUCTION = """Sen bir çizgi roman sanat yönetmenisin.
Verilen çizgi roman veya seri adının hangi karaktere, ekibe ya da atmosfere ait olduğunu belirle.
Koyu temalı (#0e0e10) bir arka planda çok hafif ve zarif bir radyal parlama (ambient glow) oluşturmak için bu karaktere/seriye en yakışan 1 ana (primary) ve 1 ikincil (secondary) sinematik hex renk kodu seç.

Örnekler:
- Hulk: {"primary": "#1f7a3f", "secondary": "#14532d"}
- Fantastic Four: {"primary": "#1d4ed8", "secondary": "#38bdf8"}
- Spider-Man: {"primary": "#b91c1c", "secondary": "#1d4ed8"}
- Iron Man: {"primary": "#b91c1c", "secondary": "#ca8a04"}
- Thor: {"primary": "#38bdf8", "secondary": "#cbd5e1"}
- Ultron: {"primary": "#991b1b", "secondary": "#94a3b8"}
- Batman: {"primary": "#1e3a5f", "secondary": "#64748b"}

Kurallar:
- Sadece geçerli bir JSON nesnesi döndür: {"primary": "#RRGGBB", "secondary": "#RRGGBB"}
- Çok karanlık (#000000 gibi görünmez) renkler seçme; koyu arka plan üzerinde düşük opaklıkta zarifçe fark edilecek zengin, olgun tonlar seç.
- Başka hiçbir açıklama yazma.
"""


def generate_theme_colors(
    *,
    api_key: str,
    model: str = DEFAULT_GEMINI_MODEL,
    title: str = "",
) -> dict[str, str] | None:
    """Yalnızca çizgi roman/seri adına göre 1 ana ve 1 ikincil hex renk kodu üretir."""
    cleaned_key = api_key.strip()
    cleaned_title = title.strip()
    if not is_genai_installed() or not cleaned_key or not cleaned_title:
        return None

    effective_model = (model or "").strip() or DEFAULT_GEMINI_MODEL

    try:
        client = genai.Client(api_key=cleaned_key)
        response = client.models.generate_content(
            model=effective_model,
            contents=f"Çizgi roman / seri adı: {cleaned_title}",
            config=types.GenerateContentConfig(
                system_instruction=THEME_COLOR_INSTRUCTION,
                response_mime_type="application/json",
                temperature=0.2,
            ),
        )
    except Exception:
        return None

    raw_text = (getattr(response, "text", None) or "").strip()
    if not raw_text:
        return None

    primary = ""
    secondary = ""

    # JSON ayrıştır (olası kod bloğu işaretlerini temizle)
    cleaned_json = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_text, flags=re.IGNORECASE).strip()
    try:
        parsed = json.loads(cleaned_json)
        if isinstance(parsed, dict):
            primary = str(parsed.get("primary", "")).strip()
            secondary = str(parsed.get("secondary", "")).strip()
    except json.JSONDecodeError:
        matches = re.findall(r"#[0-9a-fA-F]{6}", raw_text)
        if len(matches) >= 2:
            primary, secondary = matches[0], matches[1]
        elif len(matches) == 1:
            primary = secondary = matches[0]

    if not HEX_COLOR_RE.match(primary):
        return None
    if not HEX_COLOR_RE.match(secondary):
        secondary = primary

    return {
        "primary": primary.lower(),
        "secondary": secondary.lower(),
        "model": effective_model,
    }


CATEGORY_NORMALIZATION_MAP = {
    "marvel": "Marvel",
    "marvel comics": "Marvel",
    "dc": "DC",
    "dc comics": "DC",
    "manga": "Manga",
    "bağımsız": "Bağımsız",
    "bagimsiz": "Bağımsız",
    "bağimsiz": "Bağımsız",
    "indie": "Bağımsız",
    "independent": "Bağımsız",
    "image": "Bağımsız",
    "image comics": "Bağımsız",
    "dark horse": "Bağımsız",
    "vertigo": "Bağımsız",
    "diğer": "Bağımsız",
    "diger": "Bağımsız",
    "kitap": "Kitap",
    "book": "Kitap",
    "roman": "Kitap",
    "novel": "Kitap",
    "edebiyat": "Kitap",
    "literature": "Kitap",
    "epub": "Kitap",
}


def normalize_category_label(raw: str) -> str | None:
    cleaned = str(raw or "").strip()
    if not cleaned:
        return None
    lowered = cleaned.replace("İ", "i").replace("I", "i").lower()
    if lowered in CATEGORY_NORMALIZATION_MAP:
        return CATEGORY_NORMALIZATION_MAP[lowered]
    if "marvel" in lowered:
        return "Marvel"
    if lowered == "dc" or "dc comics" in lowered:
        return "DC"
    if "manga" in lowered:
        return "Manga"
    if "kitap" in lowered or "book" in lowered or "roman" in lowered or "novel" in lowered:
        return "Kitap"
    if "bağ" in lowered or "bagimsiz" in lowered or "indie" in lowered:
        return "Bağımsız"
    return None


CATEGORY_CLASSIFICATION_INSTRUCTION = """Sen uzman bir çizgi roman, manga ve kitap arşivcisisin.
Görevin: Verilen eser listesini yalnızca şu 5 sabit kategoriden birine sınıflandırmak:
- "Marvel" (Marvel Comics evreni, Avengers, X-Men, Spider-Man, Fantastic Four, Hulk, Iron Man, Thor, Daredevil, Deadpool, Dark Reign, Secret Invasion, Civil War vb.)
- "DC" (DC Comics evreni, Batman, Superman, Wonder Woman, Justice League, Flash, Green Lantern, Watchmen, Aquaman, Nightwing vb.)
- "Manga" (Japon mangaları ve manga/manhwa serileri: Berserk, One Piece, Naruto, Vagabond, Monster, Attack on Titan, Chainsaw Man vb.)
- "Bağımsız" (Image Comics, Dark Horse, Vertigo, IDW, Boom! Studios, Spawn, Invincible, Saga, Hellboy, Walking Dead, Sandman/Vertigo, Türk çizgi romanları, Avrupa BD ve diğer çizgi romanlar)
- "Kitap" (Romanlar, edebiyat, kurgu/kurgu dışı kitaplar, felsefe/tarih/bilim incelemeleri, ders/teknik kitaplar ve çizgi roman dışı .epub / .pdf eserler)

Kurallar:
1. Girdi olarak {"key": "...", "title": "...", "format": "..."} nesnelerinden oluşan bir JSON dizisi alacaksın.
2. Yalnızca {"<key>": "<kategori>"} biçiminde geçerli bir JSON nesnesi döndür.
3. Kategori değerleri KESİNLİKLE sadece şu 5 metinden biri olmalı: "Marvel", "DC", "Manga", "Bağımsız", "Kitap".
4. Dosya formatı "EPUB" ise veya başlık açıkça bir roman/kitap/inceleme ise "Kitap" seç; çizgi roman olup yayıncısından emin olmadığın durumlarda "Bağımsız" seç. Başka hiçbir açıklama yazma.
"""


def classify_series_categories(
    *,
    api_key: str,
    model: str = DEFAULT_GEMINI_MODEL,
    items: list[dict[str, str]],
    batch_size: int = 25,
) -> dict[str, str]:
    """Birden fazla seri/çizgi romanı yalnızca adlarına göre toplu olarak sınıflandırır."""
    cleaned_key = api_key.strip()
    if not is_genai_installed() or not cleaned_key or not items:
        return {}

    effective_model = (model or "").strip() or DEFAULT_GEMINI_MODEL
    results: dict[str, str] = {}

    try:
        client = genai.Client(api_key=cleaned_key)
    except Exception:
        return {}

    for start in range(0, len(items), batch_size):
        chunk = [
            {
                "key": str(it["key"]),
                "title": str(it["title"]).strip(),
                "format": str(it.get("format", "")).strip(),
            }
            for it in items[start : start + batch_size]
            if it.get("key") and str(it.get("title", "")).strip()
        ]
        if not chunk:
            continue

        valid_keys = {it["key"] for it in chunk}
        prompt = json.dumps(chunk, ensure_ascii=False)

        try:
            response = client.models.generate_content(
                model=effective_model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=CATEGORY_CLASSIFICATION_INSTRUCTION,
                    response_mime_type="application/json",
                    temperature=0.1,
                ),
            )
        except Exception:
            continue

        raw_text = (getattr(response, "text", None) or "").strip()
        if not raw_text:
            continue

        cleaned_json = re.sub(
            r"^```(?:json)?\s*|\s*```$", "", raw_text, flags=re.IGNORECASE
        ).strip()
        try:
            parsed = json.loads(cleaned_json)
        except json.JSONDecodeError:
            continue

        if isinstance(parsed, dict):
            for k, v in parsed.items():
                if k in valid_keys:
                    normalized = normalize_category_label(str(v))
                    if normalized:
                        results[k] = normalized

    return results


READING_ORDER_INSTRUCTION = """Sen uzman bir çizgi roman kronoloji ve okuma rehberi editörüsün.
Görevin: Sana JSON listesi olarak verilen yerel çizgi roman arşivindeki dosyaları analiz edip, gerçek kronolojik / yayın okuma sırasına göre düzenli okuma sıraları (eventler, hikâye arkları veya kullanıcının özel isteğine uygun sıralar) oluşturmak.

Kesin Kurallar:
1. SADECE sana verilen katalogdaki geçerli "id" değerlerini kullan. Listede olmayan hiçbir çizgi romanı veya ID'yi uydurma.
2. Yanıtı KESİNLİKLE sadece aşağıdaki geçerli JSON biçiminde döndür (başka açıklama veya markdown yazma):
{
  "orders": [
    {
      "title": "Event veya Okuma Sırası Başlığı (kısa ve net)",
      "description": "Spoilersız 1-2 cümlelik Türkçe özet",
      "items": [
        {
          "comic_id": "katalogdaki_tam_id",
          "note": "Kısa Türkçe not (ör: Giriş, Ana hikaye, Opsiyonel tie-in, Final)",
          "is_optional": false
        }
      ]
    }
  ]
}
3. Otomatik analiz modunda:
   - Birbiriyle bağlantılı çizgi romanları ait oldukları büyük event veya hikâye arkları altında grupla (ör. Dark Reign, Secret Wars, Age of Ultron, Infinity, Civil War, karakter arkları vb.).
   - Her grubun içindeki sayıları doğru kronolojik/yayın okuma sırasına diz.
   - Ana hikâyeyi ilerleten temel sayılar için "is_optional": false, yan hikâye/tie-in sayıları için "is_optional": true işaretle.
   - Her grupta en az 2 sayı olmasına özen göster (arşiv çok küçükse tekil önemli arklar da olabilir).
4. Özel kullanıcı isteği (custom_query) verilmişse:
   - Yalnızca kullanıcının isteğine uyan katalogdaki çizgi romanları seçip 1 adet odaklanmış, net okuma sırası oluştur.
5. Tüm açıklama ve notlar Türkçe ve spoilersız olsun.
"""


def generate_ai_reading_orders(
    *,
    api_key: str,
    model: str = DEFAULT_GEMINI_MODEL,
    comics_catalog: list[dict[str, str]],
    custom_query: str = "",
) -> list[dict[str, Any]]:
    """Kütüphanedeki çizgi roman listesinden Gemini ile okuma sıraları üretir."""
    if not is_genai_installed():
        raise RuntimeError(MISSING_MODULE_MESSAGE)

    cleaned_key = api_key.strip()
    if not cleaned_key:
        raise ValueError(MISSING_KEY_MESSAGE)

    if not comics_catalog:
        raise ValueError("Okuma sırası oluşturmak için kütüphanede eser bulunamadı.")

    effective_model = (model or "").strip() or DEFAULT_GEMINI_MODEL
    valid_ids = {str(item["id"]) for item in comics_catalog if item.get("id")}
    cleaned_query = custom_query.strip()

    user_payload: dict[str, Any] = {
        "mode": "custom" if cleaned_query else "auto_events",
        "comics": comics_catalog,
    }
    if cleaned_query:
        user_payload["custom_query"] = cleaned_query

    response, used_model = _generate_with_retry_and_fallback(
        api_key=cleaned_key,
        primary_model=effective_model,
        contents=json.dumps(user_payload, ensure_ascii=False),
        config=types.GenerateContentConfig(
            system_instruction=READING_ORDER_INSTRUCTION,
            response_mime_type="application/json",
            temperature=0.2,
        ),
    )

    raw_text = (getattr(response, "text", None) or "").strip()
    if not raw_text:
        raise RuntimeError(EMPTY_RESPONSE_MESSAGE)

    cleaned_json = re.sub(
        r"^```(?:json)?\s*|\s*```$", "", raw_text, flags=re.IGNORECASE
    ).strip()

    try:
        parsed = json.loads(cleaned_json)
    except json.JSONDecodeError as exc:
        raise RuntimeError(EMPTY_RESPONSE_MESSAGE) from exc

    raw_orders = parsed.get("orders") if isinstance(parsed, dict) else parsed
    if not isinstance(raw_orders, list):
        raise RuntimeError(EMPTY_RESPONSE_MESSAGE)

    now = time.time()
    validated_orders: list[dict[str, Any]] = []

    for idx, entry in enumerate(raw_orders):
        if not isinstance(entry, dict):
            continue
        title = str(entry.get("title", "")).strip()
        if not title:
            continue
        description = str(entry.get("description", "")).strip()
        raw_items = entry.get("items")
        if not isinstance(raw_items, list):
            continue

        seen_ids: set[str] = set()
        clean_items: list[dict[str, Any]] = []
        for raw_item in raw_items:
            if not isinstance(raw_item, dict):
                continue
            cid = str(raw_item.get("comic_id", "")).strip()
            if not cid or cid not in valid_ids or cid in seen_ids:
                continue
            seen_ids.add(cid)
            is_opt = bool(raw_item.get("is_optional", False))
            note = str(raw_item.get("note", "")).strip()
            if not note:
                note = "Opsiyonel tie-in" if is_opt else "Ana hikâye"
            clean_items.append(
                {
                    "comic_id": cid,
                    "order": len(clean_items) + 1,
                    "note": note,
                    "is_optional": is_opt,
                }
            )

        if not clean_items:
            continue

        id_seed = f"{title.lower()}|{cleaned_query.lower()}|{idx}|{int(now) if cleaned_query else 0}"
        order_id = hashlib.sha1(id_seed.encode("utf-8")).hexdigest()[:14]

        validated_orders.append(
            {
                "id": order_id,
                "title": title,
                "description": description,
                "custom_query": cleaned_query,
                "model": effective_model,
                "created_at": now,
                "items": clean_items,
            }
        )

    if not validated_orders:
        raise ValueError(
            "Kütüphanedeki dosyalarla eşleşen bir okuma sırası oluşturulamadı. Farklı bir istek deneyebilirsiniz."
        )

    return validated_orders


PREREQUISITES_INSTRUCTION = """Sen uzman ve spoiler vermeyen bir çizgi roman okuma rehberisin.
Görevin: Kullanıcının okumak istediği hedef çizgi roman/seri için "Öncesinde Ne Okumalı?" rehberi hazırlamak.

Sana JSON olarak:
- "target_title": Okunacak çizgi romanın veya serinin adı
- "library": Kullanıcının kütüphanesinde bulunan DİĞER seri/çizgi romanların listesi (her öğede "id" ve "title" bulunur)
verilecek.

Kesin Kurallar:
1. Yanıtı SADECE aşağıdaki geçerli JSON biçiminde döndür (başka açıklama veya markdown yazma):
{
  "summary": "Bu hikâyeye başlamadan önce genel durum hakkında 1 cümlelik spoilersız Türkçe not.",
  "in_library": [
    {
      "id": "library_listesindeki_tam_id",
      "priority": "Zorunlu / Önerilen",
      "reason": "Bunu neden önce okuması gerektiğini anlatan 1 cümlelik spoilersız Türkçe açıklama."
    }
  ],
  "missing": [
    {
      "title": "Kütüphanede bulunmayan ama faydalı olacak çizgi roman / event adı",
      "reason": "Bunu neden okumanın faydalı olacağını anlatan 1 cümlelik spoilersız Türkçe açıklama."
    }
  ]
}
2. "in_library" bölümünde SADECE sana verilen "library" listesindeki geçerli "id" değerlerini kullan. Kütüphanede olmayan hiçbir ID uydurma. İlgili öncül yoksa boş liste [] döndür.
3. "priority" alanı yalnızca şu iki değerden biri olsun: "Zorunlu / Önerilen" veya "Ek Bilgi / Bonus".
4. "in_library" içinde en alakalı en fazla 5, "missing" içinde en faydalı en fazla 5 öneri ver (sıralama okunması gereken kronolojik sıraya göre olsun).
5. Eğer hedef çizgi roman tamamen bağımsız başlangıç noktasıysa bunu "summary" içinde kısaca belirt.
6. Tüm metinler akıcı Türkçe ve KESİNLİKLE spoilersız olsun.
"""


def _normalize_priority(raw: str) -> str:
    lowered = str(raw or "").strip().lower()
    if "bonus" in lowered or "ek" in lowered or "opsiyonel" in lowered:
        return "Ek Bilgi / Bonus"
    return "Zorunlu / Önerilen"


def generate_prerequisites(
    *,
    api_key: str,
    model: str = DEFAULT_GEMINI_MODEL,
    target_title: str,
    library_catalog: list[dict[str, str]],
) -> dict[str, Any]:
    """Seçilen çizgi roman/seri için kütüphanedeki ve dışarıdaki ön okuma önerilerini üretir."""
    if not is_genai_installed():
        raise RuntimeError(MISSING_MODULE_MESSAGE)

    cleaned_key = api_key.strip()
    if not cleaned_key:
        raise ValueError(MISSING_KEY_MESSAGE)

    cleaned_title = target_title.strip()
    if not cleaned_title:
        raise ValueError("Ön okuma rehberi için eser başlığı gerekli.")

    effective_model = (model or "").strip() or DEFAULT_GEMINI_MODEL
    valid_ids = {str(item["id"]) for item in library_catalog if item.get("id")}

    user_payload = {
        "target_title": cleaned_title,
        "library": [
            {"id": str(item["id"]), "title": str(item["title"])}
            for item in library_catalog
            if item.get("id") and item.get("title")
        ],
    }

    response, used_model = _generate_with_retry_and_fallback(
        api_key=cleaned_key,
        primary_model=effective_model,
        contents=json.dumps(user_payload, ensure_ascii=False),
        config=types.GenerateContentConfig(
            system_instruction=PREREQUISITES_INSTRUCTION,
            response_mime_type="application/json",
            temperature=0.25,
        ),
    )

    raw_text = (getattr(response, "text", None) or "").strip()
    if not raw_text:
        raise RuntimeError(EMPTY_RESPONSE_MESSAGE)

    cleaned_json = re.sub(
        r"^```(?:json)?\s*|\s*```$", "", raw_text, flags=re.IGNORECASE
    ).strip()
    try:
        parsed = json.loads(cleaned_json)
    except json.JSONDecodeError as exc:
        raise RuntimeError(EMPTY_RESPONSE_MESSAGE) from exc

    if not isinstance(parsed, dict):
        raise RuntimeError(EMPTY_RESPONSE_MESSAGE)

    summary = str(parsed.get("summary", "")).strip()

    clean_in_library: list[dict[str, str]] = []
    seen_ids: set[str] = set()
    raw_in_lib = parsed.get("in_library")
    if isinstance(raw_in_lib, list):
        for entry in raw_in_lib:
            if not isinstance(entry, dict):
                continue
            eid = str(entry.get("id", "")).strip()
            if not eid or eid not in valid_ids or eid in seen_ids:
                continue
            seen_ids.add(eid)
            reason = str(entry.get("reason", "")).strip()
            clean_in_library.append(
                {
                    "id": eid,
                    "priority": _normalize_priority(str(entry.get("priority", ""))),
                    "reason": reason or "Hikâyenin öncesini anlamak için önerilir.",
                }
            )

    clean_missing: list[dict[str, str]] = []
    seen_missing: set[str] = set()
    raw_missing = parsed.get("missing")
    if isinstance(raw_missing, list):
        for entry in raw_missing:
            if not isinstance(entry, dict):
                continue
            m_title = str(entry.get("title", "")).strip()
            if not m_title:
                continue
            m_key = m_title.lower()
            if m_key in seen_missing:
                continue
            seen_missing.add(m_key)
            reason = str(entry.get("reason", "")).strip()
            clean_missing.append(
                {
                    "title": m_title,
                    "reason": reason or "Hikâyeye bağlam kazandırmak için faydalı.",
                }
            )

    return {
        "target_title": cleaned_title,
        "summary": summary,
        "in_library": clean_in_library,
        "missing": clean_missing,
        "model": effective_model,
    }


TEXT_TRANSLATE_INSTRUCTION = """Sen uzman bir edebiyat ve çizgi roman çevirmenisin.
Görevin: Kullanıcının okuduğu metinden seçtiği bir kelimeyi veya ifadeyi, içinde geçtiği cümledeki bağlama göre doğru, doğal ve kısa bir şekilde Türkçeye çevirmek.

Kurallar:
1. Yanıtı SADECE aşağıdaki geçerli JSON biçiminde döndür (başka açıklama veya markdown yazma):
{
  "translation": "Seçilen kelimenin/ifadenin bu cümledeki bağlama göre en doğal Türkçe karşılığı",
  "sentence_translation": "Eğer seçilen metin kısa bir kelime/ifade ise, içinde geçtiği cümlenin akıcı Türkçe çevirisi (tam cümle seçildiyse boş string \"\" bırak)",
  "idiom_note": "Varsa deyim, argo veya kalıp ifade açıklaması (yoksa boş string \"\" bırak)",
  "grammar_note": "1 kısa cümlelik dilbilgisi, zaman veya ton/nüans notu"
}
2. Kısa, öz, net ve tamamen Türkçe yaz.
"""

IMAGE_TRANSLATE_INSTRUCTION = """Sen uzman bir çizgi roman çevirmenisin.
Görevin: Sana gönderilen çizgi roman sayfası veya kesilmiş konuşma balonu görselindeki yabancı dildeki metinleri (konuşma balonları, anlatıcı kutuları, önemli ses efektleri/yazılar) okuma sırasına göre doğal ve bağlama uygun Türkçeye çevirmek.

Kurallar:
1. Yanıtı SADECE aşağıdaki geçerli JSON biçiminde döndür (başka açıklama veya markdown yazma):
{
  "summary": "Görseldeki diyaloğun/metnin çok kısa 1 cümlelik bağlamı (opsiyonel)",
  "items": [
    {
      "original": "Görseldeki orijinal metin",
      "translation": "Bağlama göre doğal Türkçe çevirisi",
      "note": "Varsa deyim/argo/ton notu (yoksa boş string \"\" bırak)"
    }
  ]
}
2. Okunabilir metin yoksa "items": [] ve "summary": "Seçilen alanda okunabilir metin bulunamadı." döndür.
3. Çeviriler çizgi roman diline uygun, akıcı ve doğal Türkçe olsun.
"""


def _crop_and_prepare_image(
    image_bytes: bytes,
    mime_type: str,
    crop: dict[str, float] | None = None,
) -> tuple[bytes, str]:
    """İstenirse normalize (0..1) dikdörtgeni keser ve Gemini Vision için optimize eder."""
    if Image is None:
        return image_bytes, mime_type

    try:
        with Image.open(io.BytesIO(image_bytes)) as img:
            if ImageOps is not None:
                img = ImageOps.exif_transpose(img)
            if img.mode != "RGB":
                img = img.convert("RGB")

            if crop:
                width, height = img.size
                x = max(0.0, min(1.0, float(crop.get("x", 0.0))))
                y = max(0.0, min(1.0, float(crop.get("y", 0.0))))
                w = max(0.02, min(1.0 - x, float(crop.get("w", 1.0))))
                h = max(0.02, min(1.0 - y, float(crop.get("h", 1.0))))
                left = int(round(x * width))
                top = int(round(y * height))
                right = max(left + 16, int(round((x + w) * width)))
                bottom = max(top + 16, int(round((y + h) * height)))
                img = img.crop((left, top, min(width, right), min(height, bottom)))

            max_dim = 1600
            if max(img.size) > max_dim:
                img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)

            buf = io.BytesIO()
            img.save(buf, format="JPEG", quality=88, optimize=True)
            return buf.getvalue(), "image/jpeg"
    except Exception:
        return image_bytes, mime_type


def translate_contextual_text(
    *,
    api_key: str,
    model: str = DEFAULT_GEMINI_MODEL,
    selected_text: str,
    context_sentence: str = "",
) -> dict[str, Any]:
    """Seçilen kelime/ifadeyi içinde geçtiği cümle bağlamına göre Türkçeye çevirir."""
    if not is_genai_installed():
        raise RuntimeError(MISSING_MODULE_MESSAGE)

    cleaned_key = api_key.strip()
    if not cleaned_key:
        raise ValueError(MISSING_KEY_MESSAGE)

    cleaned_selected = selected_text.strip()
    if not cleaned_selected:
        raise ValueError("Çevirmek için bir kelime veya ifade seçin.")

    cleaned_context = context_sentence.strip()
    effective_model = (model or "").strip() or DEFAULT_GEMINI_MODEL

    payload = {
        "selected_text": cleaned_selected[:800],
        "context_sentence": cleaned_context[:1600],
    }

    response, used_model = _generate_with_retry_and_fallback(
        api_key=cleaned_key,
        primary_model=effective_model,
        contents=json.dumps(payload, ensure_ascii=False),
        config=types.GenerateContentConfig(
            system_instruction=TEXT_TRANSLATE_INSTRUCTION,
            response_mime_type="application/json",
            temperature=0.2,
        ),
    )

    raw_text = (getattr(response, "text", None) or "").strip()
    if not raw_text:
        raise RuntimeError(EMPTY_RESPONSE_MESSAGE)

    cleaned_json = re.sub(
        r"^```(?:json)?\s*|\s*```$", "", raw_text, flags=re.IGNORECASE
    ).strip()
    try:
        parsed = json.loads(cleaned_json)
    except json.JSONDecodeError as exc:
        raise RuntimeError(EMPTY_RESPONSE_MESSAGE) from exc

    if not isinstance(parsed, dict):
        raise RuntimeError(EMPTY_RESPONSE_MESSAGE)

    return {
        "mode": "text",
        "selected_text": cleaned_selected,
        "translation": str(parsed.get("translation", "")).strip(),
        "sentence_translation": str(parsed.get("sentence_translation", "")).strip(),
        "idiom_note": str(parsed.get("idiom_note", "")).strip(),
        "grammar_note": str(parsed.get("grammar_note", "")).strip(),
        "model": used_model,
    }


def translate_comic_image(
    *,
    api_key: str,
    model: str = DEFAULT_GEMINI_MODEL,
    image_bytes: bytes,
    image_mime: str = "image/jpeg",
    crop: dict[str, float] | None = None,
    comic_title: str = "",
) -> dict[str, Any]:
    """Çizgi roman sayfası veya kesilen konuşma balonu görselini Türkçeye çevirir."""
    if not is_genai_installed():
        raise RuntimeError(MISSING_MODULE_MESSAGE)

    cleaned_key = api_key.strip()
    if not cleaned_key:
        raise ValueError(MISSING_KEY_MESSAGE)

    effective_model = (model or "").strip() or DEFAULT_GEMINI_MODEL
    prepared_bytes, prepared_mime = _crop_and_prepare_image(image_bytes, image_mime, crop=crop)

    prompt = (
        "Bu kesilmiş çizgi roman konuşma balonundaki metni bağlama göre doğal Türkçeye çevir."
        if crop
        else "Bu çizgi roman sayfasındaki konuşma balonlarını ve metinleri okuma sırasına göre doğal Türkçeye çevir."
    )
    if comic_title.strip():
        prompt = f"Çizgi roman: {comic_title.strip()}\n{prompt}"

    parts = [
        types.Part.from_bytes(data=prepared_bytes, mime_type=prepared_mime),
        prompt,
    ]

    response, used_model = _generate_with_retry_and_fallback(
        api_key=cleaned_key,
        primary_model=effective_model,
        contents=parts,
        config=types.GenerateContentConfig(
            system_instruction=IMAGE_TRANSLATE_INSTRUCTION,
            response_mime_type="application/json",
            temperature=0.2,
        ),
    )

    raw_text = (getattr(response, "text", None) or "").strip()
    if not raw_text:
        raise RuntimeError(EMPTY_RESPONSE_MESSAGE)

    cleaned_json = re.sub(
        r"^```(?:json)?\s*|\s*```$", "", raw_text, flags=re.IGNORECASE
    ).strip()
    try:
        parsed = json.loads(cleaned_json)
    except json.JSONDecodeError as exc:
        raise RuntimeError(EMPTY_RESPONSE_MESSAGE) from exc

    if not isinstance(parsed, dict):
        raise RuntimeError(EMPTY_RESPONSE_MESSAGE)

    clean_items: list[dict[str, str]] = []
    raw_items = parsed.get("items")
    if isinstance(raw_items, list):
        for item in raw_items:
            if not isinstance(item, dict):
                continue
            orig = str(item.get("original", "")).strip()
            trans = str(item.get("translation", "")).strip()
            note = str(item.get("note", "")).strip()
            if orig or trans:
                clean_items.append({"original": orig, "translation": trans, "note": note})

    return {
        "mode": "image",
        "cropped": bool(crop),
        "summary": str(parsed.get("summary", "")).strip(),
        "items": clean_items,
        "model": used_model,
    }
