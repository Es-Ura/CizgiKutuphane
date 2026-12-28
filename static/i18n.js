(() => {
  "use strict";

  const DICT = {
    tr: {
      appTitle: "Çizgi Kütüphane — CBR / CBZ Okuyucu",
      brandTitle: "Çizgi Kütüphane",
      folderSelect: "Klasör seç",
      folderSelectTitle: "Çizgi roman klasörü seç",
      refreshTitle: "Klasörü yeniden tara",
      searchPlaceholder: "Ara...",
      showcaseTitle: "Vitrin görünümü",
      listTitle: "Liste görünümü",

      catAll: "Tümü",
      catMarvel: "Marvel",
      catDC: "DC",
      catManga: "Manga",
      catIndie: "Bağımsız",
      catBooks: "Kitap",
      customListsTitle: "Özel Kategoriler ve Listeler",

      tabSeries: "Seriler",
      tabAll: "Tümü",
      tabOrders: "Okuma Sıraları",
      tabArchive: "Arşiv",

      formatAll: "Format",
      sortAZ: "A → Z",
      sortZA: "Z → A",
      sortRecent: "Son Okunan",
      sortPages: "Sayfa Sayısı",

      downloadsManagerTitle: "İndirme Yöneticisi",
      guideTitle: "Kullanım Rehberi ve Kısayollar",
      settingsTitle: "Ayarlar",

      back: "Geri",
      library: "Kütüphane",
      backToSeries: "Seriye Dön",
      backToOrder: "Okuma Sırasına Dön",
      prereqShort: "Öncesinde Oku",
      prereqTitle: "Öncesinde Ne Okumalı?",
      continueReading: "Devam Et",
      startFirstIssue: "İlk Sayıdan Başla",
      openSeries: "Seriyi Aç",
      readNow: "Oku",
      scanningLibrary: "Kütüphane taranıyor...",
      selectFolderBtn: "Klasör Seç",
      emptyNoFolderTitle: "Klasörünüzü Seçin",
      emptyNoFolderDesc:
        "Bilgisayarınızdaki <strong>.cbr</strong>, <strong>.cbz</strong>, <strong>.pdf</strong> ve <strong>.epub</strong> dosyalarının bulunduğu klasörü seçtiğinizde kapaklar otomatik olarak çıkarılır.",
      emptyNoFilesTitle: "Bu Klasörde Dosya Bulunamadı",
      emptyNoFilesDesc:
        "Seçili klasörde veya alt klasörlerinde desteklenen bir çizgi roman ya da kitap dosyası görünmüyor.",
      emptyNoResults: "Sonuç Bulunamadı",
      emptyNoIssues: "Eşleşen Sayı Yok",

      // Okuma Sıraları
      ordersHeading: "Okuma Sıraları",
      customOrderPlaceholder: "Özel sıra iste... (örn. Spider-Man okuma sırası)",
      createCustomOrder: "Yeni Sıra Oluştur",
      generateChronology: "Kronoloji Oluştur",
      preparing: "Hazırlanıyor...",
      ordersEmptyTitle: "Henüz Okuma Sırası Yok",
      ordersEmptyDesc:
        "Kütüphanenizdeki bağlantılı sayılar ve hikâye arkları için kronolojik okuma sıraları oluşturabilirsiniz.",
      hideOptionals: "Opsiyonelleri Gizle",
      showOptionals: "Opsiyonelleri Göster",
      startReading: "Okumaya Başla",

      // Arşiv & İndirme Yöneticisi
      archiveHeading: "Arşiv",
      archiveSearchPlaceholder: "Arşivde ara...",
      archiveRefreshTitle: "Arşiv listesini yenile",
      archiveSourceBtn: "Kaynak Ayarla",
      archiveGroupSeries: "Serilere Göre",
      archiveGroupFlat: "Tüm Dosyalar",
      archiveDownloadsBtn: "İndirmeler",
      archiveNoFolderNotice: "İndirme yapabilmek için önce bir kütüphane klasörü seçin.",
      archiveLoading: "Arşiv listesi yükleniyor...",
      archiveEmptyTitle: "Eşleşen Öğe Bulunamadı",
      archiveEmptyDesc: "Katalogda şu an gösterilecek kayıt yok.",
      archiveDownload: "İndir",
      archiveInLibrary: "Kütüphanede",
      archiveAllInLibrary: "Tümü Kütüphanede",
      archiveQueued: "Sırada",
      archiveDownloading: "İndiriliyor...",
      archiveStop: "Durdur",
      archiveCancel: "İptal",
      archiveRetry: "Tekrar Dene",
      archiveDownloadAll: "Tümünü İndir ({count})",
      dmClear: "Temizle",
      dmEmpty: "Aktif veya bekleyen indirme yok.",
      dmQueueEmpty: "Kuyruk boş",
      dmOpen: "Aç",

      // Okuyucu
      modeSingle: "Sayfa Sayfa",
      modeVertical: "Dikey Akış",
      fitSmart: "Akıllı",
      fitHeight: "Yükseklik",
      fitWidth: "Genişlik",
      fitOriginal: "Orijinal",
      zoomOutTitle: "Uzaklaştır (-)",
      zoomInTitle: "Yakınlaştır (+)",
      zoomPanelTitle: "Yakınlaştırma panelini aç (0 ile sıfırla)",
      apply: "Uygula",
      autoScrollTitle: "Otomatik kaydırma (Dikey Akış)",
      autoScrollSlow: "Yavaş",
      autoScrollMedium: "Orta",
      autoScrollFast: "Hızlı",
      autoScrollPause: "Duraklat",
      autoScrollResume: "Devam",
      magnifierTitle: "Büyüteç aracı",
      bookmarkAddTitle: "Sayfayı yer imine ekle (B)",
      bookmarkRemoveTitle: "Yer iminden kaldır (B)",
      bookmarksTitle: "Yer İmleri",
      bookmarksEmpty: "Bu eserde kayıtlı yer imi yok.",
      translateBtn: "Çevir",
      translateBtnTitle: "Sayfayı veya konuşma balonunu çevir",
      characterBtn: "Bu Karakter Kim?",
      characterBtnTitle: "Karakter rehberi (A)",
      fullscreenTitle: "Tam ekran (F / F11)",
      visualTranslateHint: "Çevirmek istediğiniz yöntemi seçin:",
      visualCropBtn: "Alan Seç (Baloncuk)",
      visualFullPageBtn: "Tüm Sayfayı Çevir",
      prev: "Önceki",
      next: "Sonraki",
      nextIssue: "Sonraki Sayı",

      // Karakter Paneli
      charGuideTitle: "Karakter Rehberi",
      charGuideSub: "Spoilersız özet",
      missingKeyNotice: "Bu özelliği kullanabilmek için bağlantı anahtarı tanımlı olmalı.",
      openSettings: "Ayarları Aç",
      includeCurrentPage: "Açık olan sayfayı gönder",
      scanCurrentPage: "Bu Sayfadaki Karakterleri Tanı",
      charQueryLabel: "Karakter adı veya konum tarifi (opsiyonel)",
      charQueryPlaceholder:
        "Örn: Sağ üstteki kırmızı pelerinli karakter kim? veya sadece 'Nightwing'",
      identifyCharBtn: "Karakteri Tanı",
      analyzing: "İnceleniyor...",
      spoilerFreeTag: "Spoilersız Özet",

      // EPUB Okuyucu
      themeDark: "Koyu",
      themeSepia: "Sepia",
      themeLight: "Açık",
      chaptersBtn: "Bölümler",
      tocTitle: "İçindekiler",
      prevChapter: "Önceki Bölüm",
      nextChapter: "Sonraki Bölüm",

      // Klasör Modalı
      folderModalTitle: "Çizgi Roman Klasörü Seç",
      folderPathPlaceholder: "Örn: D:\\CizgiRomanlar",
      goBtn: "Git",
      upFolder: "Üst Klasör",
      cancel: "Vazgeç",
      selectThisFolder: "Bu Klasörü Seç",

      // Ayarlar Modalı
      settingsModalTitle: "Uygulama Ayarları",
      languageLabel: "Arayüz Dili",
      languageHelp: "Seçilen dil kalıcı olarak kaydedilir ve anında uygulanır.",
      apiKeyLabel: "Çeviri ve Otomasyon Anahtarı",
      apiKeyPlaceholder: "Bağlantı anahtarını girin",
      clearBtn: "Temizle",
      apiKeyHelp:
        "Çeviri, karakter rehberi ve okuma sırası özellikleri için bağlantı anahtarını buraya girebilir veya .env dosyasına ekleyebilirsiniz.",
      profileLabel: "Hız ve Kalite Profili",
      profileBalanced: "Hızlı ve Dengeli (Önerilen)",
      profileHigh: "Yüksek Detay",
      profileAlt: "Alternatif Hızlı",
      libraryFolderLabel: "Çizgi Roman Klasörü",
      unrarLabel: "UnRAR / 7-Zip Yolu (Opsiyonel)",
      unrarPlaceholder: "Otomatik algılanır (Örn: C:\\Program Files\\WinRAR\\UnRAR.exe)",
      remoteArchiveLabel: "Uzak Arşiv Linki (Opsiyonel)",
      remoteArchivePlaceholder: "JSON katalog URL'si veya MEGA klasör/dosya linki",
      remoteArchiveHelp: "Boş bırakılırsa yerel data/remote_catalog.json kataloğu kullanılır.",
      save: "Kaydet",

      // Özel Listeler Modalı
      customListsModalTitle: "Özel Kategoriler & Listeler",
      newListPlaceholder: "Yeni liste adı... (örn. Star Wars, Vertigo, Seinen)",
      createBtn: "Oluştur",
      myListsTitle: "Listelerim",
      selectListPrompt: "Bir liste seçin",
      searchSeriesPlaceholder: "Seri veya kitap ara...",
      noCustomLists: "Henüz özel liste oluşturulmadı.",
      createListHint: "Seri veya kitap eklemek için yukarıdan yeni bir liste oluşturun.",

      // Ön Okuma Modalı
      prereqInLibrary: "Kütüphanende Var",
      prereqMissing: "Kütüphanede Eksik · Genel Öneriler",

      // Çeviri Popover
      translateModalTitle: "Bağlam & Çeviri",
      translating: "Bağlama göre çevriliyor...",

      // Rehber & Kısayollar
      skip: "Atla",
      close: "Kapat",
      start: "Başla",
      nextStep: "İleri",
      shortcutsTitle: "Klavye Kısayolları",
      scNav: "Vitrin, sayfa veya bölüm geçişi",
      scSpace: "Sonraki sayfa / aşağı kaydır",
      scZoom: "Yakınlaştır / yazı boyutu sıfırla",
      scFullscreen: "Tam ekranı aç veya kapat",
      scPanels: "Karakter rehberi / EPUB bölümleri",
      scEsc: "Paneli, okuyucuyu veya tam ekranı kapat",

      // Bildirimler
      toastSettingsSaved: "Ayarlar başarıyla kaydedildi.",
      toastLanguageSaved: "Arayüz dili Türkçe olarak ayarlandı.",
      toastKeyCleared: "Kayıtlı anahtar temizlendi.",
      toastFolderSaved: "Klasör kaydedildi, kütüphane taranıyor...",
      toastListCreated: "\"{name}\" listesi oluşturuldu.",
      toastListDeleted: "\"{name}\" listesi silindi.",
      toastBookmarkAdded: "{label} yer imlerine eklendi.",
      toastBookmarkRemoved: "{label} yer imlerinden kaldırıldı.",
      toastAddedToLibrary: "\"{title}\" kütüphaneye eklendi.",
      stepCounter: "Adım {current} / {total}",

      // Uzak Arşiv Kaynakları & Google Drive
      remoteSourcesModalTitle: "Uzak Arşiv Kaynakları",
      sourceNamePlaceholder: "Kaynak adı (örn. Marvel MEGA, Kitap Kataloğu)",
      sourceUrlPlaceholder: "MEGA linki, JSON URL veya Google Drive dosya paylaşım linki",
      addSourceBtn: "Kaynak Ekle",
      noRemoteSources: "Henüz uzak kaynak eklenmedi. Boşken yerel data/remote_catalog.json kullanılır.",
      remoteSourcesHint:
        "MEGA klasör/dosya linkleri, JSON katalog URL'leri ve Google Drive tekil dosya paylaşım linkleri desteklenir. Google Drive klasör linkleri doğrudan desteklenmez.",
      driveFolderWarning:
        "Bu bir Google Drive klasör linki. Google Drive klasörleri doğrudan desteklenmiyor; lütfen tekil dosya paylaşım linki, JSON katalog URL'si veya MEGA klasör linki kullanın.",
      sourceErrorHeading: "Bazı kaynaklar yüklenemedi:",
      toastSourceAdded: "\"{name}\" kaynağı eklendi.",
      toastSourceDeleted: "Kaynak silindi.",

      // Kategoriye Ekle / Taşı Menüsü
      assignCategoryBtn: "Kategoriye Ekle / Taşı",
      defaultCategoriesHeading: "Ana Kategori",
      customCategoriesHeading: "Özel Kategoriler",
      noCustomCategoriesShort: "Henüz özel kategori yok",
      newCustomCategoryBtn: "+ Yeni Özel Kategori",
      toastCategorySaved: "Kategori \"{cat}\" olarak kaydedildi.",
      toastAddedToCustom: "\"{title}\" — \"{list}\" kategorisine eklendi.",
      toastRemovedFromCustom: "\"{title}\" — \"{list}\" kategorisinden çıkarıldı.",
    },

    en: {
      appTitle: "Comic Library — CBR / CBZ Reader",
      brandTitle: "Comic Library",
      folderSelect: "Select folder",
      folderSelectTitle: "Select comic library folder",
      refreshTitle: "Rescan folder",
      searchPlaceholder: "Search...",
      showcaseTitle: "Showcase view",
      listTitle: "List view",

      catAll: "All",
      catMarvel: "Marvel",
      catDC: "DC",
      catManga: "Manga",
      catIndie: "Indie",
      catBooks: "Books",
      customListsTitle: "Custom Categories & Lists",

      tabSeries: "Series",
      tabAll: "All",
      tabOrders: "Reading Orders",
      tabArchive: "Archive",

      formatAll: "Format",
      sortAZ: "A → Z",
      sortZA: "Z → A",
      sortRecent: "Recently Read",
      sortPages: "Page Count",

      downloadsManagerTitle: "Download Manager",
      guideTitle: "User Guide & Shortcuts",
      settingsTitle: "Settings",

      back: "Back",
      library: "Library",
      backToSeries: "Back to Series",
      backToOrder: "Back to Reading Order",
      prereqShort: "Read Before",
      prereqTitle: "What to Read Before?",
      continueReading: "Continue",
      startFirstIssue: "Start from #1",
      openSeries: "Open Series",
      readNow: "Read",
      scanningLibrary: "Scanning library...",
      selectFolderBtn: "Select Folder",
      emptyNoFolderTitle: "Select Your Folder",
      emptyNoFolderDesc:
        "Select the folder containing your <strong>.cbr</strong>, <strong>.cbz</strong>, <strong>.pdf</strong>, and <strong>.epub</strong> files to automatically extract covers.",
      emptyNoFilesTitle: "No Files Found in This Folder",
      emptyNoFilesDesc:
        "No supported comic or book files were found in the selected folder or its subfolders.",
      emptyNoResults: "No Results Found",
      emptyNoIssues: "No Matching Issues",

      // Reading Orders
      ordersHeading: "Reading Orders",
      customOrderPlaceholder: "Request a custom order... (e.g. Spider-Man reading order)",
      createCustomOrder: "Create Custom Order",
      generateChronology: "Build Chronology",
      preparing: "Preparing...",
      ordersEmptyTitle: "No Reading Orders Yet",
      ordersEmptyDesc:
        "Generate chronological reading orders for connected issues and story arcs in your library.",
      hideOptionals: "Hide Optionals",
      showOptionals: "Show Optionals",
      startReading: "Start Reading",

      // Archive & Download Manager
      archiveHeading: "Archive",
      archiveSearchPlaceholder: "Search archive...",
      archiveRefreshTitle: "Refresh archive catalog",
      archiveSourceBtn: "Source Settings",
      archiveGroupSeries: "By Series",
      archiveGroupFlat: "All Files",
      archiveDownloadsBtn: "Downloads",
      archiveNoFolderNotice: "Please select a library folder before downloading.",
      archiveLoading: "Loading archive catalog...",
      archiveEmptyTitle: "No Matching Items",
      archiveEmptyDesc: "There are currently no entries to display in this catalog.",
      archiveDownload: "Download",
      archiveInLibrary: "In Library",
      archiveAllInLibrary: "All in Library",
      archiveQueued: "Queued",
      archiveDownloading: "Downloading...",
      archiveStop: "Stop",
      archiveCancel: "Cancel",
      archiveRetry: "Retry",
      archiveDownloadAll: "Download All ({count})",
      dmClear: "Clear",
      dmEmpty: "No active or queued downloads.",
      dmQueueEmpty: "Queue is empty",
      dmOpen: "Open",

      // Reader
      modeSingle: "Single Page",
      modeVertical: "Vertical Scroll",
      fitSmart: "Smart",
      fitHeight: "Fit Height",
      fitWidth: "Fit Width",
      fitOriginal: "Original",
      zoomOutTitle: "Zoom out (-)",
      zoomInTitle: "Zoom in (+)",
      zoomPanelTitle: "Open zoom panel (0 to reset)",
      apply: "Apply",
      autoScrollTitle: "Auto-scroll (Vertical Scroll)",
      autoScrollSlow: "Slow",
      autoScrollMedium: "Medium",
      autoScrollFast: "Fast",
      autoScrollPause: "Pause",
      autoScrollResume: "Resume",
      magnifierTitle: "Magnifier lens",
      bookmarkAddTitle: "Bookmark page (B)",
      bookmarkRemoveTitle: "Remove bookmark (B)",
      bookmarksTitle: "Bookmarks",
      bookmarksEmpty: "No bookmarks saved for this title.",
      translateBtn: "Translate",
      translateBtnTitle: "Translate page or speech bubble",
      characterBtn: "Who Is This?",
      characterBtnTitle: "Character guide (A)",
      fullscreenTitle: "Fullscreen (F / F11)",
      visualTranslateHint: "Choose how you want to translate:",
      visualCropBtn: "Select Area (Bubble)",
      visualFullPageBtn: "Translate Full Page",
      prev: "Previous",
      next: "Next",
      nextIssue: "Next Issue",

      // Character Panel
      charGuideTitle: "Character Guide",
      charGuideSub: "Spoiler-free summary",
      missingKeyNotice: "A connection key is required to use this feature.",
      openSettings: "Open Settings",
      includeCurrentPage: "Send current page",
      scanCurrentPage: "Identify Characters on This Page",
      charQueryLabel: "Character name or description (optional)",
      charQueryPlaceholder:
        "e.g. Who is the red-caped character on the top right? or just 'Nightwing'",
      identifyCharBtn: "Identify Character",
      analyzing: "Analyzing...",
      spoilerFreeTag: "Spoiler-Free Summary",

      // EPUB Reader
      themeDark: "Dark",
      themeSepia: "Sepia",
      themeLight: "Light",
      chaptersBtn: "Chapters",
      tocTitle: "Table of Contents",
      prevChapter: "Previous Chapter",
      nextChapter: "Next Chapter",

      // Folder Modal
      folderModalTitle: "Select Library Folder",
      folderPathPlaceholder: "e.g. D:\\Comics",
      goBtn: "Go",
      upFolder: "Parent Folder",
      cancel: "Cancel",
      selectThisFolder: "Select This Folder",

      // Settings Modal
      settingsModalTitle: "Application Settings",
      languageLabel: "Interface Language",
      languageHelp: "The selected language is saved permanently and applied immediately.",
      apiKeyLabel: "Translation & Automation Key",
      apiKeyPlaceholder: "Enter connection key",
      clearBtn: "Clear",
      apiKeyHelp:
        "Enter your connection key for translation, character guide, and reading order features, or add it to your .env file.",
      profileLabel: "Speed & Quality Profile",
      profileBalanced: "Fast & Balanced (Recommended)",
      profileHigh: "High Detail",
      profileAlt: "Alternative Fast",
      libraryFolderLabel: "Library Folder",
      unrarLabel: "UnRAR / 7-Zip Path (Optional)",
      unrarPlaceholder: "Auto-detected (e.g. C:\\Program Files\\WinRAR\\UnRAR.exe)",
      remoteArchiveLabel: "Remote Archive Link (Optional)",
      remoteArchivePlaceholder: "JSON catalog URL or MEGA folder/file link",
      remoteArchiveHelp: "If left blank, the local data/remote_catalog.json catalog is used.",
      save: "Save",

      // Custom Lists Modal
      customListsModalTitle: "Custom Categories & Lists",
      newListPlaceholder: "New list name... (e.g. Star Wars, Vertigo, Seinen)",
      createBtn: "Create",
      myListsTitle: "My Lists",
      selectListPrompt: "Select a list",
      searchSeriesPlaceholder: "Search series or books...",
      noCustomLists: "No custom lists created yet.",
      createListHint: "Create a new list above to add series or books.",

      // Prerequisites Modal
      prereqInLibrary: "In Your Library",
      prereqMissing: "Missing from Library · General Recommendations",

      // Translation Popover
      translateModalTitle: "Context & Translation",
      translating: "Translating in context...",

      // Guide & Shortcuts
      skip: "Skip",
      close: "Close",
      start: "Get Started",
      nextStep: "Next",
      shortcutsTitle: "Keyboard Shortcuts",
      scNav: "Switch showcase, page, or chapter",
      scSpace: "Next page / scroll down",
      scZoom: "Zoom or reset text size",
      scFullscreen: "Toggle fullscreen",
      scPanels: "Character guide / EPUB chapters",
      scEsc: "Close panel, reader, or fullscreen",

      // Toasts
      toastSettingsSaved: "Settings saved successfully.",
      toastLanguageSaved: "Interface language set to English.",
      toastKeyCleared: "Saved key cleared.",
      toastFolderSaved: "Folder saved, scanning library...",
      toastListCreated: "List \"{name}\" created.",
      toastListDeleted: "List \"{name}\" deleted.",
      toastBookmarkAdded: "{label} added to bookmarks.",
      toastBookmarkRemoved: "{label} removed from bookmarks.",
      toastAddedToLibrary: "\"{title}\" added to library.",
      stepCounter: "Step {current} / {total}",

      // Remote Archive Sources & Google Drive
      remoteSourcesModalTitle: "Remote Archive Sources",
      sourceNamePlaceholder: "Source name (e.g. Marvel MEGA, Book Catalog)",
      sourceUrlPlaceholder: "MEGA link, JSON URL, or Google Drive file share link",
      addSourceBtn: "Add Source",
      noRemoteSources: "No remote sources added yet. The local data/remote_catalog.json is used when empty.",
      remoteSourcesHint:
        "MEGA folder/file links, JSON catalog URLs, and single Google Drive file share links are supported. Google Drive folder links are not directly supported.",
      driveFolderWarning:
        "This is a Google Drive folder link. Google Drive folders are not directly supported; please use a single file share link, a JSON catalog URL, or a MEGA folder link.",
      sourceErrorHeading: "Some sources could not be loaded:",
      toastSourceAdded: "Source \"{name}\" added.",
      toastSourceDeleted: "Source removed.",

      // Add to / Move to Category Menu
      assignCategoryBtn: "Add to / Move to Category",
      defaultCategoriesHeading: "Default Category",
      customCategoriesHeading: "Custom Categories",
      noCustomCategoriesShort: "No custom categories yet",
      newCustomCategoryBtn: "+ New Custom Category",
      toastCategorySaved: "Category saved as \"{cat}\".",
      toastAddedToCustom: "\"{title}\" added to \"{list}\".",
      toastRemovedFromCustom: "\"{title}\" removed from \"{list}\".",
    },
  };

  const GUIDE_STEPS_BY_LANG = {
    tr: [
      {
        kicker: "Adım 1 · Kütüphane",
        title: "Klasörünü Seç, Rafın Hazır Olsun",
        desc: "Üst çubuktaki klasör butonundan .cbr, .cbz, .pdf ve .epub dosyalarının bulunduğu klasörü seç. Kapaklar, aynı serinin sayıları ve kategori rafları otomatik olarak düzenlenir.",
        tip: "İpucu: Seri rozetine tıklayarak kategoriyi istediğin zaman elle değiştirebilirsin.",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
      },
      {
        kicker: "Adım 2 · Vitrin & Kronoloji",
        title: "Vitrinle Gezin, Okuma Sırası Kur",
        desc: "Vitrindeki kapaklar arasında sürükleyerek, fare tekerleğiyle veya ok tuşlarıyla akıcı biçimde dolaş. Büyük hikaye akışları için Okuma Sıraları sekmesini, tek bir eser öncesi hazırlık için Öncesinde Oku rehberini kullan.",
        tip: "İpucu: Sağ üstteki görünüm düğmesiyle Vitrin ve Liste düzeni arasında anında geçiş yapabilirsin.",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="6" height="16" rx="1"/><rect x="12" y="4" width="9" height="7" rx="1"/><rect x="12" y="14" width="9" height="6" rx="1"/></svg>`,
      },
      {
        kicker: "Adım 3 · Okuma Deneyimi",
        title: "Dikey Akış, Akıllı Ölçek ve Kitap Modu",
        desc: "Çizgi roman ve PDF’lerde Sayfa Sayfa veya kesintisiz Dikey Akış arasında geçiş yap; Akıllı sığdırma, büyüteç, otomatik kaydırma ve yer imleriyle rahat oku. EPUB kitaplarda Koyu, Sepia veya Açık tema ile yazı boyutunu ayarlayabilirsin.",
        tip: "İpucu: Tam ekran için F / F11, yer imi için B, barları sabitlemek için H tuşuna basabilirsin.",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
      },
      {
        kicker: "Adım 4 · Bağlam & Çeviri",
        title: "Metin Seç veya Balon Çiz, Anında Çevir",
        desc: "PDF ve EPUB kitaplarda herhangi bir kelimeyi ya da cümleyi fareyle seçip çıkan Çevir butonuna tıkla. CBR/CBZ çizgi romanlarda ise üst bardaki Çevir aracıyla konuşma balonunu şeffaf siyah çerçeve içine alarak bağlamına göre Türkçeye çevir.",
        tip: "İpucu: Bağlantı anahtarını üst çubuktaki Ayarlar menüsünden ekleyebilir veya değiştirebilirsin.",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8l6 6"/><path d="M4 14l6-6 2-3"/><path d="M2 5h12"/><path d="M22 22l-5-10-5 10"/><path d="M14 18h6"/></svg>`,
      },
      {
        kicker: "Adım 5 · Arşiv & İndirme",
        title: "Uzak Arşivden Tek Tıkla veya Toplu İndir",
        desc: "Ayarlar'daki Uzak Arşiv Linki alanına kendi katalog adresini veya MEGA klasör bağlantını ekle. Üst bardaki Arşiv sekmesinde Marvel, DC, Manga, Bağımsız ve Kitap kategorilerine göre arayabilir, tekil ya da Tümünü İndir ile tüm seriyi sıraya alabilirsin.",
        tip: "İpucu: İndirilen dosyalar otomatik olarak kendi seri klasörüne kaydedilir ve sağ üstteki İndirmeler bölümünden canlı olarak takip edilebilir.",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
      },
    ],
    en: [
      {
        kicker: "Step 1 · Library",
        title: "Pick Your Folder, Your Shelf Is Ready",
        desc: "Select the folder containing your .cbr, .cbz, .pdf, and .epub files from the top bar. Covers, multi-issue series, and category shelves are organized automatically.",
        tip: "Tip: Click any series category badge to change its category manually at any time.",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
      },
      {
        kicker: "Step 2 · Showcase & Chronology",
        title: "Browse the Showcase, Build Reading Orders",
        desc: "Navigate covers smoothly by dragging, scrolling, or using arrow keys. Use Reading Orders for multi-title story arcs, and Read Before for quick prerequisites on any title.",
        tip: "Tip: Switch between Showcase and List layouts anytime from the top-right toggle.",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="6" height="16" rx="1"/><rect x="12" y="4" width="9" height="7" rx="1"/><rect x="12" y="14" width="9" height="6" rx="1"/></svg>`,
      },
      {
        kicker: "Step 3 · Reading Experience",
        title: "Vertical Scroll, Smart Fit & Book Mode",
        desc: "Switch between Single Page and continuous Vertical Scroll for comics and PDFs; enjoy Smart Fit, magnifier lens, auto-scroll, and bookmarks. In EPUB books, customize Dark, Sepia, or Light themes and font size.",
        tip: "Tip: Press F / F11 for fullscreen, B to bookmark a page, and H to toggle reader bars.",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
      },
      {
        kicker: "Step 4 · Context & Translation",
        title: "Select Text or Draw a Box to Translate",
        desc: "In PDF and EPUB books, highlight any word or sentence and click Translate. In CBR/CBZ comics, use the Translate tool to draw a transparent frame around any speech bubble for contextual translation.",
        tip: "Tip: You can add or update your connection key anytime from Settings.",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8l6 6"/><path d="M4 14l6-6 2-3"/><path d="M2 5h12"/><path d="M22 22l-5-10-5 10"/><path d="M14 18h6"/></svg>`,
      },
      {
        kicker: "Step 5 · Archive & Downloads",
        title: "Download Single Issues or Entire Series",
        desc: "Add your catalog JSON URL or MEGA folder link under Remote Archive Link in Settings. Browse by category and series in the Archive tab, and download individually or queue an entire series with Download All.",
        tip: "Tip: Downloaded files are organized automatically into their series folder and tracked live in Downloads.",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
      },
    ],
  };

  let currentLang = "tr";

  function normalizeLang(lang) {
    return String(lang || "tr").trim().toLowerCase() === "en" ? "en" : "tr";
  }

  function t(key, params = null) {
    const table = DICT[currentLang] || DICT.tr;
    let value = table[key] !== undefined ? table[key] : DICT.tr[key];
    if (value === undefined) return key;
    if (params && typeof params === "object") {
      for (const [k, v] of Object.entries(params)) {
        value = value.replaceAll(`{${k}}`, String(v));
      }
    }
    return value;
  }

  function translateCategory(cat) {
    if (!cat) return "";
    if (currentLang === "en") {
      if (cat === "Tümü" || cat === "all") return "All";
      if (cat === "Bağımsız") return "Indie";
      if (cat === "Kitap") return "Books";
    } else {
      if (cat === "all") return "Tümü";
    }
    return cat;
  }

  function applyDomTranslations(lang) {
    currentLang = normalizeLang(lang);
    document.documentElement.lang = currentLang;
    document.title = t("appTitle");

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (key) node.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      const key = node.getAttribute("data-i18n-placeholder");
      if (key) node.setAttribute("placeholder", t(key));
    });

    document.querySelectorAll("[data-i18n-title]").forEach((node) => {
      const key = node.getAttribute("data-i18n-title");
      if (key) node.setAttribute("title", t(key));
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
      const key = node.getAttribute("data-i18n-aria");
      if (key) node.setAttribute("aria-label", t(key));
    });
  }

  window.CizgiI18n = {
    getLang: () => currentLang,
    setLang: (lang) => {
      applyDomTranslations(lang);
      return currentLang;
    },
    t,
    translateCategory,
    getGuideSteps: () => GUIDE_STEPS_BY_LANG[currentLang] || GUIDE_STEPS_BY_LANG.tr,
  };
})();
