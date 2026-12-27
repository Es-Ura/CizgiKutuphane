from __future__ import annotations

import ctypes
import socket
import sys
import threading
import time
import urllib.error
import urllib.request

import uvicorn

try:
    import webview
except ImportError:
    print(
        "Hata: 'pywebview' kütüphanesi kurulu değil.\n"
        "Kurmak için şu komutu çalıştırın:\n"
        "  py -m pip install pywebview",
        file=sys.stderr,
    )
    sys.exit(1)

from app import app as fastapi_app

HOST = "127.0.0.1"
DEFAULT_PORT = 8000
WINDOW_TITLE = "Çizgi Kütüphane — CBR / CBZ Okuyucu"
WINDOW_WIDTH = 1280
WINDOW_HEIGHT = 800


def _pick_port(preferred_port: int = DEFAULT_PORT) -> int:
    """Önce 8000 portunu dener; meşgulse boş bir yerel port seçer."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        try:
            sock.bind((HOST, preferred_port))
            return preferred_port
        except OSError:
            pass

    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind((HOST, 0))
        return int(sock.getsockname()[1])


def _wait_for_server(url: str, thread: threading.Thread, timeout: float = 10.0) -> bool:
    """FastAPI sunucusu istek kabul edene kadar kısa süre bekler."""
    deadline = time.monotonic() + timeout
    status_url = f"{url}/api/status"

    while time.monotonic() < deadline:
        if not thread.is_alive():
            return False
        try:
            with urllib.request.urlopen(status_url, timeout=0.5) as resp:
                if resp.status == 200:
                    return True
        except (urllib.error.URLError, OSError):
            time.sleep(0.1)
    return False


class DesktopApi:
    """Arayüzden (JS) yerel pencere işlemlerini tetiklemek için köprü."""

    def __init__(self) -> None:
        self._window: webview.Window | None = None
        self._is_fullscreen: bool = False

    def _bind_window(self, window: webview.Window) -> None:
        self._window = window
        self._is_fullscreen = bool(getattr(window, "fullscreen", False))

    def is_fullscreen(self) -> bool:
        return self._is_fullscreen

    def set_fullscreen(self, enabled: bool) -> bool:
        if self._window is None:
            return False
        target = bool(enabled)
        if target != self._is_fullscreen:
            self._window.toggle_fullscreen()
            self._is_fullscreen = target
        return self._is_fullscreen

    def exit_fullscreen(self) -> bool:
        return self.set_fullscreen(False)

    def toggle_fullscreen(self) -> bool:
        return self.set_fullscreen(not self.is_fullscreen())


def main() -> None:
    port = _pick_port(DEFAULT_PORT)
    url = f"http://{HOST}:{port}"

    # log_config=None: PyInstaller --windowed (.exe) modunda konsol olmadığında
    # Uvicorn'un isatty() hatası vermesini önler.
    config = uvicorn.Config(
        fastapi_app,
        host=HOST,
        port=port,
        log_config=None,
        access_log=False,
    )
    server = uvicorn.Server(config)
    # Arka plan iş parçacığında çalıştırıldığı için sinyal yakalayıcıyı devre dışı bırak
    server.install_signal_handlers = lambda: None  # type: ignore[method-assign]

    server_thread = threading.Thread(
        target=server.run,
        name="cizgi-kutuphane-server",
        daemon=True,
    )
    server_thread.start()

    if not _wait_for_server(url, server_thread, timeout=10.0):
        server.should_exit = True
        server_thread.join(timeout=2.0)
        if sys.stderr:
            print(f"Hata: Yerel sunucu {url} adresinde başlatılamadı.", file=sys.stderr)
        sys.exit(1)

    if sys.platform == "win32":
        try:
            ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("CizgiKutuphane.App")
        except Exception:
            pass

    api = DesktopApi()
    window = webview.create_window(
        title=WINDOW_TITLE,
        url=url,
        js_api=api,
        width=WINDOW_WIDTH,
        height=WINDOW_HEIGHT,
        min_size=(960, 620),
        resizable=True,
        background_color="#0e0e10",
    )
    api._bind_window(window)

    try:
        webview.start(debug=False)
    finally:
        # Pencere kapatıldığında arka plandaki FastAPI/Uvicorn sunucusunu temizce kapat
        server.should_exit = True
        server_thread.join(timeout=3.0)


if __name__ == "__main__":
    main()
