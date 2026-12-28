(() => {
  "use strict";

  function loadStoredPref(key, allowed, fallback) {
    try {
      const val = window.localStorage.getItem(key);
      if (val && allowed.includes(val)) return val;
    } catch {
      // Depolama erişilemezse varsayılanı kullan
    }
    return fallback;
  }

  function saveStoredPref(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Sessizce geç
    }
  }

  function t(key, params) {
    if (window.CizgiI18n && typeof window.CizgiI18n.t === "function") {
      return window.CizgiI18n.t(key, params);
    }
    return key;
  }

  function trCat(cat) {
    if (window.CizgiI18n && typeof window.CizgiI18n.translateCategory === "function") {
      return window.CizgiI18n.translateCategory(cat);
    }
    return cat;
  }

  function getGuideSteps() {
    if (window.CizgiI18n && typeof window.CizgiI18n.getGuideSteps === "function") {
      return window.CizgiI18n.getGuideSteps();
    }
    return GUIDE_STEPS;
  }

  const GUIDE_STEPS = [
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
      desc: "Çizgi roman ve PDF’lerde Sayfa Sayfa veya kesintisiz Dikey Akış arasında geçiş yap; Akıllı sığdırma ve yakınlaştırmayla rahat oku. EPUB kitaplarda Koyu, Sepia veya Açık tema ile yazı boyutunu ayarlayabilirsin.",
      tip: "İpucu: Tam ekran için F tuşuna basabilir, Esc ile okuyucudan veya tam ekrandan güvenle çıkabilirsin.",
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
  ];

  const state = {
    settings: {
      library_path: "",
      gemini_model: "gemini-3.5-flash-lite",
      unrar_path: "",
      remote_archive_url: "",
      tutorial_seen: false,
      language: "tr",
      has_api_key: false,
      api_key_source: "none",
      api_key_masked: "",
    },
    tools: {
      rarfile_installed: true,
      pillow_installed: true,
      rar_tool_available: true,
      rar_tool_path: "",
      genai_installed: true,
    },
    comics: [],
    series: [],
    stats: {
      folder: "",
      total: 0,
      series_count: 0,
      cbr_count: 0,
      cbz_count: 0,
      pdf_count: 0,
      epub_count: 0,
    },

    // Görünüm durumları (varsayılan her zaman tekli vitrin)
    layoutMode: "showcase", // "showcase" | "list"
    viewMode: "series", // "series" | "all" | "orders"
    categoryFilter: "all", // "all" | "Marvel" | "DC" | "Manga" | "Bağımsız"
    formatFilter: "all", // "all" | "comics" | "PDF" | "EPUB"
    activeSeriesId: null,
    searchQuery: "",
    sortBy: "title-asc",
    classifyingInBackground: false,

    // AI Okuma Sıraları durumu
    readingOrders: [],
    readingOrdersLoaded: false,
    activeOrderId: null,
    hideOptionalInOrder: false,
    activeReadingQueue: null, // { orderId, title, items: [{ comic_id, title }] }

    // AI Ön Okuma Rehberi durumu
    currentPrereqTarget: null,

    // Bağlamsal AI Çeviri durumu
    pendingSelection: null, // { text, sentence, rect }
    pdfTextCache: new Map(),
    visualTranslateOpen: false,
    cropModeActive: false,
    cropDragging: false,
    cropTargetImg: null,
    cropTargetPageIndex: 0,
    cropStartX: 0,
    cropStartY: 0,
    cropRectScreen: null,

    // Vitrin (Carousel) durumu
    showcaseItems: [],
    showcaseIndex: 0,
    savedMainShowcaseIndex: 0,
    showcaseDragActive: false,
    showcaseDragStartX: 0,
    showcaseDragDeltaX: 0,
    showcaseDidDrag: false,
    lastWheelNavAt: 0,

    // Dinamik AI arka plan rengi durumu
    themeColorCache: new Map(),
    themeInFlight: new Map(),
    activeAmbientLayer: "A",
    currentAmbientSignature: "",
    ambientDebounceTimer: null,
    ambientTransitionSeq: 0,

    // Okuyucu durumu
    readerOpen: false,
    currentComic: null,
    currentPage: 0,
    totalPages: 0,
    readerMode: loadStoredPref("cizgi_reader_mode", ["single", "vertical"], "single"),
    fitMode: loadStoredPref("cizgi_reader_fit", ["smart", "height", "width", "original"], "smart"),
    zoom: 1,
    aiDrawerOpen: false,
    desktopFullscreen: false,

    // EPUB Kitap Okuyucu durumu
    epubOpen: false,
    epubBook: null,
    epubChapterIndex: 0,
    epubTheme: loadStoredPref("cizgi_epub_theme", ["dark", "sepia", "light"], "dark"),
    epubFontSize: (() => {
      try {
        const n = Number(window.localStorage.getItem("cizgi_epub_font_size"));
        if (Number.isFinite(n) && n >= 14 && n <= 30) return n;
      } catch {
        // varsayılanı kullan
      }
      return 19;
    })(),
    epubTocOpen: false,

    // Klasör seçici durumu
    browsePath: "",
    browseParent: null,

    // Okuyucu sürükle-kaydır durumu
    isPanning: false,
    panStartX: 0,
    panStartY: 0,
    panScrollLeft: 0,
    panScrollTop: 0,
    didPanMove: false,

    // Kullanım rehberi durumu
    guideStep: 0,
    guideShowShortcuts: false,

    // Arşiv / İndirme durumu
    archiveItems: [],
    archiveSourceErrors: [],
    remoteSources: [],
    archiveLoaded: false,
    archiveSourceLabel: "",
    archiveCategory: "all",
    archiveSearch: "",
    archiveGroupMode: "series", // "series" | "flat"
    archiveCollapsedSeries: new Set(),
    downloadQueueJobs: [],
    downloadQueueSummary: {
      active: 0,
      queued: 0,
      completed: 0,
      error: 0,
      cancelled: 0,
      total: 0,
    },
    downloadManagerOpen: false,
    downloadQueuePollTimer: null,
    notifiedCompletedIds: new Set(),

    // Özel Kategoriler & Listeler
    customLists: [],
    selectedCustomListId: null,
    customListSearchQuery: "",

    // Okuyucu Araçları (Otomatik Kaydırma, Büyüteç, Yer İmleri)
    autoScrollActive: false,
    autoScrollPaused: false,
    autoScrollSpeed: 75,
    magnifierActive: false,
    currentBookmarks: [],
    readerBarsPinned: false,
    readerHoverTop: false,
    readerHoverBottom: false,
  };

  const el = {
    libraryView: document.getElementById("libraryView"),
    ambientLayerA: document.getElementById("ambientLayerA"),
    ambientLayerB: document.getElementById("ambientLayerB"),
    libraryMain: document.getElementById("libraryMain"),
    readerView: document.getElementById("readerView"),
    currentFolderLabel: document.getElementById("currentFolderLabel"),
    apiStatusDot: document.getElementById("apiStatusDot"),
    searchInput: document.getElementById("searchInput"),
    formatFilterSelect: document.getElementById("formatFilterSelect"),
    sortSelect: document.getElementById("sortSelect"),
    layoutModeToggle: document.getElementById("layoutModeToggle"),
    layoutModeButtons: Array.from(document.querySelectorAll("[data-layout-mode]")),
    viewModeToggle: document.getElementById("viewModeToggle"),
    viewModeButtons: Array.from(document.querySelectorAll("[data-view-mode]")),
    categoryFilterToggle: document.getElementById("categoryFilterToggle"),
    categoryFilterButtons: Array.from(document.querySelectorAll("[data-category-filter]")),
    customCategoryPills: document.getElementById("customCategoryPills"),
    openCustomListsBtn: document.getElementById("openCustomListsBtn"),
    customListsModal: document.getElementById("customListsModal"),
    createCustomListForm: document.getElementById("createCustomListForm"),
    customListNameInput: document.getElementById("customListNameInput"),
    customListsSidebar: document.getElementById("customListsSidebar"),
    customListEditorTitle: document.getElementById("customListEditorTitle"),
    customListItemSearch: document.getElementById("customListItemSearch"),
    customListItemsGrid: document.getElementById("customListItemsGrid"),
    itemCategoryMenu: document.getElementById("itemCategoryMenu"),
    itemCategoryMenuHeader: document.getElementById("itemCategoryMenuHeader"),
    itemCategoryDefaultList: document.getElementById("itemCategoryDefaultList"),
    itemCategoryCustomList: document.getElementById("itemCategoryCustomList"),
    itemCategoryManageBtn: document.getElementById("itemCategoryManageBtn"),
    seriesHeader: document.getElementById("seriesHeader"),
    backFromSeriesBtn: document.getElementById("backFromSeriesBtn"),
    seriesHeaderTitle: document.getElementById("seriesHeaderTitle"),
    seriesHeaderSubtitle: document.getElementById("seriesHeaderSubtitle"),
    seriesCategoryBtn: document.getElementById("seriesCategoryBtn"),
    seriesPrereqBtn: document.getElementById("seriesPrereqBtn"),
    seriesContinueBtn: document.getElementById("seriesContinueBtn"),
    seriesContinueLabel: document.getElementById("seriesContinueLabel"),
    warningBanner: document.getElementById("warningBanner"),
    warningBannerText: document.getElementById("warningBannerText"),
    libraryLoading: document.getElementById("libraryLoading"),
    libraryEmpty: document.getElementById("libraryEmpty"),
    emptyTitle: document.getElementById("emptyTitle"),
    emptyDesc: document.getElementById("emptyDesc"),

    // Vitrin (Carousel)
    showcaseView: document.getElementById("showcaseView"),
    showcaseStage: document.getElementById("showcaseStage"),
    showcaseTrack: document.getElementById("showcaseTrack"),
    showcasePrevBtn: document.getElementById("showcasePrevBtn"),
    showcaseNextBtn: document.getElementById("showcaseNextBtn"),
    showcaseTitle: document.getElementById("showcaseTitle"),
    showcaseFormatBadge: document.getElementById("showcaseFormatBadge"),
    showcaseCategoryWrap: document.getElementById("showcaseCategoryWrap"),
    showcaseCategoryBadge: document.getElementById("showcaseCategoryBadge"),
    showcaseCategoryText: document.getElementById("showcaseCategoryText"),
    categoryPopover: document.getElementById("categoryPopover"),
    categoryOptionButtons: Array.from(document.querySelectorAll("[data-set-category]")),
    showcaseSubtitle: document.getElementById("showcaseSubtitle"),
    showcaseProgressWrap: document.getElementById("showcaseProgressWrap"),
    showcaseProgressFill: document.getElementById("showcaseProgressFill"),
    showcaseActionBtn: document.getElementById("showcaseActionBtn"),
    showcasePrereqBtn: document.getElementById("showcasePrereqBtn"),
    showcaseCounter: document.getElementById("showcaseCounter"),

    // Liste / Izgara
    listSection: document.getElementById("listSection"),
    libraryStats: document.getElementById("libraryStats"),
    statsSummary: document.getElementById("statsSummary"),
    statsBreakdown: document.getElementById("statsBreakdown"),
    comicGrid: document.getElementById("comicGrid"),

    // AI Okuma Sıraları
    readingOrdersSection: document.getElementById("readingOrdersSection"),
    ordersOverview: document.getElementById("ordersOverview"),
    ordersCountLabel: document.getElementById("ordersCountLabel"),
    customOrderForm: document.getElementById("customOrderForm"),
    customOrderInput: document.getElementById("customOrderInput"),
    createCustomOrderBtn: document.getElementById("createCustomOrderBtn"),
    autoGenerateOrdersBtn: document.getElementById("autoGenerateOrdersBtn"),
    ordersLoading: document.getElementById("ordersLoading"),
    ordersLoadingText: document.getElementById("ordersLoadingText"),
    ordersEmpty: document.getElementById("ordersEmpty"),
    ordersEmptyGenerateBtn: document.getElementById("ordersEmptyGenerateBtn"),
    ordersGrid: document.getElementById("ordersGrid"),
    orderDetailView: document.getElementById("orderDetailView"),
    backFromOrderBtn: document.getElementById("backFromOrderBtn"),
    orderDetailTitle: document.getElementById("orderDetailTitle"),
    orderDetailDesc: document.getElementById("orderDetailDesc"),
    orderDetailStats: document.getElementById("orderDetailStats"),
    toggleOptionalBtn: document.getElementById("toggleOptionalBtn"),
    orderContinueBtn: document.getElementById("orderContinueBtn"),
    orderContinueLabel: document.getElementById("orderContinueLabel"),
    orderItemsList: document.getElementById("orderItemsList"),

    // Arşiv / İndirme Görünümü
    archiveSection: document.getElementById("archiveSection"),
    archiveSourceMeta: document.getElementById("archiveSourceMeta"),
    archiveCategoryToggle: document.getElementById("archiveCategoryToggle"),
    archiveCategoryButtons: Array.from(document.querySelectorAll("[data-archive-category]")),
    archiveSearchInput: document.getElementById("archiveSearchInput"),
    refreshArchiveBtn: document.getElementById("refreshArchiveBtn"),
    archiveSettingsBtn: document.getElementById("archiveSettingsBtn"),
    archiveNoFolderNotice: document.getElementById("archiveNoFolderNotice"),
    archiveSelectFolderBtn: document.getElementById("archiveSelectFolderBtn"),
    archiveLoading: document.getElementById("archiveLoading"),
    archiveError: document.getElementById("archiveError"),
    archiveSourceErrors: document.getElementById("archiveSourceErrors"),
    archiveEmpty: document.getElementById("archiveEmpty"),
    remoteSourcesModal: document.getElementById("remoteSourcesModal"),
    addRemoteSourceForm: document.getElementById("addRemoteSourceForm"),
    remoteSourceNameInput: document.getElementById("remoteSourceNameInput"),
    remoteSourceUrlInput: document.getElementById("remoteSourceUrlInput"),
    remoteSourcesList: document.getElementById("remoteSourcesList"),
    archiveEmptyDesc: document.getElementById("archiveEmptyDesc"),
    archiveList: document.getElementById("archiveList"),
    archiveViewToggle: document.getElementById("archiveViewToggle"),
    archiveGroupModeButtons: Array.from(document.querySelectorAll("[data-archive-group-mode]")),
    archiveOpenDownloadsBtn: document.getElementById("archiveOpenDownloadsBtn"),
    archiveDownloadsCount: document.getElementById("archiveDownloadsCount"),

    // İndirme Yöneticisi
    downloadsToggleBtn: document.getElementById("downloadsToggleBtn"),
    downloadsBadgeCount: document.getElementById("downloadsBadgeCount"),
    downloadManagerDrawer: document.getElementById("downloadManagerDrawer"),
    downloadManagerSummary: document.getElementById("downloadManagerSummary"),
    clearFinishedDownloadsBtn: document.getElementById("clearFinishedDownloadsBtn"),
    closeDownloadManagerBtn: document.getElementById("closeDownloadManagerBtn"),
    downloadManagerEmpty: document.getElementById("downloadManagerEmpty"),
    downloadManagerList: document.getElementById("downloadManagerList"),

    openFolderModalBtn: document.getElementById("openFolderModalBtn"),
    emptySelectFolderBtn: document.getElementById("emptySelectFolderBtn"),
    refreshLibraryBtn: document.getElementById("refreshLibraryBtn"),
    openGuideBtn: document.getElementById("openGuideBtn"),
    openSettingsBtn: document.getElementById("openSettingsBtn"),

    // Okuyucu
    backToLibraryBtn: document.getElementById("backToLibraryBtn"),
    backToLibraryLabel: document.getElementById("backToLibraryLabel"),
    readerTitle: document.getElementById("readerTitle"),
    readerPageBadge: document.getElementById("readerPageBadge"),
    readerStage: document.getElementById("readerStage"),
    pageWrapper: document.getElementById("pageWrapper"),
    pageFrame: document.getElementById("pageFrame"),
    pageImage: document.getElementById("pageImage"),
    pdfTextLayer: document.getElementById("pdfTextLayer"),
    verticalStream: document.getElementById("verticalStream"),
    pageLoader: document.getElementById("pageLoader"),
    prevPageFloating: document.getElementById("prevPageFloating"),
    nextPageFloating: document.getElementById("nextPageFloating"),
    prevPageBtn: document.getElementById("prevPageBtn"),
    nextPageBtn: document.getElementById("nextPageBtn"),
    nextIssueBtn: document.getElementById("nextIssueBtn"),
    nextIssueLabel: document.getElementById("nextIssueLabel"),
    pageSlider: document.getElementById("pageSlider"),
    readerProgressPct: document.getElementById("readerProgressPct"),
    zoomInBtn: document.getElementById("zoomInBtn"),
    zoomOutBtn: document.getElementById("zoomOutBtn"),
    zoomResetBtn: document.getElementById("zoomResetBtn"),
    zoomPopover: document.getElementById("zoomPopover"),
    zoomPresetButtons: Array.from(document.querySelectorAll("[data-zoom-preset]")),
    zoomRangeSlider: document.getElementById("zoomRangeSlider"),
    zoomSliderValue: document.getElementById("zoomSliderValue"),
    zoomCustomForm: document.getElementById("zoomCustomForm"),
    zoomCustomInput: document.getElementById("zoomCustomInput"),
    autoScrollBtn: document.getElementById("autoScrollBtn"),
    autoScrollBar: document.getElementById("autoScrollBar"),
    autoScrollPresetButtons: Array.from(document.querySelectorAll("[data-scroll-speed]")),
    autoScrollSlowerBtn: document.getElementById("autoScrollSlowerBtn"),
    autoScrollFasterBtn: document.getElementById("autoScrollFasterBtn"),
    autoScrollSpeedLabel: document.getElementById("autoScrollSpeedLabel"),
    autoScrollPauseBtn: document.getElementById("autoScrollPauseBtn"),
    autoScrollCloseBtn: document.getElementById("autoScrollCloseBtn"),
    magnifierBtn: document.getElementById("magnifierBtn"),
    magnifierLens: document.getElementById("magnifierLens"),
    bookmarkBtn: document.getElementById("bookmarkBtn"),
    bookmarkListBtn: document.getElementById("bookmarkListBtn"),
    bookmarkCountBadge: document.getElementById("bookmarkCountBadge"),
    bookmarksPopover: document.getElementById("bookmarksPopover"),
    bookmarksEmpty: document.getElementById("bookmarksEmpty"),
    bookmarksList: document.getElementById("bookmarksList"),
    fullscreenBtn: document.getElementById("fullscreenBtn"),
    readerModeButtons: Array.from(document.querySelectorAll(".seg-btn[data-reader-mode]")),
    fitButtons: Array.from(document.querySelectorAll(".seg-btn[data-fit]")),

    // EPUB Kitap Okuma Modu
    epubReaderView: document.getElementById("epubReaderView"),
    epubBackBtn: document.getElementById("epubBackBtn"),
    epubBackLabel: document.getElementById("epubBackLabel"),
    epubTitle: document.getElementById("epubTitle"),
    epubChapterBadge: document.getElementById("epubChapterBadge"),
    epubThemeButtons: Array.from(document.querySelectorAll("[data-epub-theme-btn]")),
    epubFontDecBtn: document.getElementById("epubFontDecBtn"),
    epubFontResetBtn: document.getElementById("epubFontResetBtn"),
    epubFontIncBtn: document.getElementById("epubFontIncBtn"),
    epubTocToggleBtn: document.getElementById("epubTocToggleBtn"),
    epubFullscreenBtn: document.getElementById("epubFullscreenBtn"),
    epubTocDrawer: document.getElementById("epubTocDrawer"),
    epubTocCloseBtn: document.getElementById("epubTocCloseBtn"),
    epubAuthorLabel: document.getElementById("epubAuthorLabel"),
    epubTocList: document.getElementById("epubTocList"),
    epubScrollStage: document.getElementById("epubScrollStage"),
    epubLoading: document.getElementById("epubLoading"),
    epubArticle: document.getElementById("epubArticle"),
    epubPrevChapterBtn: document.getElementById("epubPrevChapterBtn"),
    epubNextChapterBtn: document.getElementById("epubNextChapterBtn"),
    epubCurrentChapterName: document.getElementById("epubCurrentChapterName"),
    epubChapterSlider: document.getElementById("epubChapterSlider"),
    epubProgressPct: document.getElementById("epubProgressPct"),

    // AI Paneli
    toggleTranslateBtn: document.getElementById("toggleTranslateBtn"),
    visualTranslateBar: document.getElementById("visualTranslateBar"),
    visualTranslateHint: document.getElementById("visualTranslateHint"),
    startCropTranslateBtn: document.getElementById("startCropTranslateBtn"),
    translateFullPageBtn: document.getElementById("translateFullPageBtn"),
    closeVisualTranslateBarBtn: document.getElementById("closeVisualTranslateBarBtn"),
    cropSelectionBox: document.getElementById("cropSelectionBox"),
    toggleAiBtn: document.getElementById("toggleAiBtn"),
    closeAiDrawerBtn: document.getElementById("closeAiDrawerBtn"),
    aiDrawer: document.getElementById("aiDrawer"),
    aiMissingKeyNotice: document.getElementById("aiMissingKeyNotice"),
    aiOpenSettingsBtn: document.getElementById("aiOpenSettingsBtn"),
    aiPagePreview: document.getElementById("aiPagePreview"),
    aiIncludePageCheckbox: document.getElementById("aiIncludePageCheckbox"),
    aiPageContextCaption: document.getElementById("aiPageContextCaption"),
    aiQuickScanBtn: document.getElementById("aiQuickScanBtn"),
    aiForm: document.getElementById("aiForm"),
    aiQueryInput: document.getElementById("aiQueryInput"),
    aiSubmitBtn: document.getElementById("aiSubmitBtn"),
    aiLoading: document.getElementById("aiLoading"),
    aiError: document.getElementById("aiError"),
    aiResultCard: document.getElementById("aiResultCard"),
    aiModelUsed: document.getElementById("aiModelUsed"),
    aiResultContent: document.getElementById("aiResultContent"),

    // Klasör Modalı
    folderModal: document.getElementById("folderModal"),
    folderPathForm: document.getElementById("folderPathForm"),
    folderPathInput: document.getElementById("folderPathInput"),
    browseUpBtn: document.getElementById("browseUpBtn"),
    browseComicCount: document.getElementById("browseComicCount"),
    folderList: document.getElementById("folderList"),
    selectCurrentFolderBtn: document.getElementById("selectCurrentFolderBtn"),

    // Ayarlar Modalı
    settingsModal: document.getElementById("settingsModal"),
    languageButtons: Array.from(document.querySelectorAll("[data-lang-select]")),
    settingsForm: document.getElementById("settingsForm"),
    settingsApiStatus: document.getElementById("settingsApiStatus"),
    settingsApiKey: document.getElementById("settingsApiKey"),
    clearApiKeyBtn: document.getElementById("clearApiKeyBtn"),
    settingsModel: document.getElementById("settingsModel"),
    settingsLibraryPath: document.getElementById("settingsLibraryPath"),
    settingsToolStatus: document.getElementById("settingsToolStatus"),
    settingsUnrarPath: document.getElementById("settingsUnrarPath"),
    settingsRemoteArchiveUrl: document.getElementById("settingsRemoteArchiveUrl"),

    // Ön Okuma Rehberi Modalı
    prereqModal: document.getElementById("prereqModal"),
    prereqTargetTitle: document.getElementById("prereqTargetTitle"),
    prereqRefreshBtn: document.getElementById("prereqRefreshBtn"),
    prereqLoading: document.getElementById("prereqLoading"),
    prereqError: document.getElementById("prereqError"),
    prereqContent: document.getElementById("prereqContent"),
    prereqSummary: document.getElementById("prereqSummary"),
    prereqInLibCount: document.getElementById("prereqInLibCount"),
    prereqInLibraryList: document.getElementById("prereqInLibraryList"),
    prereqMissingCount: document.getElementById("prereqMissingCount"),
    prereqMissingList: document.getElementById("prereqMissingList"),

    // Kullanım Rehberi Modalı
    guideModal: document.getElementById("guideModal"),
    guideStepCounter: document.getElementById("guideStepCounter"),
    guideStepDots: Array.from(document.querySelectorAll("[data-guide-step]")),
    guideSkipBtn: document.getElementById("guideSkipBtn"),
    guideCloseBtn: document.getElementById("guideCloseBtn"),
    guideStepIcon: document.getElementById("guideStepIcon"),
    guideStepKicker: document.getElementById("guideStepKicker"),
    guideStepTitle: document.getElementById("guideStepTitle"),
    guideStepDesc: document.getElementById("guideStepDesc"),
    guideStepTip: document.getElementById("guideStepTip"),
    guideShortcuts: document.getElementById("guideShortcuts"),
    guidePrevBtn: document.getElementById("guidePrevBtn"),
    guideNextBtn: document.getElementById("guideNextBtn"),

    // Bağlamsal AI Çeviri
    selectionTranslateBtn: document.getElementById("selectionTranslateBtn"),
    translatePopover: document.getElementById("translatePopover"),
    translateModelTag: document.getElementById("translateModelTag"),
    closeTranslatePopoverBtn: document.getElementById("closeTranslatePopoverBtn"),
    translateLoading: document.getElementById("translateLoading"),
    translateError: document.getElementById("translateError"),
    translateResult: document.getElementById("translateResult"),

    toastContainer: document.getElementById("toastContainer"),
  };

  // --- Yardımcı Fonksiyonlar ---

  async function apiFetch(url, options = {}) {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    if (!response.ok) {
      const msg = (data && (data.detail || data.message)) || `Sunucu hatası (${response.status})`;
      throw new Error(msg);
    }
    return data;
  }

  function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.2s ease";
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderSimpleMarkdown(mdText) {
    const safe = escapeHtml(mdText || "");
    const lines = safe.split(/\r?\n/);
    let html = "";
    let inList = false;

    const formatInline = (text) =>
      text
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.+?)\*/g, "<em>$1</em>")
        .replace(/`([^`]+)`/g, "<code>$1</code>");

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        if (inList) {
          html += "</ul>";
          inList = false;
        }
        continue;
      }

      const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
      if (bulletMatch) {
        if (!inList) {
          html += "<ul>";
          inList = true;
        }
        html += `<li>${formatInline(bulletMatch[1])}</li>`;
      } else {
        if (inList) {
          html += "</ul>";
          inList = false;
        }
        const cleanedHeading = line.replace(/^#{1,4}\s+/, "");
        html += `<p>${formatInline(cleanedHeading)}</p>`;
      }
    }

    if (inList) {
      html += "</ul>";
    }
    return html || "<p>Yanıt alınamadı.</p>";
  }

  function openModal(modalEl) {
    modalEl.classList.remove("hidden");
  }

  function closeModal(modalEl) {
    modalEl.classList.add("hidden");
  }

  function isAnyModalOpen() {
    return (
      !el.settingsModal.classList.contains("hidden") ||
      !el.folderModal.classList.contains("hidden") ||
      !el.prereqModal.classList.contains("hidden") ||
      !el.guideModal.classList.contains("hidden") ||
      !el.customListsModal.classList.contains("hidden") ||
      !el.remoteSourcesModal.classList.contains("hidden")
    );
  }

  // --- Özel Kategoriler & Listeler ---

  function getActiveCustomList() {
    if (!state.categoryFilter.startsWith("list:")) return null;
    const id = state.categoryFilter.slice(5);
    return state.customLists.find((l) => l.id === id) || null;
  }

  function getCategoryDisplayLabel(filterVal) {
    if (filterVal && filterVal.startsWith("list:")) {
      const found = state.customLists.find((l) => l.id === filterVal.slice(5));
      return found ? found.name : "Özel Liste";
    }
    return filterVal;
  }

  function syncCategoryFilterActiveState() {
    const allBtns = el.categoryFilterToggle.querySelectorAll("[data-category-filter]");
    allBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.categoryFilter === state.categoryFilter);
    });
  }

  function renderCustomCategoryPills() {
    el.customCategoryPills.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (const list of state.customLists) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "seg-btn";
      btn.dataset.categoryFilter = `list:${list.id}`;
      btn.textContent = list.name;
      btn.addEventListener("click", () => {
        const nextCat = `list:${list.id}`;
        if (nextCat === state.categoryFilter) return;
        state.categoryFilter = nextCat;
        state.activeSeriesId = null;
        state.showcaseIndex = 0;
        el.showcaseTrack.innerHTML = "";
        renderLibrary();
      });
      frag.appendChild(btn);
    }
    el.customCategoryPills.appendChild(frag);
    syncCategoryFilterActiveState();
  }

  async function loadCustomLists() {
    try {
      const data = await apiFetch("/api/lists");
      state.customLists = Array.isArray(data.lists) ? data.lists : [];
      if (state.categoryFilter.startsWith("list:") && !getActiveCustomList()) {
        state.categoryFilter = "all";
      }
      renderCustomCategoryPills();
    } catch {
      // Sessizce geç
    }
  }

  function renderCustomListsModal() {
    el.customListsSidebar.innerHTML = "";
    if (state.customLists.length === 0) {
      el.customListsSidebar.innerHTML =
        '<div class="custom-list-empty">Henüz özel liste oluşturulmadı.</div>';
      state.selectedCustomListId = null;
    } else {
      if (!state.customLists.some((l) => l.id === state.selectedCustomListId)) {
        state.selectedCustomListId = state.customLists[0].id;
      }
      const frag = document.createDocumentFragment();
      for (const list of state.customLists) {
        const row = document.createElement("div");
        row.className = `custom-list-row${list.id === state.selectedCustomListId ? " active" : ""}`;

        const nameSpan = document.createElement("span");
        nameSpan.className = "custom-list-row-name";
        nameSpan.textContent = list.name;

        const countSpan = document.createElement("span");
        countSpan.className = "custom-list-row-count";
        countSpan.textContent = String((list.item_keys || []).length);

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "custom-list-del-btn";
        delBtn.title = "Listeyi sil";
        delBtn.setAttribute("aria-label", `${list.name} listesini sil`);
        delBtn.innerHTML =
          '<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        delBtn.addEventListener("click", async (ev) => {
          ev.stopPropagation();
          try {
            const data = await apiFetch(`/api/lists/${encodeURIComponent(list.id)}`, {
              method: "DELETE",
            });
            state.customLists = Array.isArray(data.lists) ? data.lists : [];
            if (state.categoryFilter === `list:${list.id}`) {
              state.categoryFilter = "all";
            }
            if (state.selectedCustomListId === list.id) {
              state.selectedCustomListId = state.customLists[0] ? state.customLists[0].id : null;
            }
            renderCustomCategoryPills();
            renderCustomListsModal();
            renderLibrary();
            showToast(`"${list.name}" listesi silindi.`, "info");
          } catch (err) {
            showToast(err.message || "Liste silinemedi.", "error");
          }
        });

        row.appendChild(nameSpan);
        row.appendChild(countSpan);
        row.appendChild(delBtn);
        row.addEventListener("click", () => {
          state.selectedCustomListId = list.id;
          renderCustomListsModal();
        });
        frag.appendChild(row);
      }
      el.customListsSidebar.appendChild(frag);
    }

    const activeList = state.customLists.find((l) => l.id === state.selectedCustomListId) || null;
    el.customListItemsGrid.innerHTML = "";
    if (!activeList) {
      el.customListEditorTitle.textContent = "Bir liste seçin";
      el.customListItemSearch.classList.add("hidden");
      el.customListItemsGrid.innerHTML =
        '<div class="custom-list-empty">Seri veya kitap eklemek için yukarıdan yeni bir liste oluşturun.</div>';
      return;
    }

    el.customListEditorTitle.textContent = `${activeList.name} (${(activeList.item_keys || []).length})`;
    el.customListItemSearch.classList.remove("hidden");

    const q = state.customListSearchQuery.trim().toLocaleLowerCase("tr");
    const selectedSet = new Set(activeList.item_keys || []);
    const candidates = state.series.filter((s) => {
      if (!q) return true;
      return String(s.title || "").toLocaleLowerCase("tr").includes(q);
    });

    if (candidates.length === 0) {
      el.customListItemsGrid.innerHTML =
        '<div class="custom-list-empty">Eşleşen seri veya kitap bulunamadı.</div>';
      return;
    }

    const frag = document.createDocumentFragment();
    for (const s of candidates) {
      const key = s.series_key || s.id;
      const label = document.createElement("label");
      label.className = "custom-list-check-row";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = selectedSet.has(key);
      checkbox.addEventListener("change", async () => {
        if (checkbox.checked) {
          selectedSet.add(key);
        } else {
          selectedSet.delete(key);
        }
        try {
          const data = await apiFetch(
            `/api/lists/${encodeURIComponent(activeList.id)}/items`,
            {
              method: "POST",
              body: JSON.stringify({ item_keys: Array.from(selectedSet) }),
            }
          );
          state.customLists = Array.isArray(data.lists) ? data.lists : state.customLists;
          renderCustomCategoryPills();
          renderCustomListsModal();
          if (state.categoryFilter === `list:${activeList.id}`) {
            renderLibrary();
          }
        } catch (err) {
          showToast(err.message || "Liste güncellenemedi.", "error");
        }
      });

      const titleSpan = document.createElement("span");
      titleSpan.className = "custom-list-check-title";
      titleSpan.textContent = s.title;

      const metaSpan = document.createElement("span");
      metaSpan.className = "custom-list-check-meta";
      metaSpan.textContent = s.count > 1 ? `${s.count} sayı` : s.format || "";

      label.appendChild(checkbox);
      label.appendChild(titleSpan);
      label.appendChild(metaSpan);
      frag.appendChild(label);
    }
    el.customListItemsGrid.appendChild(frag);
  }

  function openCustomListsModal() {
    state.customListSearchQuery = "";
    el.customListItemSearch.value = "";
    renderCustomListsModal();
    openModal(el.customListsModal);
  }

  function applyLanguage(lang, { persist = false, notify = false } = {}) {
    const norm = String(lang || "tr").trim().toLowerCase() === "en" ? "en" : "tr";
    state.settings.language = norm;
    if (window.CizgiI18n && typeof window.CizgiI18n.setLang === "function") {
      window.CizgiI18n.setLang(norm);
    }
    el.languageButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.langSelect === norm);
    });

    updateStatusIndicators();
    if (!el.guideModal.classList.contains("hidden")) {
      renderGuideStep();
    }
    if (!el.customListsModal.classList.contains("hidden")) {
      renderCustomListsModal();
    }
    if (!el.remoteSourcesModal.classList.contains("hidden")) {
      renderRemoteSourcesModal();
    }
    renderArchiveSourceErrors();
    renderDownloadManager();
    if (state.readerOpen) {
      syncAutoScrollUi();
      updateBookmarkUi();
    }
    if (state.comics.length > 0 || state.viewMode === "archive" || !state.settings.library_path) {
      renderLibrary();
    }

    if (notify) {
      showToast(t("toastLanguageSaved"), "success");
    }
    if (persist) {
      apiFetch("/api/settings", {
        method: "POST",
        body: JSON.stringify({ language: norm }),
      }).catch(() => {});
    }
  }

  function hasSeenTutorial() {
    return Boolean(state.settings && state.settings.tutorial_seen);
  }

  function renderGuideStep() {
    const steps = getGuideSteps();
    const step = steps[state.guideStep] || steps[0];
    el.guideStepCounter.textContent = t("stepCounter", {
      current: state.guideStep + 1,
      total: steps.length,
    });
    el.guideStepIcon.innerHTML = step.icon;
    el.guideStepKicker.textContent = step.kicker;
    el.guideStepTitle.textContent = step.title;
    el.guideStepDesc.textContent = step.desc;
    el.guideStepTip.textContent = step.tip;

    el.guideStepDots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === state.guideStep);
      dot.classList.toggle("done", idx < state.guideStep);
      dot.setAttribute("aria-selected", idx === state.guideStep ? "true" : "false");
    });

    el.guidePrevBtn.disabled = state.guideStep === 0;
    const isLast = state.guideStep === steps.length - 1;
    el.guideNextBtn.textContent = isLast ? t("start") : t("nextStep");
    el.guideSkipBtn.textContent = state.guideShowShortcuts ? t("close") : t("skip");
    el.guideShortcuts.classList.toggle("hidden", !state.guideShowShortcuts);
  }

  function openGuideModal({ showShortcuts = false, startStep = 0 } = {}) {
    state.guideStep = Math.max(0, Math.min(GUIDE_STEPS.length - 1, startStep));
    state.guideShowShortcuts = Boolean(showShortcuts);
    renderGuideStep();
    openModal(el.guideModal);
  }

  function closeGuideModal(markSeen = true) {
    const shouldPersist = markSeen && !state.settings.tutorial_seen;
    if (markSeen) {
      state.settings.tutorial_seen = true;
    }
    closeModal(el.guideModal);
    if (shouldPersist) {
      apiFetch("/api/settings", {
        method: "POST",
        body: JSON.stringify({ tutorial_seen: true }),
      }).catch(() => {});
    }
  }

  // --- Durum & Ayarlar ---

  function updateStatusIndicators() {
    el.apiStatusDot.classList.toggle("ready", Boolean(state.settings.has_api_key));
    el.apiStatusDot.title = state.settings.has_api_key
      ? "Bağlantı aktif"
      : "Bağlantı anahtarı tanımlı değil";

    el.currentFolderLabel.textContent = state.settings.library_path || t("folderSelect");
    el.aiMissingKeyNotice.classList.toggle("hidden", Boolean(state.settings.has_api_key));

    const needsUnrar =
      state.stats.cbr_count > 0 &&
      (!state.tools.rarfile_installed || !state.tools.rar_tool_available);

    if (needsUnrar) {
      el.warningBanner.classList.remove("hidden");
      el.warningBannerText.innerHTML =
        "<strong>.cbr (RAR) desteği için UnRAR veya 7-Zip gerekli:</strong> Sistemde UnRAR/7z aracı bulunamadı. " +
        "<strong>Ayarlar</strong> menüsünden <code>UnRAR.exe</code> veya <code>7z.exe</code> yolunu belirtebilirsiniz.";
    } else {
      el.warningBanner.classList.add("hidden");
    }
  }

  async function loadStatus() {
    const data = await apiFetch("/api/status");
    state.settings = data.settings;
    state.tools = data.tools;
    applyLanguage(state.settings.language || "tr", { persist: false });
  }

  // --- Kütüphane Verisi & Filtreleme ---

  async function loadLibrary(refresh = false) {
    el.libraryLoading.classList.remove("hidden");
    el.libraryEmpty.classList.add("hidden");
    el.showcaseView.classList.add("hidden");
    el.listSection.classList.add("hidden");
    el.comicGrid.innerHTML = "";
    el.showcaseTrack.innerHTML = "";

    try {
      const data = await apiFetch(`/api/library?refresh=${refresh ? "true" : "false"}`);
      state.comics = data.comics || [];
      state.series = data.series || [];
      state.stats = data.stats || {
        folder: "",
        total: 0,
        series_count: 0,
        cbr_count: 0,
        cbz_count: 0,
      };
      if (state.activeSeriesId && !state.series.some((s) => s.id === state.activeSeriesId)) {
        state.activeSeriesId = null;
      }
      if (data.tools) {
        state.tools = { ...state.tools, ...data.tools };
      }
      updateStatusIndicators();
      renderLibrary();

      // Eksik kategorileri arayüzü bekletmeden arka planda toplu sınıflandır
      if ((state.stats.uncategorized_count || 0) > 0 && state.settings.has_api_key) {
        triggerBackgroundClassification();
      }
      if (state.viewMode === "orders") {
        loadReadingOrders();
      }
    } catch (err) {
      showToast(err.message, "error");
      state.comics = [];
      state.series = [];
      state.activeSeriesId = null;
      renderLibrary();
    } finally {
      el.libraryLoading.classList.add("hidden");
    }
  }

  function getActiveSeries() {
    if (!state.activeSeriesId) return null;
    return state.series.find((s) => s.id === state.activeSeriesId) || null;
  }

  function openSeriesView(seriesId) {
    state.savedMainShowcaseIndex = state.showcaseIndex;
    state.activeSeriesId = seriesId;
    state.showcaseIndex = 0;
    state.searchQuery = "";
    el.searchInput.value = "";
    el.showcaseTrack.innerHTML = "";
    renderLibrary();
    window.scrollTo({ top: 0 });
  }

  function closeSeriesView() {
    if (!state.activeSeriesId) return;
    state.activeSeriesId = null;
    state.showcaseIndex = state.savedMainShowcaseIndex;
    state.searchQuery = "";
    el.searchInput.value = "";
    el.showcaseTrack.innerHTML = "";
    renderLibrary();
    window.scrollTo({ top: 0 });
  }

  // --- Kategori Yönetimi & Arka Plan Toplu Sınıflandırma ---

  function applyCategoryMapToState(catMap) {
    if (!catMap || typeof catMap !== "object") return false;
    let changed = false;
    for (const c of state.comics) {
      const cat = catMap[c.series_key];
      if (cat && c.category !== cat) {
        c.category = cat;
        changed = true;
      }
    }
    for (const s of state.series) {
      const cat = catMap[s.series_key];
      if (cat && s.category !== cat) {
        s.category = cat;
        changed = true;
      }
    }
    state.stats.uncategorized_count = state.series.filter((s) => !s.category).length;
    return changed;
  }

  async function triggerBackgroundClassification() {
    if (state.classifyingInBackground || !state.settings.has_api_key) return;
    if (!state.series.some((s) => !s.category)) return;

    state.classifyingInBackground = true;
    try {
      const data = await apiFetch("/api/categories/classify", {
        method: "POST",
        body: JSON.stringify({ classify_missing: true }),
      });
      if (data && data.categories) {
        const changed = applyCategoryMapToState(data.categories);
        if (changed) {
          renderLibrary();
        }
      }
    } catch {
      // Arka plan işlemi sessizce geçilir
    } finally {
      state.classifyingInBackground = false;
    }
  }

  function closeCategoryPopover() {
    el.categoryPopover.classList.add("hidden");
    el.showcaseCategoryBadge.setAttribute("aria-expanded", "false");
  }

  const DEFAULT_CATEGORIES = ["Marvel", "DC", "Manga", "Bağımsız", "Kitap"];
  let activeCategoryMenuTarget = null;

  function closeItemCategoryMenu() {
    el.itemCategoryMenu.classList.add("hidden");
    activeCategoryMenuTarget = null;
    el.showcaseCategoryBadge.setAttribute("aria-expanded", "false");
  }

  function renderItemCategoryMenu() {
    const target = activeCategoryMenuTarget;
    if (!target) return;

    el.itemCategoryMenuHeader.textContent = target.title || "";
    el.itemCategoryDefaultList.innerHTML = "";
    const defFrag = document.createDocumentFragment();
    for (const cat of DEFAULT_CATEGORIES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `icm-option${target.category === cat ? " active" : ""}`;
      btn.setAttribute("role", "menuitemradio");
      btn.innerHTML = `<span>${escapeHtml(trCat(cat))}</span><span class="icm-check">${target.category === cat ? "✓" : ""}</span>`;
      btn.addEventListener("click", async () => {
        await saveManualCategoryForTarget(target, cat);
        closeItemCategoryMenu();
      });
      defFrag.appendChild(btn);
    }
    el.itemCategoryDefaultList.appendChild(defFrag);

    el.itemCategoryCustomList.innerHTML = "";
    if (!state.customLists || state.customLists.length === 0) {
      el.itemCategoryCustomList.innerHTML = `<div class="icm-empty">${escapeHtml(t("noCustomCategoriesShort"))}</div>`;
      return;
    }

    const custFrag = document.createDocumentFragment();
    for (const list of state.customLists) {
      const isMember = Array.isArray(list.item_keys) && list.item_keys.includes(target.seriesKey);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `icm-option${isMember ? " active" : ""}`;
      btn.setAttribute("role", "menuitemcheckbox");
      btn.innerHTML = `<span>${escapeHtml(list.name)}</span><span class="icm-check">${isMember ? "✓" : ""}</span>`;
      btn.addEventListener("click", async () => {
        await toggleCustomListForTarget(target, list.id);
      });
      custFrag.appendChild(btn);
    }
    el.itemCategoryCustomList.appendChild(custFrag);
  }

  function openItemCategoryMenu(target, { x = null, y = null, anchorEl = null } = {}) {
    if (!target || !target.seriesKey) return;
    closeCategoryPopover();
    activeCategoryMenuTarget = target;
    renderItemCategoryMenu();

    el.itemCategoryMenu.classList.remove("hidden");
    const menuRect = el.itemCategoryMenu.getBoundingClientRect();
    const pad = 10;
    let left = x !== null ? x : pad;
    let top = y !== null ? y : pad;

    if (anchorEl) {
      const r = anchorEl.getBoundingClientRect();
      left = r.left;
      top = r.bottom + 6;
    }

    if (left + menuRect.width > window.innerWidth - pad) {
      left = Math.max(pad, window.innerWidth - menuRect.width - pad);
    }
    if (top + menuRect.height > window.innerHeight - pad) {
      top = Math.max(pad, window.innerHeight - menuRect.height - pad);
    }

    el.itemCategoryMenu.style.left = `${Math.round(left)}px`;
    el.itemCategoryMenu.style.top = `${Math.round(top)}px`;
  }

  async function saveManualCategoryForTarget(target, newCategory) {
    if (!target || !newCategory) return;
    try {
      const data = await apiFetch("/api/category", {
        method: "POST",
        body: JSON.stringify({
          key: target.seriesKey || "",
          title: target.themeTitle || target.title,
          category: newCategory,
        }),
      });
      if (data && data.key && data.category) {
        target.category = data.category;
        applyCategoryMapToState({ [data.key]: data.category });
        showToast(t("toastCategorySaved", { cat: trCat(data.category) }), "success");
        renderLibrary();
      }
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function toggleCustomListForTarget(target, listId) {
    if (!target || !target.seriesKey || !listId) return;
    try {
      const data = await apiFetch(`/api/lists/${encodeURIComponent(listId)}/toggle`, {
        method: "POST",
        body: JSON.stringify({ item_key: target.seriesKey }),
      });
      state.customLists = Array.isArray(data.lists) ? data.lists : state.customLists;
      renderCustomCategoryPills();
      renderItemCategoryMenu();
      const listName = (data.list && data.list.name) || "";
      showToast(
        data.added
          ? t("toastAddedToCustom", { title: target.title, list: listName })
          : t("toastRemovedFromCustom", { title: target.title, list: listName }),
        data.added ? "success" : "info"
      );
      if (state.categoryFilter === `list:${listId}`) {
        renderLibrary();
      }
    } catch (err) {
      showToast(err.message || "Liste güncellenemedi.", "error");
    }
  }

  function toggleCategoryPopover() {
    const active = state.showcaseItems[state.showcaseIndex];
    if (!active) return;
    if (
      !el.itemCategoryMenu.classList.contains("hidden") &&
      activeCategoryMenuTarget &&
      activeCategoryMenuTarget.seriesKey === active.seriesKey
    ) {
      closeItemCategoryMenu();
      return;
    }
    openItemCategoryMenu(
      {
        seriesKey: active.seriesKey || "",
        title: active.title,
        themeTitle: active.themeTitle || active.title,
        category: active.category || "",
      },
      { anchorEl: el.showcaseCategoryBadge }
    );
    el.showcaseCategoryBadge.setAttribute("aria-expanded", "true");
  }

  async function saveManualCategory(newCategory) {
    const active = state.showcaseItems[state.showcaseIndex];
    closeCategoryPopover();
    if (!active || !newCategory) return;
    await saveManualCategoryForTarget(
      {
        seriesKey: active.seriesKey || "",
        title: active.title,
        themeTitle: active.themeTitle || active.title,
        category: active.category || "",
      },
      newCategory
    );
  }

  function matchesFormatFilter(fmt) {
    if (state.formatFilter === "all") return true;
    const upper = String(fmt || "").toUpperCase();
    if (state.formatFilter === "comics") {
      return upper.includes("CBR") || upper.includes("CBZ");
    }
    return upper.includes(state.formatFilter);
  }

  function formatBreakdownText() {
    const parts = [];
    if (state.stats.cbr_count) parts.push(`${state.stats.cbr_count} CBR`);
    if (state.stats.cbz_count) parts.push(`${state.stats.cbz_count} CBZ`);
    if (state.stats.pdf_count) parts.push(`${state.stats.pdf_count} PDF`);
    if (state.stats.epub_count) parts.push(`${state.stats.epub_count} EPUB`);
    return parts.join(" · ");
  }

  function getFilteredAndSortedComics(sourceList = state.comics, preserveIssueOrder = false) {
    const q = state.searchQuery.trim().toLocaleLowerCase("tr");
    const filterCat = !preserveIssueOrder ? state.categoryFilter : "all";
    const activeList = filterCat.startsWith("list:") ? getActiveCustomList() : null;
    const listKeySet = activeList ? new Set(activeList.item_keys || []) : null;
    let list = sourceList.filter((c) => {
      if (listKeySet) {
        if (!listKeySet.has(c.series_key)) return false;
      } else if (filterCat !== "all" && c.category !== filterCat) {
        return false;
      }
      if (!preserveIssueOrder && !matchesFormatFilter(c.format)) return false;
      if (!q) return true;
      return (
        c.title.toLocaleLowerCase("tr").includes(q) ||
        c.filename.toLocaleLowerCase("tr").includes(q) ||
        (c.folder && c.folder.toLocaleLowerCase("tr").includes(q)) ||
        (c.series_title && c.series_title.toLocaleLowerCase("tr").includes(q))
      );
    });

    list = [...list];
    switch (state.sortBy) {
      case "title-desc":
        if (preserveIssueOrder) {
          list.reverse();
        } else {
          list.sort((a, b) => b.title.localeCompare(a.title, "tr", { numeric: true }));
        }
        break;
      case "recent":
        list.sort((a, b) => {
          const ta = (a.progress && a.progress.updated_at) || 0;
          const tb = (b.progress && b.progress.updated_at) || 0;
          if (tb !== ta) return tb - ta;
          if (preserveIssueOrder) return 0;
          return a.title.localeCompare(b.title, "tr", { numeric: true });
        });
        break;
      case "pages-desc":
        list.sort((a, b) => (b.page_count || 0) - (a.page_count || 0));
        break;
      case "title-asc":
      default:
        if (!preserveIssueOrder) {
          list.sort((a, b) => a.title.localeCompare(b.title, "tr", { numeric: true }));
        }
        break;
    }
    return list;
  }

  function getFilteredAndSortedSeries() {
    const q = state.searchQuery.trim().toLocaleLowerCase("tr");
    const filterCat = state.categoryFilter;
    const activeList = filterCat.startsWith("list:") ? getActiveCustomList() : null;
    const listKeySet = activeList ? new Set(activeList.item_keys || []) : null;
    let list = state.series.filter((s) => {
      if (listKeySet) {
        if (!listKeySet.has(s.series_key || s.id)) return false;
      } else if (filterCat !== "all" && s.category !== filterCat) {
        return false;
      }
      if (!matchesFormatFilter(s.format)) return false;
      if (!q) return true;
      if (s.title.toLocaleLowerCase("tr").includes(q)) return true;
      if (s.folder && s.folder.toLocaleLowerCase("tr").includes(q)) return true;
      return (s.comics || []).some(
        (c) =>
          c.title.toLocaleLowerCase("tr").includes(q) ||
          c.filename.toLocaleLowerCase("tr").includes(q)
      );
    });

    list = [...list];
    switch (state.sortBy) {
      case "title-desc":
        list.sort((a, b) => b.title.localeCompare(a.title, "tr", { numeric: true }));
        break;
      case "recent":
        list.sort((a, b) => {
          const ta = a.last_read_at || 0;
          const tb = b.last_read_at || 0;
          if (tb !== ta) return tb - ta;
          return a.title.localeCompare(b.title, "tr", { numeric: true });
        });
        break;
      case "pages-desc":
        list.sort((a, b) => (b.total_pages || 0) - (a.total_pages || 0));
        break;
      case "title-asc":
      default:
        list.sort((a, b) => a.title.localeCompare(b.title, "tr", { numeric: true }));
        break;
    }
    return list;
  }

  // --- Vitrin (Carousel) Motoru ---

  function normalizeShowcaseItemFromSeries(seriesItem) {
    if (seriesItem.is_series) {
      const subParts = [`${seriesItem.count} sayı`];
      if (seriesItem.progress_pct > 0) {
        subParts.push(`%${seriesItem.progress_pct} okundu`);
      } else if (seriesItem.total_pages > 0) {
        subParts.push(`${seriesItem.total_pages} sayfa`);
      }
      return {
        key: `series:${seriesItem.id}`,
        kind: "series",
        id: seriesItem.id,
        seriesKey: seriesItem.series_key || "",
        category: seriesItem.category || null,
        format: seriesItem.format || "CBR",
        title: seriesItem.title,
        themeTitle: seriesItem.series_title || seriesItem.title,
        subtitle: subParts.join(" · "),
        coverUrl: seriesItem.cover_url,
        actionLabel: "Seriyi Aç",
        progressPct: seriesItem.progress_pct || 0,
        error: null,
      };
    }
    const comic = seriesItem.comics && seriesItem.comics[0];
    return comic ? normalizeShowcaseItemFromComic(comic, false) : null;
  }

  function normalizeShowcaseItemFromComic(comic, insideSeries = false) {
    const hasProgress = Boolean(comic.progress && comic.page_count > 0);
    const currentPage = hasProgress
      ? Math.min(comic.page_count, (comic.progress.page || 0) + 1)
      : 0;
    const pct = hasProgress
      ? Math.min(100, Math.round((currentPage / comic.page_count) * 100))
      : 0;

    const unitLabel = comic.format === "EPUB" ? "bölüm" : "sayfa";
    const subParts = [];
    if (insideSeries && comic.issue_label) subParts.push(`Sayı ${comic.issue_label.replace("#", "")}`);
    if (hasProgress) {
      subParts.push(
        comic.format === "EPUB"
          ? `Bölüm ${currentPage} / ${comic.page_count}`
          : `Sayfa ${currentPage} / ${comic.page_count}`
      );
    } else if (comic.page_count > 0) {
      subParts.push(`${comic.page_count} ${unitLabel}`);
    }

    return {
      key: `comic:${comic.id}`,
      kind: "comic",
      id: comic.id,
      seriesKey: comic.series_key || "",
      category: comic.category || null,
      format: comic.format || "CBR",
      title: comic.title,
      themeTitle: comic.series_title || comic.title,
      subtitle: subParts.join(" · ") || comic.filename,
      coverUrl: comic.page_count > 0 && !comic.error ? comic.cover_url : "",
      actionLabel: hasProgress && pct < 100 ? "Devam Et" : "Oku",
      progressPct: pct,
      error: comic.error || null,
    };
  }

  function activateShowcaseItem(item) {
    if (!item) return;
    if (item.kind === "series") {
      openSeriesView(item.id);
    } else {
      openComicReader(item.id);
    }
  }

  function getSlideTransform(offset, dragPx = 0) {
    let basePct = 0;
    let scale = 1;
    if (offset === -1) {
      basePct = -86;
      scale = 0.76;
    } else if (offset === 1) {
      basePct = 86;
      scale = 0.76;
    } else if (offset <= -2) {
      basePct = -148;
      scale = 0.58;
    } else if (offset >= 2) {
      basePct = 148;
      scale = 0.58;
    }

    if (dragPx !== 0) {
      return `translateX(calc(${basePct}% + ${Math.round(dragPx)}px)) scale(${scale})`;
    }
    return `translateX(${basePct}%) scale(${scale})`;
  }

  // --- Dinamik AI Arka Plan Rengi & Komşu Prefetch ---

  function hexToRgb(hex) {
    const clean = String(hex || "").replace("#", "");
    if (clean.length !== 6) return null;
    const num = parseInt(clean, 16);
    if (Number.isNaN(num)) return null;
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255,
    };
  }

  function buildAmbientGradient(primaryHex, secondaryHex) {
    const p = hexToRgb(primaryHex);
    const s = hexToRgb(secondaryHex) || p;
    if (!p) return "none";
    return (
      `radial-gradient(125% 95% at 18% 14%, rgba(${p.r}, ${p.g}, ${p.b}, 0.66) 0%, transparent 62%), ` +
      `radial-gradient(115% 95% at 84% 84%, rgba(${s.r}, ${s.g}, ${s.b}, 0.6) 0%, transparent 64%), ` +
      `linear-gradient(135deg, rgba(${p.r}, ${p.g}, ${p.b}, 0.46) 0%, rgba(14, 14, 16, 0.68) 52%, rgba(${s.r}, ${s.g}, ${s.b}, 0.42) 100%)`
    );
  }

  function clearAmbientTheme() {
    clearTimeout(state.ambientDebounceTimer);
    state.ambientTransitionSeq += 1;
    state.currentAmbientSignature = "";
    el.ambientLayerA.classList.remove("visible");
    el.ambientLayerB.classList.remove("visible");
  }

  function applyAmbientTheme(colors) {
    if (!colors || !colors.primary) {
      clearAmbientTheme();
      return;
    }

    const signature = `${colors.primary}|${colors.secondary || colors.primary}`;
    if (signature === state.currentAmbientSignature) {
      return;
    }
    state.currentAmbientSignature = signature;
    const seq = ++state.ambientTransitionSeq;

    const incoming = state.activeAmbientLayer === "A" ? el.ambientLayerB : el.ambientLayerA;
    const outgoing = state.activeAmbientLayer === "A" ? el.ambientLayerA : el.ambientLayerB;
    state.activeAmbientLayer = state.activeAmbientLayer === "A" ? "B" : "A";

    incoming.style.background = buildAmbientGradient(
      colors.primary,
      colors.secondary || colors.primary
    );
    // Önceki karede yerleşsin, ardından yumuşakça (0.75s ease) erisin
    requestAnimationFrame(() => {
      if (seq !== state.ambientTransitionSeq) return;
      incoming.classList.add("visible");
      outgoing.classList.remove("visible");
    });
  }

  function getThemeCacheKey(title) {
    return String(title || "").trim().toLocaleLowerCase("tr");
  }

  async function fetchThemeColor(title) {
    const trimmed = String(title || "").trim();
    if (!trimmed) return null;

    const memKey = getThemeCacheKey(trimmed);
    if (state.themeColorCache.has(memKey)) {
      return state.themeColorCache.get(memKey);
    }

    if (state.themeInFlight.has(memKey)) {
      return state.themeInFlight.get(memKey);
    }

    const promise = apiFetch(`/api/theme-color?title=${encodeURIComponent(trimmed)}`)
      .then((data) => {
        if (data && data.active && data.primary) {
          const entry = {
            primary: data.primary,
            secondary: data.secondary || data.primary,
          };
          state.themeColorCache.set(memKey, entry);
          return entry;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        state.themeInFlight.delete(memKey);
      });

    state.themeInFlight.set(memKey, promise);
    return promise;
  }

  function prefetchNeighborThemeColors(activeIdx) {
    if (!state.settings.has_api_key) return;
    const neighborIndices = [activeIdx + 1, activeIdx - 1];
    for (const idx of neighborIndices) {
      if (idx < 0 || idx >= state.showcaseItems.length) continue;
      const neighbor = state.showcaseItems[idx];
      if (!neighbor) continue;
      const title = neighbor.themeTitle || neighbor.title;
      const memKey = getThemeCacheKey(title);
      if (!state.themeColorCache.has(memKey) && !state.themeInFlight.has(memKey)) {
        fetchThemeColor(title);
      }
    }
  }

  function syncShowcaseAmbient() {
    clearTimeout(state.ambientDebounceTimer);

    if (state.layoutMode !== "showcase" || state.readerOpen || !state.showcaseItems.length) {
      clearAmbientTheme();
      return;
    }

    const activeIdx = state.showcaseIndex;
    const activeItem = state.showcaseItems[activeIdx];
    if (!activeItem) {
      clearAmbientTheme();
      return;
    }

    const lookupTitle = activeItem.themeTitle || activeItem.title;
    const memKey = getThemeCacheKey(lookupTitle);

    // Oturum önbelleğinde hazırsa anında (0 ms) geçiş yap
    if (state.themeColorCache.has(memKey)) {
      applyAmbientTheme(state.themeColorCache.get(memKey));
      prefetchNeighborThemeColors(activeIdx);
      return;
    }

    // Hızlı kaydırmada gereksiz Gemini isteğini önlemek için kısa bekleme
    const expectedKey = activeItem.key;
    state.ambientDebounceTimer = setTimeout(async () => {
      const colors = await fetchThemeColor(lookupTitle);
      const current = state.showcaseItems[state.showcaseIndex];
      if (
        state.layoutMode !== "showcase" ||
        state.readerOpen ||
        !current ||
        current.key !== expectedKey
      ) {
        return;
      }
      if (colors) {
        applyAmbientTheme(colors);
        prefetchNeighborThemeColors(state.showcaseIndex);
      } else {
        clearAmbientTheme();
      }
    }, 140);
  }

  // --- Akışkan 3D Kapak Eğilme (Interactive Tilt) & Işık Yansıması ---

  const tiltState = {
    card: null,
    glare: null,
    targetRx: 0,
    targetRy: 0,
    currentRx: 0,
    currentRy: 0,
    targetGx: 50,
    targetGy: 50,
    currentGx: 50,
    currentGy: 50,
    targetGlare: 0,
    currentGlare: 0,
    rafId: null,
  };

  function runTiltFrame() {
    tiltState.rafId = null;
    if (!tiltState.card) return;

    const ease = 0.13;
    tiltState.currentRx += (tiltState.targetRx - tiltState.currentRx) * ease;
    tiltState.currentRy += (tiltState.targetRy - tiltState.currentRy) * ease;
    tiltState.currentGx += (tiltState.targetGx - tiltState.currentGx) * ease;
    tiltState.currentGy += (tiltState.targetGy - tiltState.currentGy) * ease;
    tiltState.currentGlare += (tiltState.targetGlare - tiltState.currentGlare) * ease;

    const settled =
      Math.abs(tiltState.targetRx - tiltState.currentRx) < 0.02 &&
      Math.abs(tiltState.targetRy - tiltState.currentRy) < 0.02 &&
      Math.abs(tiltState.targetGlare - tiltState.currentGlare) < 0.005;

    if (settled) {
      tiltState.currentRx = tiltState.targetRx;
      tiltState.currentRy = tiltState.targetRy;
      tiltState.currentGx = tiltState.targetGx;
      tiltState.currentGy = tiltState.targetGy;
      tiltState.currentGlare = tiltState.targetGlare;
    }

    const isFlat =
      Math.abs(tiltState.currentRx) < 0.01 && Math.abs(tiltState.currentRy) < 0.01;
    tiltState.card.style.transform = isFlat
      ? ""
      : `rotateX(${tiltState.currentRx.toFixed(2)}deg) rotateY(${tiltState.currentRy.toFixed(2)}deg)`;

    if (tiltState.glare) {
      if (tiltState.currentGlare <= 0.005) {
        tiltState.glare.style.opacity = "0";
      } else {
        tiltState.glare.style.background =
          `radial-gradient(circle at ${tiltState.currentGx.toFixed(1)}% ${tiltState.currentGy.toFixed(1)}%, ` +
          `rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0.07) 32%, transparent 62%)`;
        tiltState.glare.style.opacity = tiltState.currentGlare.toFixed(3);
      }
    }

    if (!settled) {
      tiltState.rafId = requestAnimationFrame(runTiltFrame);
    }
  }

  function scheduleTiltFrame() {
    if (tiltState.rafId === null) {
      tiltState.rafId = requestAnimationFrame(runTiltFrame);
    }
  }

  function bindTiltTarget(cardEl, glareEl) {
    if (tiltState.card === cardEl) return;
    // Önceki aktif kartı anında düzleştir
    if (tiltState.card) {
      tiltState.card.style.transform = "";
    }
    if (tiltState.glare) {
      tiltState.glare.style.opacity = "0";
    }
    tiltState.card = cardEl;
    tiltState.glare = glareEl;
    tiltState.currentRx = 0;
    tiltState.currentRy = 0;
    tiltState.targetRx = 0;
    tiltState.targetRy = 0;
    tiltState.currentGlare = 0;
    tiltState.targetGlare = 0;
  }

  function resetActiveTilt() {
    tiltState.targetRx = 0;
    tiltState.targetRy = 0;
    tiltState.targetGlare = 0;
    if (tiltState.card) {
      scheduleTiltFrame();
    }
  }

  function handleActiveSlideMouseMove(slide, ev) {
    if (!slide.classList.contains("is-active") || state.showcaseDragActive) return;
    const card = slide.querySelector(".showcase-card-3d");
    const glare = slide.querySelector(".showcase-glare");
    if (!card) return;

    bindTiltTarget(card, glare);
    const rect = slide.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height));
    const maxDeg = 11;

    tiltState.targetRy = (nx - 0.5) * 2 * maxDeg;
    tiltState.targetRx = -(ny - 0.5) * 2 * maxDeg;
    tiltState.targetGx = nx * 100;
    tiltState.targetGy = ny * 100;
    tiltState.targetGlare = 1;
    scheduleTiltFrame();
  }

  function renderShowcase(items) {
    state.showcaseItems = items;
    if (!items.length) {
      el.showcaseView.classList.add("hidden");
      el.showcaseTrack.innerHTML = "";
      clearAmbientTheme();
      return;
    }

    state.showcaseIndex = Math.max(0, Math.min(state.showcaseIndex, items.length - 1));
    el.showcaseView.classList.remove("hidden");

    updateShowcaseDom(0);
    syncShowcaseAmbient();
  }

  function updateShowcaseDom(dragPx = 0) {
    const items = state.showcaseItems;
    if (!items.length) return;

    const activeIdx = state.showcaseIndex;
    const minIdx = Math.max(0, activeIdx - 2);
    const maxIdx = Math.min(items.length - 1, activeIdx + 2);

    const neededKeys = new Set();
    for (let i = minIdx; i <= maxIdx; i++) {
      neededKeys.add(items[i].key);
    }

    // Görünür pencere dışındaki öğeleri temizle
    const existingByKey = new Map();
    for (const node of Array.from(el.showcaseTrack.children)) {
      const key = node.dataset.key;
      if (!neededKeys.has(key)) {
        node.remove();
      } else {
        existingByKey.set(key, node);
      }
    }

    for (let i = minIdx; i <= maxIdx; i++) {
      const item = items[i];
      const offset = i - activeIdx;
      let slide = existingByKey.get(item.key);
      const isNew = !slide;

      if (isNew) {
        slide = document.createElement("div");
        slide.className = "showcase-slide";
        slide.dataset.key = item.key;

        const card3d = document.createElement("div");
        card3d.className = "showcase-card-3d";

        if (item.coverUrl) {
          const img = document.createElement("img");
          img.alt = item.title;
          img.src = item.coverUrl;
          img.draggable = false;
          img.onerror = () => {
            img.remove();
            const fb = document.createElement("div");
            fb.className = "showcase-slide-fallback";
            fb.textContent = item.title;
            card3d.appendChild(fb);
          };
          card3d.appendChild(img);
        } else {
          const fb = document.createElement("div");
          fb.className = "showcase-slide-fallback";
          fb.textContent = item.error || item.title;
          card3d.appendChild(fb);
        }

        const glare = document.createElement("div");
        glare.className = "showcase-glare";
        card3d.appendChild(glare);
        slide.appendChild(card3d);

        slide.addEventListener("mousemove", (ev) => handleActiveSlideMouseMove(slide, ev));
        slide.addEventListener("mouseleave", () => {
          if (slide.classList.contains("is-active")) {
            resetActiveTilt();
          }
        });

        slide.addEventListener("click", () => {
          if (state.showcaseDidDrag) return;
          const idx = Number(slide.dataset.index);
          if (idx === state.showcaseIndex) {
            activateShowcaseItem(state.showcaseItems[idx]);
          } else {
            goToShowcase(idx);
          }
        });

        // Yeni giren kapak kenardan yumuşakça kayarak gelsin
        const entryOffset = offset === 0 ? 0 : offset > 0 ? offset + 1 : offset - 1;
        slide.style.transform = getSlideTransform(entryOffset, 0);
        slide.style.opacity = "0";
        el.showcaseTrack.appendChild(slide);
      }

      slide.dataset.index = String(i);
      slide.classList.toggle("is-active", offset === 0);
      slide.classList.toggle("is-side", Math.abs(offset) === 1);
      slide.classList.toggle("is-far", Math.abs(offset) >= 2);
      slide.setAttribute("aria-hidden", offset === 0 ? "false" : "true");

      if (offset !== 0) {
        const innerCard = slide.querySelector(".showcase-card-3d");
        const innerGlare = slide.querySelector(".showcase-glare");
        if (innerCard) innerCard.style.transform = "";
        if (innerGlare) innerGlare.style.opacity = "0";
      }

      const applyFinalPos = () => {
        slide.style.opacity = "";
        slide.style.transform = getSlideTransform(offset, dragPx);
      };

      if (isNew && dragPx === 0) {
        requestAnimationFrame(applyFinalPos);
      } else {
        applyFinalPos();
      }
    }

    // Alt bilgi ve kontrolleri güncelle
    const active = items[activeIdx];
    closeCategoryPopover();
    el.showcaseTitle.textContent = active.title;
    el.showcaseTitle.title = active.title;

    const fmtText = String(active.format || "").toUpperCase();
    el.showcaseFormatBadge.textContent = fmtText || "CBR";
    el.showcaseFormatBadge.classList.toggle("is-pdf", fmtText === "PDF");
    el.showcaseFormatBadge.classList.toggle("is-epub", fmtText === "EPUB");

    if (active.category) {
      el.showcaseCategoryText.textContent = trCat(active.category);
      el.showcaseCategoryBadge.classList.remove("is-unset");
    } else {
      el.showcaseCategoryText.textContent = state.settings.language === "en" ? "Category +" : "Kategori +";
      el.showcaseCategoryBadge.classList.add("is-unset");
    }

    el.showcaseSubtitle.textContent = active.subtitle;
    const translatedAction =
      active.actionLabel === "Seriyi Aç"
        ? t("openSeries")
        : active.actionLabel === "Devam Et"
          ? t("continueReading")
          : active.actionLabel === "Oku"
            ? t("readNow")
            : active.actionLabel;
    el.showcaseActionBtn.textContent = translatedAction;
    el.showcaseCounter.textContent = `${activeIdx + 1} / ${items.length}`;

    if (active.progressPct > 0) {
      el.showcaseProgressWrap.classList.remove("hidden");
      el.showcaseProgressFill.style.width = `${active.progressPct}%`;
    } else {
      el.showcaseProgressWrap.classList.add("hidden");
    }

    el.showcasePrevBtn.disabled = activeIdx <= 0;
    el.showcaseNextBtn.disabled = activeIdx >= items.length - 1;
  }

  function goToShowcase(index) {
    if (!state.showcaseItems.length) return;
    const clamped = Math.max(0, Math.min(index, state.showcaseItems.length - 1));
    if (clamped === state.showcaseIndex) {
      updateShowcaseDom(0);
      return;
    }
    state.showcaseIndex = clamped;
    bindTiltTarget(null, null);
    updateShowcaseDom(0);
    syncShowcaseAmbient();
  }

  function stepShowcase(delta) {
    goToShowcase(state.showcaseIndex + delta);
  }

  // --- Liste / Izgara Kart Oluşturucuları ---

  function createComicCard(comic, { showIssueBadge = false } = {}) {
    const card = document.createElement("article");
    card.className = `comic-card${comic.error ? " has-error" : ""}`;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `${comic.title} çizgi romanını aç`);

    const coverWrap = document.createElement("div");
    coverWrap.className = "cover-wrap";

    if (comic.page_count > 0 && !comic.error) {
      const img = document.createElement("img");
      img.className = "cover-img";
      img.loading = "lazy";
      img.alt = comic.title;
      img.src = comic.cover_url;
      img.onerror = () => {
        img.remove();
        const fb = document.createElement("div");
        fb.className = "cover-fallback";
        fb.textContent = "Kapak yüklenemedi";
        coverWrap.appendChild(fb);
      };
      coverWrap.appendChild(img);
    } else {
      const fb = document.createElement("div");
      fb.className = "cover-fallback";
      fb.textContent = comic.error || "Görsel bulunamadı";
      coverWrap.appendChild(fb);
    }

    if (showIssueBadge && comic.issue_label) {
      const issueBadge = document.createElement("span");
      issueBadge.className = "badge badge-issue";
      issueBadge.textContent = comic.issue_label;
      coverWrap.appendChild(issueBadge);
    } else {
      const formatBadge = document.createElement("span");
      const fmtUp = String(comic.format || "").toUpperCase();
      formatBadge.className = `badge badge-format${fmtUp === "PDF" ? " is-pdf" : ""}${fmtUp === "EPUB" ? " is-epub" : ""}`;
      formatBadge.textContent = fmtUp;
      coverWrap.appendChild(formatBadge);
    }

    if (comic.page_count > 0) {
      const pagesBadge = document.createElement("span");
      pagesBadge.className = "badge badge-pages";
      pagesBadge.textContent = comic.format === "EPUB" ? `${comic.page_count} böl.` : `${comic.page_count} sf.`;
      coverWrap.appendChild(pagesBadge);
    }

    if (comic.progress && comic.page_count > 0) {
      const pct = Math.min(100, Math.round(((comic.progress.page + 1) / comic.page_count) * 100));
      const track = document.createElement("div");
      track.className = "card-progress-track";
      const fill = document.createElement("div");
      fill.className = "card-progress-fill";
      fill.style.width = `${pct}%`;
      track.appendChild(fill);
      coverWrap.appendChild(track);
    }

    const info = document.createElement("div");
    info.className = "comic-info";

    const title = document.createElement("div");
    title.className = "comic-title";
    title.textContent = comic.title;
    title.title = comic.filename;
    info.appendChild(title);

    const sub = document.createElement("div");
    sub.className = "comic-sub";
    const parts = [];
    if (!showIssueBadge && comic.category) parts.push(comic.category);
    if (!showIssueBadge && comic.folder) parts.push(comic.folder);
    if (showIssueBadge && comic.format) parts.push(comic.format);
    if (comic.progress && comic.page_count > 0) {
      parts.push(`Sayfa ${comic.progress.page + 1}/${comic.page_count}`);
    } else if (comic.size_mb) {
      parts.push(`${comic.size_mb} MB`);
    }
    sub.textContent = parts.join(" · ") || comic.filename;
    info.appendChild(sub);

    const menuBtn = document.createElement("button");
    menuBtn.type = "button";
    menuBtn.className = "card-menu-btn";
    menuBtn.title = t("assignCategoryBtn");
    menuBtn.setAttribute("aria-label", t("assignCategoryBtn"));
    menuBtn.innerHTML =
      '<svg class="icon-xs" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
    const menuTarget = {
      seriesKey: comic.series_key || comic.id,
      title: comic.series_title || comic.title,
      themeTitle: comic.series_title || comic.title,
      category: comic.category || "",
    };
    menuBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      openItemCategoryMenu(menuTarget, { anchorEl: menuBtn });
    });
    coverWrap.appendChild(menuBtn);

    card.appendChild(coverWrap);
    card.appendChild(info);

    const openHandler = () => openComicReader(comic.id);
    card.addEventListener("click", openHandler);
    card.addEventListener("contextmenu", (ev) => {
      ev.preventDefault();
      openItemCategoryMenu(menuTarget, { x: ev.clientX, y: ev.clientY });
    });
    card.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openHandler();
      }
    });

    return card;
  }

  function createSeriesCard(seriesItem) {
    const card = document.createElement("article");
    card.className = "comic-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `${seriesItem.title} serisini aç (${seriesItem.count} sayı)`);

    const coverWrap = document.createElement("div");
    coverWrap.className = "cover-wrap";

    if (seriesItem.cover_url) {
      const img = document.createElement("img");
      img.className = "cover-img";
      img.loading = "lazy";
      img.alt = seriesItem.title;
      img.src = seriesItem.cover_url;
      img.onerror = () => {
        img.remove();
        const fb = document.createElement("div");
        fb.className = "cover-fallback";
        fb.textContent = "Kapak yüklenemedi";
        coverWrap.appendChild(fb);
      };
      coverWrap.appendChild(img);
    } else {
      const fb = document.createElement("div");
      fb.className = "cover-fallback";
      fb.textContent = "Kapak yok";
      coverWrap.appendChild(fb);
    }

    const formatBadge = document.createElement("span");
    const fmtUp = String(seriesItem.format || "").toUpperCase();
    formatBadge.className = `badge badge-format${fmtUp === "PDF" ? " is-pdf" : ""}${fmtUp === "EPUB" ? " is-epub" : ""}`;
    formatBadge.textContent = fmtUp;
    coverWrap.appendChild(formatBadge);

    const countBadge = document.createElement("span");
    countBadge.className = "badge badge-count";
    countBadge.textContent = `${seriesItem.count} sayı`;
    coverWrap.appendChild(countBadge);

    if (seriesItem.progress_pct > 0) {
      const track = document.createElement("div");
      track.className = "card-progress-track";
      const fill = document.createElement("div");
      fill.className = "card-progress-fill";
      fill.style.width = `${seriesItem.progress_pct}%`;
      track.appendChild(fill);
      coverWrap.appendChild(track);
    }

    const info = document.createElement("div");
    info.className = "comic-info";

    const title = document.createElement("div");
    title.className = "comic-title";
    title.textContent = seriesItem.title;
    title.title = seriesItem.title;
    info.appendChild(title);

    const sub = document.createElement("div");
    sub.className = "comic-sub";
    const parts = [];
    if (seriesItem.category) parts.push(seriesItem.category);
    parts.push(`${seriesItem.count} sayı`);
    if (seriesItem.completed_count > 0) {
      parts.push(`${seriesItem.completed_count}/${seriesItem.count} bitti`);
    } else if (seriesItem.total_pages > 0) {
      parts.push(`${seriesItem.total_pages} sf.`);
    }
    sub.textContent = parts.join(" · ");
    info.appendChild(sub);

    const menuBtn = document.createElement("button");
    menuBtn.type = "button";
    menuBtn.className = "card-menu-btn";
    menuBtn.title = t("assignCategoryBtn");
    menuBtn.setAttribute("aria-label", t("assignCategoryBtn"));
    menuBtn.innerHTML =
      '<svg class="icon-xs" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
    const seriesMenuTarget = {
      seriesKey: seriesItem.series_key || seriesItem.id,
      title: seriesItem.title,
      themeTitle: seriesItem.series_title || seriesItem.title,
      category: seriesItem.category || "",
    };
    menuBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      openItemCategoryMenu(seriesMenuTarget, { anchorEl: menuBtn });
    });
    coverWrap.appendChild(menuBtn);

    card.appendChild(coverWrap);
    card.appendChild(info);

    const openHandler = () => openSeriesView(seriesItem.id);
    card.addEventListener("click", openHandler);
    card.addEventListener("contextmenu", (ev) => {
      ev.preventDefault();
      openItemCategoryMenu(seriesMenuTarget, { x: ev.clientX, y: ev.clientY });
    });
    card.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openHandler();
      }
    });

    return card;
  }

  // --- AI Ön Okuma Rehberi ("Öncesinde Ne Okumalı?") ---

  async function openPrerequisitesModal(target, forceRefresh = false) {
    if (!target || !target.title) return;
    state.currentPrereqTarget = target;

    el.prereqTargetTitle.textContent = target.title;
    el.prereqError.classList.add("hidden");
    el.prereqContent.classList.add("hidden");
    el.prereqLoading.classList.remove("hidden");
    el.prereqRefreshBtn.disabled = true;
    openModal(el.prereqModal);

    try {
      const data = await apiFetch("/api/ai/prerequisites", {
        method: "POST",
        body: JSON.stringify({
          target_id: target.id || "",
          target_kind: target.kind || "series",
          title: target.themeTitle || target.title,
          force_refresh: forceRefresh,
        }),
      });
      renderPrerequisitesData(data);
    } catch (err) {
      el.prereqError.textContent = err.message;
      el.prereqError.classList.remove("hidden");
    } finally {
      el.prereqLoading.classList.add("hidden");
      el.prereqRefreshBtn.disabled = false;
    }
  }

  function renderPrerequisitesData(data) {
    el.prereqInLibraryList.innerHTML = "";
    el.prereqMissingList.innerHTML = "";

    const summary = (data && data.summary) || "";
    el.prereqSummary.textContent = summary;
    el.prereqSummary.classList.toggle("hidden", !summary);

    const inLib = (data && Array.isArray(data.in_library) && data.in_library) || [];
    const missing = (data && Array.isArray(data.missing) && data.missing) || [];

    el.prereqInLibCount.textContent = `${inLib.length} öneri`;
    el.prereqMissingCount.textContent = `${missing.length} öneri`;

    if (inLib.length === 0) {
      const note = document.createElement("div");
      note.className = "prereq-empty-note";
      note.textContent = "Kütüphanende bundan önce okunması gereken doğrudan bir sayı/seri bulunmuyor.";
      el.prereqInLibraryList.appendChild(note);
    } else {
      const frag = document.createDocumentFragment();
      for (const item of inLib) {
        const row = document.createElement("div");
        row.className = "prereq-item is-clickable";
        row.tabIndex = 0;
        row.setAttribute("role", "button");
        row.setAttribute("aria-label", `${item.title} okuyucuda aç`);

        const thumb = document.createElement("div");
        thumb.className = "prereq-thumb";
        if (item.cover_url) {
          const img = document.createElement("img");
          img.loading = "lazy";
          img.alt = item.title;
          img.src = item.cover_url;
          img.onerror = () => img.remove();
          thumb.appendChild(img);
        }

        const info = document.createElement("div");
        info.className = "prereq-item-info";

        const top = document.createElement("div");
        top.className = "prereq-item-top";

        const titleEl = document.createElement("span");
        titleEl.className = "prereq-item-title";
        titleEl.textContent = item.title;

        const isBonus = String(item.priority || "").toLowerCase().includes("bonus");
        const tag = document.createElement("span");
        tag.className = `order-tag ${isBonus ? "order-tag-optional" : "order-tag-main"}`;
        tag.textContent = item.priority || "Zorunlu / Önerilen";

        top.appendChild(titleEl);
        top.appendChild(tag);

        const reasonEl = document.createElement("div");
        reasonEl.className = "prereq-item-reason";
        reasonEl.textContent = item.reason || "";

        info.appendChild(top);
        if (item.reason) info.appendChild(reasonEl);

        const actionEl = document.createElement("span");
        actionEl.className = "prereq-item-action";
        actionEl.textContent = "Oku →";

        row.appendChild(thumb);
        row.appendChild(info);
        row.appendChild(actionEl);

        const openHandler = () => {
          closeModal(el.prereqModal);
          if (item.open_comic_id) {
            openComicReader(item.open_comic_id);
          }
        };
        row.addEventListener("click", openHandler);
        row.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            openHandler();
          }
        });

        frag.appendChild(row);
      }
      el.prereqInLibraryList.appendChild(frag);
    }

    if (missing.length === 0) {
      const note = document.createElement("div");
      note.className = "prereq-empty-note";
      note.textContent = "Ek bir ön okuma önerisi yok; doğrudan başlayabilirsiniz.";
      el.prereqMissingList.appendChild(note);
    } else {
      const frag = document.createDocumentFragment();
      for (const item of missing) {
        const row = document.createElement("div");
        row.className = "prereq-item";

        const info = document.createElement("div");
        info.className = "prereq-item-info";

        const titleEl = document.createElement("span");
        titleEl.className = "prereq-item-title";
        titleEl.textContent = item.title;

        const reasonEl = document.createElement("div");
        reasonEl.className = "prereq-item-reason";
        reasonEl.textContent = item.reason || "";

        info.appendChild(titleEl);
        if (item.reason) info.appendChild(reasonEl);

        row.appendChild(info);
        frag.appendChild(row);
      }
      el.prereqMissingList.appendChild(frag);
    }

    el.prereqContent.classList.remove("hidden");
  }

  // --- AI Okuma Sıraları (Reading Orders) ---

  async function loadReadingOrders(silent = false) {
    if (!silent) {
      el.ordersLoading.classList.remove("hidden");
      el.ordersLoadingText.textContent = "Kayıtlı okuma sıraları yükleniyor...";
    }
    try {
      const data = await apiFetch("/api/ai/reading-orders");
      state.readingOrders = (data && data.orders) || [];
      state.readingOrdersLoaded = true;
      if (state.activeOrderId && !state.readingOrders.some((o) => o.id === state.activeOrderId)) {
        state.activeOrderId = null;
      }
      if (state.viewMode === "orders") {
        renderReadingOrders();
      }
    } catch (err) {
      if (!silent) showToast(err.message, "error");
    } finally {
      if (!silent) el.ordersLoading.classList.add("hidden");
    }
  }

  async function generateReadingOrders(customQuery = "") {
    if (!state.comics.length) {
      showToast("Önce çizgi roman klasörünüzü seçin.", "error");
      return;
    }

    const cleaned = customQuery.trim();
    el.autoGenerateOrdersBtn.disabled = true;
    el.createCustomOrderBtn.disabled = true;
    el.ordersEmptyGenerateBtn.disabled = true;
    el.ordersEmpty.classList.add("hidden");
    el.ordersLoadingText.textContent = "Hazırlanıyor...";
    el.ordersLoading.classList.remove("hidden");

    try {
      const data = await apiFetch("/api/ai/reading-orders", {
        method: "POST",
        body: JSON.stringify({ query: cleaned, replace_auto: !cleaned }),
      });
      state.readingOrders = (data && data.orders) || [];
      state.readingOrdersLoaded = true;
      if (cleaned) {
        el.customOrderInput.value = "";
        if (state.readingOrders.length > 0) {
          state.activeOrderId = state.readingOrders[0].id;
        }
        showToast("Özel okuma sırası oluşturuldu.", "success");
      } else {
        state.activeOrderId = null;
        showToast(`${data.created_count || state.readingOrders.length} okuma sırası oluşturuldu.`, "success");
      }
      renderReadingOrders();
    } catch (err) {
      showToast(err.message, "error");
      renderReadingOrders();
    } finally {
      el.ordersLoading.classList.add("hidden");
      el.autoGenerateOrdersBtn.disabled = false;
      el.createCustomOrderBtn.disabled = false;
      el.ordersEmptyGenerateBtn.disabled = false;
    }
  }

  async function deleteReadingOrder(orderId) {
    try {
      const data = await apiFetch(`/api/ai/reading-orders/${encodeURIComponent(orderId)}`, {
        method: "DELETE",
      });
      state.readingOrders = (data && data.orders) || [];
      if (state.activeOrderId === orderId) {
        state.activeOrderId = null;
      }
      showToast("Okuma sırası silindi.", "success");
      renderReadingOrders();
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  function getActiveOrder() {
    if (!state.activeOrderId) return null;
    return state.readingOrders.find((o) => o.id === state.activeOrderId) || null;
  }

  function getVisibleOrderItems(order) {
    if (!order || !Array.isArray(order.items)) return [];
    if (!state.hideOptionalInOrder) return order.items;
    return order.items.filter((it) => !it.is_optional);
  }

  function openComicFromReadingOrder(order, comicId) {
    const visibleItems = getVisibleOrderItems(order);
    state.activeReadingQueue = {
      orderId: order.id,
      title: order.title,
      items: visibleItems.map((it) => ({
        comic_id: it.comic_id,
        title: (it.comic && it.comic.title) || "",
      })),
    };
    openComicReader(comicId, { preserveQueue: true });
  }

  function getNextComicInQueue() {
    if (!state.activeReadingQueue || !state.currentComic) return null;
    const queue = state.activeReadingQueue.items || [];
    const idx = queue.findIndex((it) => it.comic_id === state.currentComic.id);
    if (idx < 0 || idx >= queue.length - 1) return null;
    return queue[idx + 1];
  }

  function updateNextIssueButton() {
    const nextItem = getNextComicInQueue();
    if (!nextItem) {
      el.nextIssueBtn.classList.add("hidden");
      el.nextIssueBtn.disabled = true;
      return;
    }

    const isLastPage = state.totalPages > 0 && state.currentPage >= state.totalPages - 1;
    el.nextIssueBtn.classList.remove("hidden");
    el.nextIssueBtn.disabled = !isLastPage;
    el.nextIssueBtn.classList.toggle("btn-primary", isLastPage);
    el.nextIssueBtn.classList.toggle("btn-secondary", !isLastPage);
    el.nextIssueBtn.title = isLastPage
      ? `Sonraki sayıya geç: ${nextItem.title}`
      : `Sayının sonuna gelindiğinde aktif olur: ${nextItem.title}`;
  }

  function renderReadingOrders() {
    el.ordersGrid.innerHTML = "";
    el.orderItemsList.innerHTML = "";

    const activeOrder = getActiveOrder();

    // 1) Seçili Okuma Sırası Detay Görünümü
    if (activeOrder) {
      el.ordersOverview.classList.add("hidden");
      el.orderDetailView.classList.remove("hidden");

      el.orderDetailTitle.textContent = activeOrder.title;
      el.orderDetailDesc.textContent = activeOrder.description || "";
      el.orderDetailDesc.classList.toggle("hidden", !activeOrder.description);

      const statParts = [`${activeOrder.total_count} sayı`];
      if (activeOrder.optional_count > 0) {
        statParts.push(`${activeOrder.main_count} ana · ${activeOrder.optional_count} opsiyonel`);
      }
      if (activeOrder.progress_pct > 0) {
        statParts.push(`%${activeOrder.progress_pct} okundu`);
      }
      el.orderDetailStats.textContent = statParts.join(" · ");

      el.toggleOptionalBtn.classList.toggle("hidden", activeOrder.optional_count <= 0);
      el.toggleOptionalBtn.textContent = state.hideOptionalInOrder
        ? `Opsiyonelleri Göster (${activeOrder.optional_count})`
        : "Opsiyonelleri Gizle";

      const visibleItems = getVisibleOrderItems(activeOrder);
      el.orderContinueLabel.textContent =
        activeOrder.last_read_at > 0 ? "Devam Et" : "Okumaya Başla";
      el.orderContinueBtn.onclick = () => {
        const targetId =
          (visibleItems.some((i) => i.comic_id === activeOrder.resume_comic_id) &&
            activeOrder.resume_comic_id) ||
          (visibleItems[0] && visibleItems[0].comic_id);
        if (targetId) openComicFromReadingOrder(activeOrder, targetId);
      };

      const fragment = document.createDocumentFragment();
      visibleItems.forEach((item, idx) => {
        const comic = item.comic || {};
        const row = document.createElement("div");
        row.className = `order-item-row${item.is_optional ? " is-optional" : ""}${item.is_completed ? " is-completed" : ""}`;
        row.tabIndex = 0;
        row.setAttribute("role", "button");

        const step = document.createElement("div");
        step.className = "order-step-num";
        step.textContent = String(idx + 1);

        const thumb = document.createElement("div");
        thumb.className = "order-item-thumb";
        if (comic.cover_url) {
          const img = document.createElement("img");
          img.loading = "lazy";
          img.alt = comic.title || "";
          img.src = comic.cover_url;
          img.onerror = () => img.remove();
          thumb.appendChild(img);
        }

        const info = document.createElement("div");
        info.className = "order-item-info";

        const top = document.createElement("div");
        top.className = "order-item-top";

        const titleEl = document.createElement("span");
        titleEl.className = "order-item-title";
        titleEl.textContent = comic.title || item.comic_id;

        const tag = document.createElement("span");
        tag.className = `order-tag ${item.is_optional ? "order-tag-optional" : "order-tag-main"}`;
        tag.textContent = item.is_optional ? "Opsiyonel" : "Ana Hikâye";

        top.appendChild(titleEl);
        top.appendChild(tag);

        const noteEl = document.createElement("div");
        noteEl.className = "order-item-note";
        noteEl.textContent = item.note || "";

        info.appendChild(top);
        if (item.note) info.appendChild(noteEl);

        const right = document.createElement("div");
        right.className = "order-item-right";

        if (item.is_completed) {
          const doneSpan = document.createElement("span");
          doneSpan.className = "order-status-done";
          doneSpan.textContent = "Okundu";
          right.appendChild(doneSpan);
        } else if (comic.progress && comic.page_count > 0) {
          const pSpan = document.createElement("span");
          pSpan.textContent = `Sayfa ${(comic.progress.page || 0) + 1} / ${comic.page_count}`;
          right.appendChild(pSpan);
        } else if (comic.page_count > 0) {
          const pSpan = document.createElement("span");
          pSpan.textContent = `${comic.page_count} sf.`;
          right.appendChild(pSpan);
        }

        row.appendChild(step);
        row.appendChild(thumb);
        row.appendChild(info);
        row.appendChild(right);

        const openHandler = () => openComicFromReadingOrder(activeOrder, item.comic_id);
        row.addEventListener("click", openHandler);
        row.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            openHandler();
          }
        });

        fragment.appendChild(row);
      });

      el.orderItemsList.appendChild(fragment);
      return;
    }

    // 2) Okuma Sıraları Event Kartları Görünümü
    el.orderDetailView.classList.add("hidden");
    el.ordersOverview.classList.remove("hidden");

    const q = state.searchQuery.trim().toLocaleLowerCase("tr");
    const filteredOrders = state.readingOrders.filter((o) => {
      if (!q) return true;
      if ((o.title || "").toLocaleLowerCase("tr").includes(q)) return true;
      if ((o.description || "").toLocaleLowerCase("tr").includes(q)) return true;
      return (o.items || []).some((it) =>
        ((it.comic && it.comic.title) || "").toLocaleLowerCase("tr").includes(q)
      );
    });

    el.ordersCountLabel.textContent =
      state.readingOrders.length > 0 ? `${state.readingOrders.length} okuma sırası` : "";

    if (!state.readingOrdersLoaded) {
      el.ordersEmpty.classList.add("hidden");
      return;
    }

    if (filteredOrders.length === 0) {
      el.ordersEmpty.classList.remove("hidden");
      return;
    }

    el.ordersEmpty.classList.add("hidden");
    const fragment = document.createDocumentFragment();

    for (const order of filteredOrders) {
      const card = document.createElement("article");
      card.className = "order-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `${order.title} okuma sırasını aç`);

      const coverBox = document.createElement("div");
      coverBox.className = "order-card-cover";
      if (order.cover_url) {
        const img = document.createElement("img");
        img.loading = "lazy";
        img.alt = order.title;
        img.src = order.cover_url;
        img.onerror = () => img.remove();
        coverBox.appendChild(img);
      }

      const body = document.createElement("div");
      body.className = "order-card-body";

      const top = document.createElement("div");
      top.className = "order-card-top";

      const title = document.createElement("h3");
      title.className = "order-card-title";
      title.textContent = order.title;

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "order-delete-btn";
      delBtn.title = "Bu okuma sırasını sil";
      delBtn.setAttribute("aria-label", "Okuma sırasını sil");
      delBtn.innerHTML =
        '<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
      delBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        deleteReadingOrder(order.id);
      });

      top.appendChild(title);
      top.appendChild(delBtn);

      const desc = document.createElement("p");
      desc.className = "order-card-desc";
      desc.textContent = order.description || `${order.total_count} çizgi romanlık okuma sırası`;

      const footer = document.createElement("div");
      footer.className = "order-card-footer";

      const meta = document.createElement("div");
      meta.className = "order-card-meta";
      const leftMeta = document.createElement("span");
      leftMeta.textContent =
        order.optional_count > 0
          ? `${order.main_count} ana · ${order.optional_count} opsiyonel`
          : `${order.total_count} sayı`;
      const rightMeta = document.createElement("span");
      rightMeta.textContent = order.progress_pct > 0 ? `%${order.progress_pct}` : `${order.total_pages} sf.`;
      meta.appendChild(leftMeta);
      meta.appendChild(rightMeta);

      const prog = document.createElement("div");
      prog.className = "order-card-progress";
      const fill = document.createElement("div");
      fill.className = "order-card-progress-fill";
      fill.style.width = `${order.progress_pct || 0}%`;
      prog.appendChild(fill);

      footer.appendChild(meta);
      footer.appendChild(prog);

      body.appendChild(top);
      body.appendChild(desc);
      body.appendChild(footer);

      card.appendChild(coverBox);
      card.appendChild(body);

      const openHandler = () => {
        state.activeOrderId = order.id;
        renderReadingOrders();
        window.scrollTo({ top: 0 });
      };
      card.addEventListener("click", openHandler);
      card.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          openHandler();
        }
      });

      fragment.appendChild(card);
    }

    el.ordersGrid.appendChild(fragment);
  }

  // --- Arşiv / Seri Gruplama & Kuyruk Tabanlı İndirme Yöneticisi ---

  function stopDownloadQueuePolling() {
    if (state.downloadQueuePollTimer) {
      clearInterval(state.downloadQueuePollTimer);
      state.downloadQueuePollTimer = null;
    }
  }

  function startDownloadQueuePolling() {
    if (state.downloadQueuePollTimer) return;
    state.downloadQueuePollTimer = setInterval(async () => {
      await fetchDownloadQueueOnce();
    }, 850);
  }

  function setDownloadManagerOpen(isOpen) {
    state.downloadManagerOpen = Boolean(isOpen);
    el.downloadManagerDrawer.classList.toggle("hidden", !state.downloadManagerOpen);
    if (state.downloadManagerOpen) {
      renderDownloadManager();
      fetchDownloadQueueOnce();
    }
  }

  async function refreshLibraryDataSilently() {
    try {
      const data = await apiFetch("/api/library?refresh=false");
      state.comics = data.comics || [];
      state.series = data.series || [];
      state.stats = data.stats || state.stats;
      state.tools = { ...state.tools, ...(data.tools || {}) };
      updateStatusIndicators();
      if (state.viewMode !== "archive" && state.viewMode !== "orders" && !state.readerOpen && !state.epubOpen) {
        renderLibrary();
      }
    } catch {
      // Sessizce geç
    }
  }

  function archiveIssueSort(a, b) {
    const aHas = a.issue_number !== null && a.issue_number !== undefined;
    const bHas = b.issue_number !== null && b.issue_number !== undefined;
    if (aHas && bHas && a.issue_number !== b.issue_number) {
      return a.issue_number - b.issue_number;
    }
    if (aHas !== bHas) return aHas ? -1 : 1;
    return String(a.title || "").localeCompare(String(b.title || ""), "tr", { numeric: true });
  }

  function syncQueueToArchiveItems(jobs) {
    const jobMap = new Map(jobs.map((j) => [j.item_id, j]));
    let anyNewlyCompleted = false;
    let firstCompletedTitle = "";

    for (const item of state.archiveItems) {
      const job = jobMap.get(item.id);
      if (!job) {
        if (item.download_status === "downloading" || item.download_status === "queued") {
          item.download_status = item.downloaded ? "completed" : "idle";
          item.progress_pct = item.downloaded ? 100 : 0;
          item.download_message = "";
        }
        continue;
      }

      const prevStatus = item.download_status;
      item.download_status = job.status || "idle";
      item.progress_pct = Number(job.progress_pct) || 0;
      item.download_message = job.message || "";
      if (job.comic_id) item.comic_id = job.comic_id;

      if (job.status === "completed") {
        item.downloaded = true;
        item.progress_pct = 100;
        if (prevStatus !== "completed" && !state.notifiedCompletedIds.has(job.item_id)) {
          state.notifiedCompletedIds.add(job.item_id);
          anyNewlyCompleted = true;
          if (!firstCompletedTitle) firstCompletedTitle = item.title || job.title || "Dosya";
        }
      }
    }

    for (const job of jobs) {
      if (
        job.status === "completed" &&
        !state.notifiedCompletedIds.has(job.item_id) &&
        state.downloadQueueJobs.some(
          (prev) =>
            prev.item_id === job.item_id &&
            (prev.status === "downloading" || prev.status === "queued")
        )
      ) {
        state.notifiedCompletedIds.add(job.item_id);
        anyNewlyCompleted = true;
        if (!firstCompletedTitle) firstCompletedTitle = job.title || "Dosya";
      }
    }

    return { anyNewlyCompleted, firstCompletedTitle };
  }

  async function fetchDownloadQueueOnce() {
    try {
      const data = await apiFetch("/api/remote/queue");
      const jobs = Array.isArray(data.jobs) ? data.jobs : [];
      const summary = data.summary || {
        active: 0,
        queued: 0,
        completed: 0,
        error: 0,
        cancelled: 0,
        total: jobs.length,
      };

      const { anyNewlyCompleted, firstCompletedTitle } = syncQueueToArchiveItems(jobs);

      state.downloadQueueJobs = jobs;
      state.downloadQueueSummary = summary;

      renderDownloadManager();
      if (state.viewMode === "archive") {
        renderArchiveList();
      }

      if (anyNewlyCompleted) {
        await refreshLibraryDataSilently();
        showToast(`"${firstCompletedTitle}" kütüphaneye eklendi.`, "success");
      }

      const hasPending = (summary.active || 0) + (summary.queued || 0) > 0;
      if (hasPending) {
        startDownloadQueuePolling();
      } else {
        stopDownloadQueuePolling();
      }
    } catch {
      // Geçici bağlantı sorununda sessizce geç
    }
  }

  function formatDownloadStatusLabel(status) {
    const isEn = state.settings.language === "en";
    switch (status) {
      case "downloading":
        return isEn ? "Downloading" : "İndiriliyor";
      case "queued":
        return t("archiveQueued");
      case "completed":
        return isEn ? "Completed" : "Tamamlandı";
      case "error":
        return isEn ? "Error" : "Hata";
      case "cancelled":
        return t("archiveCancel");
      default:
        return isEn ? "Ready" : "Hazır";
    }
  }

  function renderDownloadManager() {
    const s = state.downloadQueueSummary || {};
    const activeCount = Number(s.active) || 0;
    const queuedCount = Number(s.queued) || 0;
    const totalCount = Number(s.total) || 0;
    const runningTotal = activeCount + queuedCount;

    // Üst çubuk rozeti: aktif/kayıtlı indirme varken görünür
    el.downloadsToggleBtn.classList.toggle("hidden", totalCount === 0);
    el.downloadsToggleBtn.classList.toggle("is-active", runningTotal > 0);
    el.downloadsBadgeCount.textContent = runningTotal > 0 ? String(runningTotal) : String(totalCount);

    // Arşiv içi buton sayacı
    el.archiveDownloadsCount.classList.toggle("hidden", totalCount === 0);
    el.archiveDownloadsCount.textContent = runningTotal > 0 ? String(runningTotal) : String(totalCount);

    const summaryParts = [];
    if (activeCount > 0) summaryParts.push(`${activeCount} indiriliyor`);
    if (queuedCount > 0) summaryParts.push(`${queuedCount} sırada`);
    if ((s.completed || 0) > 0) summaryParts.push(`${s.completed} tamamlandı`);
    if ((s.error || 0) > 0) summaryParts.push(`${s.error} hata`);
    el.downloadManagerSummary.textContent = summaryParts.join(" · ") || "Kuyruk boş";

    const hasFinished = state.downloadQueueJobs.some(
      (j) => j.status !== "downloading" && j.status !== "queued"
    );
    el.clearFinishedDownloadsBtn.disabled = !hasFinished;

    if (!state.downloadManagerOpen) return;

    el.downloadManagerList.innerHTML = "";
    if (state.downloadQueueJobs.length === 0) {
      el.downloadManagerEmpty.classList.remove("hidden");
      return;
    }

    el.downloadManagerEmpty.classList.add("hidden");
    const fragment = document.createDocumentFragment();

    for (const job of state.downloadQueueJobs) {
      const card = document.createElement("div");
      card.className = "dm-item";

      const top = document.createElement("div");
      top.className = "dm-item-top";

      const title = document.createElement("span");
      title.className = "dm-item-title";
      title.textContent = job.title || job.item_id;

      const pill = document.createElement("span");
      pill.className = `dm-status-pill is-${job.status || "idle"}`;
      pill.textContent =
        job.status === "downloading" && Number(job.progress_pct) > 0
          ? `%${Number(job.progress_pct)}`
          : formatDownloadStatusLabel(job.status);

      top.appendChild(title);
      top.appendChild(pill);
      card.appendChild(top);

      if (job.status === "downloading" || job.status === "queued") {
        const bar = document.createElement("div");
        bar.className = "dm-progress-bar";
        const fill = document.createElement("div");
        fill.className = "dm-progress-fill";
        fill.style.width = `${Math.max(0, Math.min(100, Number(job.progress_pct) || 0))}%`;
        bar.appendChild(fill);
        card.appendChild(bar);
      }

      const footer = document.createElement("div");
      footer.className = "dm-item-footer";

      const msg = document.createElement("span");
      msg.className = `dm-item-msg${job.status === "error" ? " is-error" : ""}`;
      msg.textContent = job.message || formatDownloadStatusLabel(job.status);
      footer.appendChild(msg);

      const actions = document.createElement("div");
      actions.className = "dm-item-actions";

      if (job.status === "downloading" || job.status === "queued") {
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "btn btn-ghost btn-sm";
        cancelBtn.textContent = job.status === "downloading" ? "Durdur" : "İptal";
        cancelBtn.addEventListener("click", () => cancelDownloadItem(job.item_id));
        actions.appendChild(cancelBtn);
      } else if (job.status === "error" || job.status === "cancelled") {
        const retryBtn = document.createElement("button");
        retryBtn.type = "button";
        retryBtn.className = "btn btn-secondary btn-sm";
        retryBtn.textContent = "Tekrar Dene";
        retryBtn.addEventListener("click", () => retryDownloadItem(job.item_id));
        actions.appendChild(retryBtn);
      } else if (job.status === "completed") {
        const openBtn = document.createElement("button");
        openBtn.type = "button";
        openBtn.className = "btn btn-secondary btn-sm";
        openBtn.textContent = "Aç";
        openBtn.addEventListener("click", async () => {
          let targetId = job.comic_id;
          if (!targetId) {
            await refreshLibraryDataSilently();
            const found = state.comics.find(
              (c) => String(c.title || "").toLowerCase() === String(job.title || "").toLowerCase()
            );
            targetId = found ? found.id : null;
          }
          if (targetId) {
            setDownloadManagerOpen(false);
            openComicReader(targetId);
          }
        });
        actions.appendChild(openBtn);
      }

      footer.appendChild(actions);
      card.appendChild(footer);
      fragment.appendChild(card);
    }

    el.downloadManagerList.appendChild(fragment);
  }

  async function cancelDownloadItem(itemId) {
    try {
      await apiFetch(`/api/remote/cancel/${encodeURIComponent(itemId)}`, { method: "POST" });
      await fetchDownloadQueueOnce();
    } catch (err) {
      showToast(err.message || "İndirme durdurulamadı.", "error");
    }
  }

  async function retryDownloadItem(itemId) {
    try {
      state.notifiedCompletedIds.delete(itemId);
      await apiFetch(`/api/remote/retry/${encodeURIComponent(itemId)}`, { method: "POST" });
      await fetchDownloadQueueOnce();
      startDownloadQueuePolling();
    } catch (err) {
      showToast(err.message || "İndirme yeniden başlatılamadı.", "error");
    }
  }

  async function clearFinishedDownloads() {
    try {
      const data = await apiFetch("/api/remote/queue/clear", { method: "POST" });
      state.downloadQueueJobs = Array.isArray(data.jobs) ? data.jobs : [];
      state.downloadQueueSummary = data.summary || state.downloadQueueSummary;
      renderDownloadManager();
      if (state.viewMode === "archive") renderArchiveList();
    } catch (err) {
      showToast(err.message || "Tamamlanan kayıtlar temizlenemedi.", "error");
    }
  }

  function renderArchiveSourceErrors() {
    const errors = state.archiveSourceErrors || [];
    el.archiveSourceErrors.innerHTML = "";
    if (errors.length === 0) {
      el.archiveSourceErrors.classList.add("hidden");
      return;
    }

    const heading = document.createElement("div");
    heading.className = "archive-source-errors-title";
    heading.textContent = t("sourceErrorHeading");
    el.archiveSourceErrors.appendChild(heading);

    for (const err of errors) {
      const row = document.createElement("div");
      row.className = "archive-source-error-row";
      const nameSpan = document.createElement("span");
      nameSpan.className = "archive-source-error-name";
      nameSpan.textContent = `${err.name || "Kaynak"}:`;
      const msgSpan = document.createElement("span");
      msgSpan.textContent =
        err.error_code === "DRIVE_FOLDER_UNSUPPORTED"
          ? t("driveFolderWarning")
          : err.error || "Yüklenemedi.";
      row.appendChild(nameSpan);
      row.appendChild(msgSpan);
      el.archiveSourceErrors.appendChild(row);
    }

    el.archiveSourceErrors.classList.remove("hidden");
  }

  async function loadRemoteSources() {
    try {
      const data = await apiFetch("/api/remote/sources");
      state.remoteSources = Array.isArray(data.sources) ? data.sources : [];
    } catch {
      state.remoteSources = Array.isArray(state.settings.remote_sources)
        ? state.settings.remote_sources
        : [];
    }
  }

  function renderRemoteSourcesModal() {
    el.remoteSourcesList.innerHTML = "";
    if (!state.remoteSources || state.remoteSources.length === 0) {
      el.remoteSourcesList.innerHTML = `<div class="custom-list-empty">${escapeHtml(t("noRemoteSources"))}</div>`;
      return;
    }

    const frag = document.createDocumentFragment();
    for (const src of state.remoteSources) {
      const row = document.createElement("div");
      row.className = "remote-source-item";

      const meta = document.createElement("div");
      meta.className = "remote-source-meta";

      const nameEl = document.createElement("span");
      nameEl.className = "remote-source-name";
      nameEl.textContent = src.name || "Uzak Kaynak";

      const urlEl = document.createElement("span");
      urlEl.className = "remote-source-url";
      urlEl.title = src.url || "";
      urlEl.textContent = src.url || "";

      meta.appendChild(nameEl);
      meta.appendChild(urlEl);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "icon-btn";
      delBtn.title = t("close");
      delBtn.innerHTML =
        '<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
      delBtn.addEventListener("click", async () => {
        try {
          const data = await apiFetch(`/api/remote/sources/${encodeURIComponent(src.id)}`, {
            method: "DELETE",
          });
          state.remoteSources = Array.isArray(data.sources) ? data.sources : [];
          renderRemoteSourcesModal();
          showToast(t("toastSourceDeleted"), "info");
          state.archiveLoaded = false;
          if (state.viewMode === "archive") {
            loadArchiveCatalog(true);
          }
        } catch (err) {
          showToast(err.message || "Kaynak silinemedi.", "error");
        }
      });

      row.appendChild(meta);
      row.appendChild(delBtn);
      frag.appendChild(row);
    }
    el.remoteSourcesList.appendChild(frag);
  }

  async function openRemoteSourcesModal() {
    await loadRemoteSources();
    renderRemoteSourcesModal();
    openModal(el.remoteSourcesModal);
  }

  async function loadArchiveCatalog(refresh = false) {
    el.archiveError.classList.add("hidden");
    el.archiveSourceErrors.classList.add("hidden");
    el.archiveEmpty.classList.add("hidden");
    el.archiveList.innerHTML = "";
    el.archiveLoading.classList.remove("hidden");

    try {
      const data = await apiFetch(`/api/remote/catalog?refresh=${refresh ? "true" : "false"}`);
      state.archiveItems = Array.isArray(data.items) ? data.items : [];
      state.archiveSourceErrors = Array.isArray(data.source_errors) ? data.source_errors : [];
      state.archiveSourceLabel = data.source_label || "Yerel Katalog";
      state.archiveLoaded = true;

      for (const item of state.archiveItems) {
        if (item.downloaded) {
          state.notifiedCompletedIds.add(item.id);
        }
      }

      renderArchiveSourceErrors();
      renderArchiveList();
      await fetchDownloadQueueOnce();
    } catch (err) {
      state.archiveLoaded = false;
      state.archiveSourceErrors = [];
      el.archiveError.textContent = err.message || "Arşiv listesi alınamadı.";
      el.archiveError.classList.remove("hidden");
      el.archiveSourceMeta.textContent = "";
    } finally {
      el.archiveLoading.classList.add("hidden");
    }
  }

  function createArchiveItemRow(item) {
    const row = document.createElement("article");
    const isDownloaded = Boolean(item.downloaded);
    const isDownloading = item.download_status === "downloading";
    const isQueued = item.download_status === "queued";
    const isError = !isDownloaded && item.download_status === "error";
    const isCancelled = !isDownloaded && item.download_status === "cancelled";

    row.className = "archive-row";
    if (isDownloaded) row.classList.add("is-downloaded");
    if (isError) row.classList.add("is-error");

    const main = document.createElement("div");
    main.className = "archive-row-main";

    const title = document.createElement("h3");
    title.className = "archive-row-title";
    title.textContent = item.title;
    main.appendChild(title);

    const meta = document.createElement("div");
    meta.className = "archive-row-meta";

    if (item.issue_label) {
      const issueBadge = document.createElement("span");
      issueBadge.className = "archive-badge is-format";
      issueBadge.textContent = item.issue_label;
      meta.appendChild(issueBadge);
    }

    const catBadge = document.createElement("span");
    catBadge.className = "archive-badge";
    catBadge.textContent = item.category || "Bağımsız";
    meta.appendChild(catBadge);

    const fmtBadge = document.createElement("span");
    fmtBadge.className = "archive-badge is-format";
    fmtBadge.textContent = item.format || "CBZ";
    meta.appendChild(fmtBadge);

    if (item.is_template) {
      const tplBadge = document.createElement("span");
      tplBadge.className = "archive-badge is-template";
      tplBadge.textContent = "Örnek Şablon";
      meta.appendChild(tplBadge);
    }

    if (item.size) {
      const sizeLabel = document.createElement("span");
      sizeLabel.className = "archive-size-label";
      sizeLabel.textContent = item.size;
      meta.appendChild(sizeLabel);
    }

    if (item.remote_folder) {
      const folderLabel = document.createElement("span");
      folderLabel.className = "archive-row-folder";
      folderLabel.title = item.remote_folder;
      folderLabel.textContent = item.remote_folder;
      meta.appendChild(folderLabel);
    }

    main.appendChild(meta);

    if (isDownloading || isQueued) {
      const pct = Math.max(0, Math.min(100, Number(item.progress_pct) || 0));
      const progWrap = document.createElement("div");
      progWrap.className = "archive-progress-wrap";

      const progBar = document.createElement("div");
      progBar.className = "archive-progress-bar";
      const progFill = document.createElement("div");
      progFill.className = "archive-progress-fill";
      progFill.style.width = `${pct}%`;
      progBar.appendChild(progFill);

      const statusTxt = document.createElement("span");
      statusTxt.className = "archive-status-text";
      statusTxt.textContent = isQueued
        ? "Sırada bekliyor..."
        : item.download_message || (pct > 0 ? `İndiriliyor... (%${pct})` : "İndiriliyor...");

      progWrap.appendChild(progBar);
      progWrap.appendChild(statusTxt);
      main.appendChild(progWrap);
    } else if ((isError || isCancelled) && item.download_message) {
      const errTxt = document.createElement("span");
      errTxt.className = `archive-status-text${isError ? " is-error" : ""}`;
      errTxt.textContent = item.download_message;
      main.appendChild(errTxt);
    }

    const actions = document.createElement("div");
    actions.className = "archive-row-actions";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-sm archive-action-btn";

    if (isDownloaded) {
      btn.classList.add("btn-secondary", "is-downloaded");
      btn.textContent = t("archiveInLibrary");
      btn.addEventListener("click", async () => {
        let targetComicId = item.comic_id;
        if (!targetComicId) {
          await refreshLibraryDataSilently();
          const matched = state.comics.find(
            (c) =>
              String(c.filename || "").toLowerCase() === String(item.filename || "").toLowerCase()
          );
          targetComicId = matched ? matched.id : null;
        }
        if (targetComicId) {
          openComicReader(targetComicId);
        } else {
          state.viewMode = "series";
          renderLibrary();
        }
      });
      actions.appendChild(btn);
    } else if (isDownloading) {
      const pct = Math.max(0, Math.min(100, Number(item.progress_pct) || 0));
      btn.classList.add("btn-secondary");
      btn.disabled = true;
      btn.textContent = pct > 0 ? `${t("archiveDownloading")} (${pct}%)` : t("archiveDownloading");
      actions.appendChild(btn);

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "btn btn-ghost btn-sm";
      cancelBtn.textContent = t("archiveStop");
      cancelBtn.addEventListener("click", () => cancelDownloadItem(item.id));
      actions.appendChild(cancelBtn);
    } else if (isQueued) {
      btn.classList.add("btn-secondary");
      btn.disabled = true;
      btn.textContent = t("archiveQueued");
      actions.appendChild(btn);

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "btn btn-ghost btn-sm";
      cancelBtn.textContent = t("archiveCancel");
      cancelBtn.addEventListener("click", () => cancelDownloadItem(item.id));
      actions.appendChild(cancelBtn);
    } else if (isError || isCancelled) {
      btn.classList.add("btn-secondary");
      btn.textContent = t("archiveRetry");
      btn.addEventListener("click", () => retryDownloadItem(item.id));
      actions.appendChild(btn);
    } else {
      btn.classList.add("btn-primary");
      btn.textContent = t("archiveDownload");
      btn.addEventListener("click", () => startArchiveDownload(item.id));
      actions.appendChild(btn);
    }

    row.appendChild(main);
    row.appendChild(actions);
    return row;
  }

  function renderArchiveList() {
    el.archiveCategoryButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.archiveCategory === state.archiveCategory);
    });
    el.archiveGroupModeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.archiveGroupMode === state.archiveGroupMode);
    });

    const hasFolder = Boolean(state.settings.library_path);
    el.archiveNoFolderNotice.classList.toggle("hidden", hasFolder);

    const totalCount = state.archiveItems.length;
    const downloadedCount = state.archiveItems.filter((x) => x.downloaded).length;
    el.archiveSourceMeta.textContent = state.archiveSourceLabel
      ? `${state.archiveSourceLabel} · ${totalCount} kayıt${downloadedCount > 0 ? ` · ${downloadedCount} kütüphanede` : ""}`
      : `${totalCount} kayıt`;

    const query = state.archiveSearch.trim().toLowerCase();
    const filtered = state.archiveItems.filter((item) => {
      if (state.archiveCategory !== "all" && item.category !== state.archiveCategory) {
        return false;
      }
      if (!query) return true;
      const haystack = `${item.title || ""} ${item.series_title || ""} ${item.category || ""} ${item.format || ""} ${item.remote_folder || ""}`.toLowerCase();
      return haystack.includes(query);
    });

    el.archiveList.innerHTML = "";

    if (filtered.length === 0) {
      el.archiveEmptyDesc.textContent =
        state.archiveItems.length === 0
          ? "Katalogda henüz kayıt bulunmuyor. Kaynak Ayarla bölümünden bir JSON katalog URL'si veya MEGA linki ekleyebilirsin."
          : "Seçili filtre veya arama terimiyle eşleşen kayıt bulunamadı.";
      el.archiveEmpty.classList.remove("hidden");
      return;
    }

    el.archiveEmpty.classList.add("hidden");
    const fragment = document.createDocumentFragment();

    if (state.archiveGroupMode === "flat") {
      for (const item of filtered) {
        fragment.appendChild(createArchiveItemRow(item));
      }
      el.archiveList.appendChild(fragment);
      return;
    }

    // Serilere Göre grupla
    const groupsMap = new Map();
    for (const item of filtered) {
      const key = item.series_key || String(item.series_title || item.title || "").toLowerCase();
      if (!groupsMap.has(key)) {
        groupsMap.set(key, []);
      }
      groupsMap.get(key).push(item);
    }

    const groups = Array.from(groupsMap.entries()).map(([key, items]) => {
      items.sort(archiveIssueSort);
      const first = items[0];
      const formats = Array.from(new Set(items.map((x) => x.format).filter(Boolean))).sort();
      const nonIndie = items.map((x) => x.category).filter((c) => c && c !== "Bağımsız");
      const category = nonIndie[0] || first.category || "Bağımsız";
      const downloadedInGroup = items.filter((x) => x.downloaded).length;
      const batchableIds = items
        .filter(
          (x) =>
            !x.downloaded &&
            !x.is_template &&
            x.download_status !== "downloading" &&
            x.download_status !== "queued"
        )
        .map((x) => x.id);

      return {
        key,
        title: first.series_title || first.title,
        category,
        format: formats.join("/") || "CBZ",
        items,
        downloadedInGroup,
        batchableIds,
      };
    });

    groups.sort((a, b) => a.title.localeCompare(b.title, "tr", { numeric: true }));

    for (const group of groups) {
      const card = document.createElement("section");
      card.className = "archive-series-card";
      if (state.archiveCollapsedSeries.has(group.key)) {
        card.classList.add("collapsed");
      }

      const header = document.createElement("div");
      header.className = "archive-series-header";

      const left = document.createElement("div");
      left.className = "archive-series-left";
      left.innerHTML =
        '<svg class="archive-series-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>';

      const info = document.createElement("div");
      info.className = "archive-series-info";

      const title = document.createElement("h3");
      title.className = "archive-series-title";
      title.textContent = group.title;
      info.appendChild(title);

      const meta = document.createElement("div");
      meta.className = "archive-row-meta";

      const catBadge = document.createElement("span");
      catBadge.className = "archive-badge";
      catBadge.textContent = group.category;
      meta.appendChild(catBadge);

      const fmtBadge = document.createElement("span");
      fmtBadge.className = "archive-badge is-format";
      fmtBadge.textContent = group.format;
      meta.appendChild(fmtBadge);

      const countLabel = document.createElement("span");
      countLabel.className = "archive-size-label";
      countLabel.textContent =
        group.downloadedInGroup > 0
          ? `${group.items.length} cilt · ${group.downloadedInGroup} kütüphanede`
          : `${group.items.length} cilt`;
      meta.appendChild(countLabel);

      info.appendChild(meta);
      left.appendChild(info);

      const actions = document.createElement("div");
      actions.className = "archive-series-actions";

      if (group.batchableIds.length > 0 && group.items.length > 1) {
        const batchBtn = document.createElement("button");
        batchBtn.type = "button";
        batchBtn.className = "btn btn-primary btn-sm";
        batchBtn.textContent = t("archiveDownloadAll", { count: group.batchableIds.length });
        batchBtn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          startBatchArchiveDownload(group.batchableIds, group.title);
        });
        actions.appendChild(batchBtn);
      } else if (group.downloadedInGroup === group.items.length) {
        const doneBadge = document.createElement("span");
        doneBadge.className = "archive-badge is-format";
        doneBadge.textContent = "Tümü Kütüphanede";
        actions.appendChild(doneBadge);
      }

      header.appendChild(left);
      header.appendChild(actions);
      header.addEventListener("click", () => {
        if (state.archiveCollapsedSeries.has(group.key)) {
          state.archiveCollapsedSeries.delete(group.key);
          card.classList.remove("collapsed");
        } else {
          state.archiveCollapsedSeries.add(group.key);
          card.classList.add("collapsed");
        }
      });

      const itemsWrap = document.createElement("div");
      itemsWrap.className = "archive-series-items";
      for (const item of group.items) {
        itemsWrap.appendChild(createArchiveItemRow(item));
      }

      card.appendChild(header);
      card.appendChild(itemsWrap);
      fragment.appendChild(card);
    }

    el.archiveList.appendChild(fragment);
  }

  async function startArchiveDownload(itemId) {
    if (!state.settings.library_path) {
      showToast("İndirme yapabilmek için önce bir kütüphane klasörü seçin.", "error");
      openFolderModal();
      return;
    }

    const item = state.archiveItems.find((x) => x.id === itemId);
    if (!item) return;

    try {
      state.notifiedCompletedIds.delete(itemId);
      const data = await apiFetch("/api/remote/download", {
        method: "POST",
        body: JSON.stringify({ item_id: itemId }),
      });

      if (data.already_exists) {
        item.downloaded = true;
        item.download_status = "completed";
        item.progress_pct = 100;
        item.comic_id = data.comic_id || item.comic_id;
        item.download_message = "";
        showToast(data.message || "Bu dosya kütüphanenizde zaten mevcut.", "info");
        renderArchiveList();
        return;
      }

      item.download_status = data.status || "queued";
      item.progress_pct = Number(data.progress_pct) || 0;
      item.download_message = data.message || "Sırada bekliyor...";
      renderArchiveList();
      await fetchDownloadQueueOnce();
      startDownloadQueuePolling();
    } catch (err) {
      item.download_status = "error";
      item.download_message = err.message || "İndirme başlatılamadı.";
      showToast(item.download_message, "error");
      renderArchiveList();
    }
  }

  async function startBatchArchiveDownload(itemIds, seriesTitle) {
    if (!state.settings.library_path) {
      showToast("İndirme yapabilmek için önce bir kütüphane klasörü seçin.", "error");
      openFolderModal();
      return;
    }
    if (!Array.isArray(itemIds) || itemIds.length === 0) return;

    try {
      for (const cid of itemIds) {
        state.notifiedCompletedIds.delete(cid);
      }
      const data = await apiFetch("/api/remote/download/batch", {
        method: "POST",
        body: JSON.stringify({ item_ids: itemIds }),
      });
      if (data.queued_count > 0) {
        showToast(`"${seriesTitle}" serisinden ${data.queued_count} dosya sıraya eklendi.`, "success");
        setDownloadManagerOpen(true);
        startDownloadQueuePolling();
      } else if (data.already_downloaded_count > 0) {
        showToast("Bu serinin tüm dosyaları zaten kütüphanenizde mevcut.", "info");
      } else {
        showToast("Sıraya eklenecek uygun dosya bulunamadı.", "info");
      }
      await fetchDownloadQueueOnce();
    } catch (err) {
      showToast(err.message || "Toplu indirme başlatılamadı.", "error");
    }
  }

  // --- Ana Kütüphane Render ---

  function showEmptyState(title, descHtml, showFolderBtn = false) {
    clearAmbientTheme();
    el.showcaseView.classList.add("hidden");
    el.listSection.classList.add("hidden");
    el.readingOrdersSection.classList.add("hidden");
    el.archiveSection.classList.add("hidden");
    el.libraryMain.classList.add("showcase-active");
    el.emptyTitle.textContent = title;
    el.emptyDesc.innerHTML = descHtml;
    el.emptySelectFolderBtn.classList.toggle("hidden", !showFolderBtn);
    el.libraryEmpty.classList.remove("hidden");
  }

  function renderLibrary() {
    el.comicGrid.innerHTML = "";

    el.layoutModeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.layoutMode === state.layoutMode);
    });
    el.viewModeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.viewMode === state.viewMode);
    });
    syncCategoryFilterActiveState();

    // ARŞİV / İNDİRME SEKMESİ (kütüphane boş olsa veya klasör seçilmese bile açılabilir)
    if (state.viewMode === "archive") {
      clearAmbientTheme();
      el.seriesHeader.classList.add("hidden");
      el.libraryEmpty.classList.add("hidden");
      el.showcaseView.classList.add("hidden");
      el.listSection.classList.add("hidden");
      el.readingOrdersSection.classList.add("hidden");
      el.viewModeToggle.classList.remove("hidden");
      el.categoryFilterToggle.classList.add("hidden");
      el.layoutModeToggle.classList.add("hidden");
      el.formatFilterSelect.classList.add("hidden");
      el.sortSelect.classList.add("hidden");
      el.libraryMain.classList.remove("showcase-active");
      el.archiveSection.classList.remove("hidden");
      if (!state.archiveLoaded) {
        loadArchiveCatalog(false);
      } else {
        renderArchiveList();
      }
      return;
    }

    el.archiveSection.classList.add("hidden");

    if (!state.settings.library_path) {
      el.seriesHeader.classList.add("hidden");
      el.viewModeToggle.classList.remove("hidden");
      showEmptyState(t("emptyNoFolderTitle"), t("emptyNoFolderDesc"), true);
      return;
    }

    if (state.comics.length === 0) {
      el.seriesHeader.classList.add("hidden");
      el.viewModeToggle.classList.remove("hidden");
      showEmptyState(t("emptyNoFilesTitle"), t("emptyNoFilesDesc"), true);
      return;
    }

    // 0) AI OKUMA SIRALARI SEKMESİ
    if (state.viewMode === "orders") {
      clearAmbientTheme();
      el.seriesHeader.classList.add("hidden");
      el.libraryEmpty.classList.add("hidden");
      el.showcaseView.classList.add("hidden");
      el.listSection.classList.add("hidden");
      el.categoryFilterToggle.classList.add("hidden");
      el.layoutModeToggle.classList.add("hidden");
      el.formatFilterSelect.classList.add("hidden");
      el.sortSelect.classList.add("hidden");
      el.libraryMain.classList.remove("showcase-active");
      el.readingOrdersSection.classList.remove("hidden");
      if (!state.readingOrdersLoaded) {
        loadReadingOrders();
      } else {
        renderReadingOrders();
      }
      return;
    }

    el.readingOrdersSection.classList.add("hidden");
    el.layoutModeToggle.classList.remove("hidden");
    el.formatFilterSelect.classList.remove("hidden");
    el.sortSelect.classList.remove("hidden");

    const activeSeries = getActiveSeries();
    const isShowcase = state.layoutMode === "showcase";
    el.libraryMain.classList.toggle("showcase-active", isShowcase);

    // 1) SERİ İÇİ ALT GÖRÜNÜM
    if (activeSeries) {
      el.seriesHeader.classList.remove("hidden");
      el.viewModeToggle.classList.add("hidden");
      el.categoryFilterToggle.classList.add("hidden");

      el.seriesHeaderTitle.textContent = activeSeries.title;
      const metaParts = [`${activeSeries.count} sayı`];
      if (activeSeries.total_pages > 0) metaParts.push(`${activeSeries.total_pages} sayfa`);
      if (activeSeries.progress_pct > 0) metaParts.push(`%${activeSeries.progress_pct} okundu`);
      el.seriesHeaderSubtitle.textContent = metaParts.join(" · ");

      el.seriesContinueLabel.textContent =
        activeSeries.last_read_at > 0 ? "Devam Et" : "İlk Sayıdan Başla";
      el.seriesContinueBtn.onclick = () => {
        const targetId =
          activeSeries.resume_comic_id || (activeSeries.comics[0] && activeSeries.comics[0].id);
        if (targetId) openComicReader(targetId);
      };

      const issues = getFilteredAndSortedComics(activeSeries.comics || [], true);
      if (issues.length === 0) {
        showEmptyState(
          "Eşleşen Sayı Yok",
          `"${escapeHtml(state.searchQuery)}" için bu seride sonuç bulunamadı.`,
          false
        );
        return;
      }

      el.libraryEmpty.classList.add("hidden");

      if (isShowcase) {
        el.listSection.classList.add("hidden");
        const showcaseItems = issues.map((c) => normalizeShowcaseItemFromComic(c, true));
        renderShowcase(showcaseItems);
      } else {
        clearAmbientTheme();
        el.showcaseView.classList.add("hidden");
        el.listSection.classList.remove("hidden");
        el.libraryStats.classList.add("hidden");
        const fragment = document.createDocumentFragment();
        for (const issue of issues) {
          fragment.appendChild(createComicCard(issue, { showIssueBadge: true }));
        }
        el.comicGrid.appendChild(fragment);
      }
      return;
    }

    // 2) ANA KÜTÜPHANE GÖRÜNÜMÜ
    el.seriesHeader.classList.add("hidden");
    el.viewModeToggle.classList.remove("hidden");
    el.categoryFilterToggle.classList.remove("hidden");

    if (state.viewMode === "series") {
      const filteredSeries = getFilteredAndSortedSeries();
      if (filteredSeries.length === 0) {
        const emptyMsg =
          state.categoryFilter !== "all" && !state.searchQuery.trim()
            ? `<strong>${escapeHtml(getCategoryDisplayLabel(state.categoryFilter))}</strong> listesinde çizgi roman bulunamadı.`
            : `"${escapeHtml(state.searchQuery)}" için eşleşen seri veya çizgi roman yok.`;
        showEmptyState("Sonuç Bulunamadı", emptyMsg, false);
        return;
      }

      el.libraryEmpty.classList.add("hidden");

      if (isShowcase) {
        el.listSection.classList.add("hidden");
        const showcaseItems = filteredSeries
          .map(normalizeShowcaseItemFromSeries)
          .filter(Boolean);
        renderShowcase(showcaseItems);
      } else {
        clearAmbientTheme();
        el.showcaseView.classList.add("hidden");
        el.listSection.classList.remove("hidden");
        el.libraryStats.classList.remove("hidden");

        const multiCount = state.series.filter((s) => s.is_series).length;
        el.statsSummary.textContent =
          filteredSeries.length === state.series.length
            ? multiCount > 0
              ? `${multiCount} seri · ${state.stats.total} sayı`
              : `${state.stats.total} çizgi roman`
            : `${filteredSeries.length} / ${state.series.length} öğe`;
        el.statsBreakdown.textContent = formatBreakdownText();

        const fragment = document.createDocumentFragment();
        for (const item of filteredSeries) {
          if (item.is_series) {
            fragment.appendChild(createSeriesCard(item));
          } else if (item.comics && item.comics[0]) {
            fragment.appendChild(createComicCard(item.comics[0]));
          }
        }
        el.comicGrid.appendChild(fragment);
      }
      return;
    }

    // 3) TÜM SAYILAR MODU
    const filtered = getFilteredAndSortedComics();
    if (filtered.length === 0) {
      const emptyMsg =
        state.categoryFilter !== "all" && !state.searchQuery.trim()
          ? `<strong>${escapeHtml(getCategoryDisplayLabel(state.categoryFilter))}</strong> listesinde çizgi roman bulunamadı.`
          : `"${escapeHtml(state.searchQuery)}" için eşleşen çizgi roman yok.`;
      showEmptyState("Sonuç Bulunamadı", emptyMsg, false);
      return;
    }

    el.libraryEmpty.classList.add("hidden");

    if (isShowcase) {
      el.listSection.classList.add("hidden");
      const showcaseItems = filtered.map((c) => normalizeShowcaseItemFromComic(c, false));
      renderShowcase(showcaseItems);
    } else {
      clearAmbientTheme();
      el.showcaseView.classList.add("hidden");
      el.listSection.classList.remove("hidden");
      el.libraryStats.classList.remove("hidden");
      el.statsSummary.textContent =
        filtered.length === state.stats.total
          ? `${state.stats.total} çizgi roman`
          : `${filtered.length} / ${state.stats.total} çizgi roman`;
      el.statsBreakdown.textContent = formatBreakdownText();

      const fragment = document.createDocumentFragment();
      for (const comic of filtered) {
        fragment.appendChild(createComicCard(comic));
      }
      el.comicGrid.appendChild(fragment);
    }
  }

  // --- Okuyucu ---

  let progressTimer = null;
  let verticalLazyObserver = null;
  let verticalScrollRaf = null;
  let verticalProgrammaticScroll = false;
  let verticalProgrammaticTimer = null;

  function teardownVerticalStream() {
    if (verticalLazyObserver) {
      verticalLazyObserver.disconnect();
      verticalLazyObserver = null;
    }
    if (verticalScrollRaf !== null) {
      cancelAnimationFrame(verticalScrollRaf);
      verticalScrollRaf = null;
    }
    clearTimeout(verticalProgrammaticTimer);
    verticalProgrammaticScroll = false;
    el.verticalStream.innerHTML = "";
  }

  function updateReaderPageUi(idx) {
    if (!state.currentComic) return;
    const comicId = state.currentComic.id;
    const url = pageUrl(comicId, idx);

    el.readerPageBadge.textContent = `${idx + 1} / ${state.totalPages}`;
    el.pageSlider.value = String(idx + 1);
    const pct = Math.round(((idx + 1) / state.totalPages) * 100);
    el.readerProgressPct.textContent = `%${pct}`;

    const atStart = idx <= 0;
    const atEnd = idx >= state.totalPages - 1;
    el.prevPageBtn.disabled = atStart;
    el.prevPageFloating.disabled = atStart;
    el.nextPageBtn.disabled = atEnd;
    el.nextPageFloating.disabled = atEnd;

    el.aiPagePreview.src = url;
    el.aiPageContextCaption.textContent = `Sayfa ${idx + 1} / ${state.totalPages}`;
    updateNextIssueButton();
    updateBookmarkUi();
  }

  function computePageDisplaySize(natW, natH, stageRect) {
    const availW = Math.max(220, stageRect.width - 36);
    const availH = Math.max(220, stageRect.height - 32);

    let baseScale = 1;
    if (state.fitMode === "smart") {
      // Geniş/tam ekranda tekil sayfalarda konforlu okuma genişliği (max ~1040px),
      // çift sayfa yayılımlarda (yatay) daha geniş alan (max ~1600px).
      const isSpread = natW > natH * 1.15;
      const smartMaxW = isSpread
        ? Math.min(availW * 0.96, 1600)
        : Math.min(availW * 0.94, 1040);
      baseScale = smartMaxW / natW;
    } else if (state.fitMode === "height") {
      baseScale = Math.min(availH / natH, availW / natW);
    } else if (state.fitMode === "width") {
      baseScale = availW / natW;
    } else {
      baseScale = 1;
    }

    const finalScale = baseScale * state.zoom;
    return {
      width: Math.max(120, Math.round(natW * finalScale)),
      height: Math.max(120, Math.round(natH * finalScale)),
    };
  }

  // --- Şeffaf Seçilebilir PDF Metin Katmanı ---

  function isCurrentComicPdf() {
    return Boolean(
      state.currentComic && String(state.currentComic.format || "").toUpperCase() === "PDF"
    );
  }

  async function fetchPdfPageTextLayer(comicId, pageIndex) {
    const key = `${comicId}:${pageIndex}`;
    if (state.pdfTextCache.has(key)) {
      return state.pdfTextCache.get(key);
    }
    try {
      const data = await apiFetch(`/api/comics/${comicId}/pdf/text/${pageIndex}`);
      const blocks = (data && Array.isArray(data.blocks) && data.blocks) || [];
      if (state.pdfTextCache.size > 200) {
        state.pdfTextCache.clear();
      }
      state.pdfTextCache.set(key, blocks);
      return blocks;
    } catch {
      return [];
    }
  }

  function layoutPdfTextLayer(layerEl, displayW, displayH) {
    if (!layerEl || layerEl.classList.contains("hidden") || !displayW || !displayH) return;
    const spans = layerEl.querySelectorAll(".pdf-text-line");
    if (!spans.length) return;

    // 1. Geçiş: font-size ve konumları yaz (reflow'u toplu yap)
    for (let i = 0; i < spans.length; i++) {
      const span = spans[i];
      const h = Number(span.dataset.h) || 0.015;
      const fontPx = Math.max(6, h * displayH * 0.88);
      span.style.fontSize = `${fontPx.toFixed(2)}px`;
      span.style.transform = "";
    }

    // 2. Geçiş: gerçek genişliği ölç ve PDF satır kutusuna ölçekle
    const scales = new Array(spans.length);
    for (let i = 0; i < spans.length; i++) {
      const span = spans[i];
      const w = Number(span.dataset.w) || 0;
      const targetW = w * displayW;
      const measuredW = span.getBoundingClientRect().width;
      if (targetW > 2 && measuredW > 2) {
        const sx = Math.max(0.4, Math.min(2.6, targetW / measuredW));
        scales[i] = sx;
      } else {
        scales[i] = 1;
      }
    }

    for (let i = 0; i < spans.length; i++) {
      if (Math.abs(scales[i] - 1) > 0.015) {
        spans[i].style.transform = `scaleX(${scales[i].toFixed(4)})`;
      }
    }
  }

  function populatePdfTextLayer(layerEl, blocks, displayW, displayH) {
    layerEl.innerHTML = "";
    if (!blocks || !blocks.length) {
      layerEl.classList.add("hidden");
      return;
    }

    const frag = document.createDocumentFragment();
    for (const block of blocks) {
      const lines = block && Array.isArray(block.lines) ? block.lines : [];
      if (!lines.length) continue;

      const blockEl = document.createElement("div");
      blockEl.className = "pdf-text-block";

      for (const line of lines) {
        if (!line || !line.text) continue;
        const span = document.createElement("span");
        span.className = "pdf-text-line";
        span.textContent = `${line.text} `;
        span.dataset.x = String(line.x);
        span.dataset.y = String(line.y);
        span.dataset.w = String(line.w);
        span.dataset.h = String(line.h);
        span.style.left = `${(line.x * 100).toFixed(4)}%`;
        span.style.top = `${(line.y * 100).toFixed(4)}%`;
        blockEl.appendChild(span);
      }
      frag.appendChild(blockEl);
    }

    layerEl.appendChild(frag);
    layerEl.classList.remove("hidden");
    layoutPdfTextLayer(layerEl, displayW, displayH);
  }

  async function loadSinglePagePdfText(comicId, pageIndex) {
    if (!isCurrentComicPdf()) {
      el.pdfTextLayer.innerHTML = "";
      el.pdfTextLayer.classList.add("hidden");
      return;
    }
    const blocks = await fetchPdfPageTextLayer(comicId, pageIndex);
    if (
      !state.readerOpen ||
      state.readerMode !== "single" ||
      !state.currentComic ||
      state.currentComic.id !== comicId ||
      state.currentPage !== pageIndex
    ) {
      return;
    }
    const imgRect = el.pageImage.getBoundingClientRect();
    const w = parseFloat(el.pageImage.style.width) || imgRect.width;
    const h = parseFloat(el.pageImage.style.height) || imgRect.height;
    populatePdfTextLayer(el.pdfTextLayer, blocks, w, h);
  }

  async function loadVerticalSlotPdfText(slot, comicId, pageIndex) {
    if (!isCurrentComicPdf()) return;
    let layer = slot.querySelector(".pdf-text-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "pdf-text-layer hidden";
      slot.appendChild(layer);
    }
    const blocks = await fetchPdfPageTextLayer(comicId, pageIndex);
    if (
      !state.readerOpen ||
      state.readerMode !== "vertical" ||
      !state.currentComic ||
      state.currentComic.id !== comicId ||
      !slot.isConnected
    ) {
      return;
    }
    const img = slot.querySelector(".vertical-page-img");
    const w = (img && parseFloat(img.style.width)) || slot.clientWidth;
    const h = (img && parseFloat(img.style.height)) || slot.clientHeight;
    populatePdfTextLayer(layer, blocks, w, h);
  }

  function sizeVerticalSlot(slot, stageRect) {
    const img = slot.querySelector(".vertical-page-img");
    if (!img) return;
    const natW = Number(img.dataset.naturalWidth) || 0;
    const natH = Number(img.dataset.naturalHeight) || 0;

    if (natW && natH) {
      const dims = computePageDisplaySize(natW, natH, stageRect);
      img.style.width = `${dims.width}px`;
      img.style.height = `${dims.height}px`;
      slot.style.width = `${dims.width}px`;
      slot.style.minHeight = "";
      const textLayer = slot.querySelector(".pdf-text-layer");
      if (textLayer && !textLayer.classList.contains("hidden")) {
        layoutPdfTextLayer(textLayer, dims.width, dims.height);
      }
    } else {
      const est = computePageDisplaySize(1000, 1500, stageRect);
      slot.style.width = `${est.width}px`;
      slot.style.minHeight = `${est.height}px`;
    }
  }

  function ensureVerticalSlotLoaded(slot) {
    if (!slot || !state.currentComic) return;
    const img = slot.querySelector(".vertical-page-img");
    if (!img || img.dataset.srcAssigned === "1") return;

    const idx = Number(slot.dataset.pageIndex);
    const comicId = state.currentComic.id;
    img.dataset.srcAssigned = "1";

    img.onload = () => {
      if (!state.currentComic || state.currentComic.id !== comicId) return;
      img.dataset.naturalWidth = String(img.naturalWidth || 1000);
      img.dataset.naturalHeight = String(img.naturalHeight || 1500);
      slot.classList.add("loaded");
      sizeVerticalSlot(slot, el.readerStage.getBoundingClientRect());
      if (isCurrentComicPdf()) {
        loadVerticalSlotPdfText(slot, comicId, idx);
      }
    };
    img.onerror = () => {
      const ph = slot.querySelector(".vertical-page-placeholder");
      if (ph) ph.textContent = `Sayfa ${idx + 1} yüklenemedi`;
    };
    img.src = pageUrl(comicId, idx);
  }

  function buildVerticalStream(startPage = 0) {
    teardownVerticalStream();
    if (!state.currentComic || state.totalPages <= 0) return;

    const stageRect = el.readerStage.getBoundingClientRect();
    const fragment = document.createDocumentFragment();
    const slots = [];

    for (let i = 0; i < state.totalPages; i++) {
      const slot = document.createElement("div");
      slot.className = "vertical-page-slot";
      slot.dataset.pageIndex = String(i);

      const placeholder = document.createElement("div");
      placeholder.className = "vertical-page-placeholder";
      placeholder.textContent = `Sayfa ${i + 1}`;

      const img = document.createElement("img");
      img.className = "vertical-page-img";
      img.loading = "lazy";
      img.decoding = "async";
      img.alt = `Sayfa ${i + 1}`;
      img.draggable = false;

      slot.appendChild(placeholder);
      slot.appendChild(img);
      sizeVerticalSlot(slot, stageRect);

      slots.push(slot);
      fragment.appendChild(slot);
    }

    el.verticalStream.appendChild(fragment);

    if ("IntersectionObserver" in window) {
      verticalLazyObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              ensureVerticalSlotLoaded(entry.target);
              verticalLazyObserver?.unobserve(entry.target);
            }
          }
        },
        {
          root: el.readerStage,
          rootMargin: "1200px 0px",
          threshold: 0.01,
        }
      );
      for (const slot of slots) {
        verticalLazyObserver.observe(slot);
      }
    } else {
      for (const slot of slots) {
        ensureVerticalSlotLoaded(slot);
      }
    }

    // Başlangıç sayfasını ve hemen yakınındaki komşuları öncelikli yükle
    for (let offset = -1; offset <= 2; offset++) {
      const targetSlot = slots[startPage + offset];
      if (targetSlot) ensureVerticalSlotLoaded(targetSlot);
    }

    updateReaderPageUi(startPage);
    requestAnimationFrame(() => {
      scrollToVerticalPage(startPage, "auto");
    });
  }

  function scrollToVerticalPage(index, behavior = "smooth") {
    const slot = el.verticalStream.querySelector(`.vertical-page-slot[data-page-index="${index}"]`);
    if (!slot) return;

    // Hedef ve hemen yanındaki sayfaların yüklenmesini garantile
    ensureVerticalSlotLoaded(slot);
    const nextSlot = slot.nextElementSibling;
    const prevSlot = slot.previousElementSibling;
    if (nextSlot) ensureVerticalSlotLoaded(nextSlot);
    if (prevSlot) ensureVerticalSlotLoaded(prevSlot);

    verticalProgrammaticScroll = true;
    clearTimeout(verticalProgrammaticTimer);
    const targetTop = Math.max(0, slot.offsetTop - 12);
    el.readerStage.scrollTo({ top: targetTop, behavior });
    verticalProgrammaticTimer = setTimeout(() => {
      verticalProgrammaticScroll = false;
    }, behavior === "smooth" ? 450 : 80);
  }

  function detectActiveVerticalPage() {
    if (!state.readerOpen || state.readerMode !== "vertical" || verticalProgrammaticScroll) {
      return;
    }
    const slots = el.verticalStream.children;
    if (!slots.length) return;

    const stageRect = el.readerStage.getBoundingClientRect();
    const readingLine = stageRect.top + stageRect.height * 0.38;

    let bestIndex = state.currentPage;
    let bestDist = Infinity;

    const atBottom =
      el.readerStage.scrollTop + el.readerStage.clientHeight >= el.readerStage.scrollHeight - 24;
    if (atBottom) {
      bestIndex = slots.length - 1;
    } else {
      for (let i = 0; i < slots.length; i++) {
        const rect = slots[i].getBoundingClientRect();
        if (rect.top <= readingLine && rect.bottom >= readingLine) {
          bestIndex = i;
          break;
        }
        const center = (rect.top + rect.bottom) / 2;
        const dist = Math.abs(center - readingLine);
        if (dist < bestDist) {
          bestDist = dist;
          bestIndex = i;
        }
      }
    }

    if (bestIndex !== state.currentPage) {
      state.currentPage = bestIndex;
      updateReaderPageUi(bestIndex);
      scheduleSaveProgress(state.currentComic.id, bestIndex, state.totalPages);
    }
  }

  function applyReaderModeUi() {
    const isVertical = state.readerMode === "vertical";

    el.readerModeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.readerMode === state.readerMode);
    });

    el.readerStage.classList.toggle("vertical-mode", isVertical);
    el.pageWrapper.classList.toggle("hidden", isVertical);
    el.verticalStream.classList.toggle("hidden", !isVertical);
    el.prevPageFloating.classList.toggle("hidden", isVertical);
    el.nextPageFloating.classList.toggle("hidden", isVertical);

    if (isVertical) {
      el.pageLoader.classList.add("hidden");
      el.readerStage.classList.remove("scrollable-top", "can-pan", "panning");
    }
  }

  function setReaderMode(mode) {
    if (mode !== "single" && mode !== "vertical") return;
    if (state.readerMode === mode && state.readerOpen) return;

    if (mode === "single" && state.autoScrollActive) {
      stopAutoScroll();
    }

    state.readerMode = mode;
    saveStoredPref("cizgi_reader_mode", mode);
    applyReaderModeUi();

    if (!state.readerOpen || !state.currentComic) return;

    if (mode === "vertical") {
      buildVerticalStream(state.currentPage);
    } else {
      teardownVerticalStream();
      loadCurrentPage();
    }
  }

  async function openComicReader(comicId, { preserveQueue = false } = {}) {
    if (!preserveQueue) {
      state.activeReadingQueue = null;
    }
    // EPUB kitapları özel Kitap Okuma Modunda aç
    const knownComic = state.comics.find((c) => c.id === comicId);
    if (knownComic && String(knownComic.format || "").toUpperCase() === "EPUB") {
      await openEpubReader(comicId);
      return;
    }

    try {
      const details = await apiFetch(`/api/comics/${comicId}`);
      if (String(details.format || "").toUpperCase() === "EPUB") {
        await openEpubReader(comicId);
        return;
      }
      if (!details.page_count || details.page_count <= 0) {
        showToast(details.error || "Bu çizgi romanda okunabilir sayfa bulunamadı.", "error");
        return;
      }

      state.currentComic = details;
      state.totalPages = details.page_count;
      const savedPage = details.progress ? details.progress.page : 0;
      state.currentPage = Math.max(0, Math.min(savedPage, state.totalPages - 1));
      state.zoom = 1;
      state.readerOpen = true;

      el.readerTitle.textContent = details.title;
      el.backToLibraryLabel.textContent = state.activeReadingQueue
        ? "Okuma Sırasına Dön"
        : state.activeSeriesId
          ? "Seriye Dön"
          : "Kütüphane";
      el.pageSlider.min = "1";
      el.pageSlider.max = String(state.totalPages);

      el.readerView.classList.remove("hidden");
      el.readerView.setAttribute("aria-hidden", "false");
      document.body.classList.add("reader-open");
      resetReaderBarsState();

      el.aiError.classList.add("hidden");
      el.aiResultCard.classList.add("hidden");
      el.aiQueryInput.value = "";

      applyReaderModeUi();
      applyFitAndZoom();
      updateNextIssueButton();

      if (state.readerMode === "vertical") {
        buildVerticalStream(state.currentPage);
      } else {
        teardownVerticalStream();
        loadCurrentPage();
      }
      loadBookmarks(details.id);
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  function isFullscreenActive() {
    return Boolean(document.fullscreenElement || state.desktopFullscreen);
  }

  function syncFullscreenBodyClass() {
    document.body.classList.toggle("is-fullscreen", isFullscreenActive());
  }

  function exitFullscreenSafe() {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    const api = window.pywebview && window.pywebview.api;
    if (api) {
      if (typeof api.exit_fullscreen === "function") {
        Promise.resolve(api.exit_fullscreen())
          .then((fs) => {
            state.desktopFullscreen = Boolean(fs);
            syncFullscreenBodyClass();
          })
          .catch(() => {
            state.desktopFullscreen = false;
            syncFullscreenBodyClass();
          });
      } else if (typeof api.set_fullscreen === "function") {
        Promise.resolve(api.set_fullscreen(false))
          .then((fs) => {
            state.desktopFullscreen = Boolean(fs);
            syncFullscreenBodyClass();
          })
          .catch(() => {
            state.desktopFullscreen = false;
            syncFullscreenBodyClass();
          });
      } else if (state.desktopFullscreen && typeof api.toggle_fullscreen === "function") {
        Promise.resolve(api.toggle_fullscreen())
          .then(() => {
            state.desktopFullscreen = false;
            syncFullscreenBodyClass();
          })
          .catch(() => {
            state.desktopFullscreen = false;
            syncFullscreenBodyClass();
          });
      }
    } else {
      state.desktopFullscreen = false;
      syncFullscreenBodyClass();
    }
  }

  function toggleFullscreen() {
    const api = window.pywebview && window.pywebview.api;
    if (api && typeof api.toggle_fullscreen === "function") {
      Promise.resolve(api.toggle_fullscreen())
        .then((fs) => {
          state.desktopFullscreen = typeof fs === "boolean" ? fs : !state.desktopFullscreen;
          syncFullscreenBodyClass();
          if (state.readerOpen) {
            setTimeout(applyFitAndZoom, 80);
          }
        })
        .catch(() => {});
      return;
    }
    if (!document.fullscreenElement) {
      const target = state.epubOpen
        ? el.epubReaderView
        : state.readerOpen
          ? el.readerView
          : document.documentElement;
      target.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  // --- EPUB Kitap Okuma Modu ---

  let epubScrollSaveTimer = null;

  function applyEpubAppearance() {
    el.epubReaderView.setAttribute("data-epub-theme", state.epubTheme);
    el.epubReaderView.style.setProperty("--epub-font-size", `${state.epubFontSize}px`);

    el.epubThemeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.epubThemeBtn === state.epubTheme);
    });

    const pct = Math.round((state.epubFontSize / 19) * 100);
    el.epubFontResetBtn.textContent = `${pct}%`;
  }

  function setEpubTheme(theme) {
    if (!["dark", "sepia", "light"].includes(theme)) return;
    state.epubTheme = theme;
    saveStoredPref("cizgi_epub_theme", theme);
    applyEpubAppearance();
  }

  function adjustEpubFontSize(delta) {
    state.epubFontSize = Math.max(14, Math.min(30, state.epubFontSize + delta));
    saveStoredPref("cizgi_epub_font_size", String(state.epubFontSize));
    applyEpubAppearance();
  }

  function resetEpubFontSize() {
    state.epubFontSize = 19;
    saveStoredPref("cizgi_epub_font_size", String(state.epubFontSize));
    applyEpubAppearance();
  }

  function setEpubTocOpen(open) {
    state.epubTocOpen = Boolean(open);
    el.epubTocDrawer.classList.toggle("hidden", !state.epubTocOpen);
  }

  function getEpubScrollRatio() {
    const maxScroll = el.epubScrollStage.scrollHeight - el.epubScrollStage.clientHeight;
    if (maxScroll <= 10) return 0;
    return Math.max(0, Math.min(1, el.epubScrollStage.scrollTop / maxScroll));
  }

  function scheduleSaveEpubProgress(bookId, chapterIdx, totalChapters, scrollRatio = 0) {
    const progressEntry = {
      page: chapterIdx,
      total: totalChapters,
      scroll_ratio: Number(scrollRatio.toFixed(4)),
      updated_at: Date.now() / 1000,
    };
    const target = state.comics.find((c) => c.id === bookId);
    if (target) {
      target.progress = progressEntry;
    }
    syncSeriesProgress(bookId, progressEntry);

    clearTimeout(epubScrollSaveTimer);
    epubScrollSaveTimer = setTimeout(() => {
      apiFetch(`/api/comics/${bookId}/progress`, {
        method: "POST",
        body: JSON.stringify({
          page: chapterIdx,
          total: totalChapters,
          scroll_ratio: progressEntry.scroll_ratio,
        }),
      }).catch(() => {});
    }, 350);
  }

  function renderEpubToc() {
    el.epubTocList.innerHTML = "";
    if (!state.epubBook || !Array.isArray(state.epubBook.chapters)) return;

    const frag = document.createDocumentFragment();
    for (const ch of state.epubBook.chapters) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `epub-toc-item${ch.index === state.epubChapterIndex ? " active" : ""}`;
      btn.textContent = `${ch.index + 1}. ${ch.title}`;
      btn.addEventListener("click", () => {
        setEpubTocOpen(false);
        loadEpubChapter(ch.index, 0);
      });
      frag.appendChild(btn);
    }
    el.epubTocList.appendChild(frag);
  }

  async function loadEpubChapter(chapterIndex, restoreScrollRatio = 0) {
    if (!state.epubBook) return;
    const total = state.epubBook.chapter_count || 1;
    const clamped = Math.max(0, Math.min(chapterIndex, total - 1));
    state.epubChapterIndex = clamped;

    el.epubChapterBadge.textContent = `Bölüm ${clamped + 1} / ${total}`;
    el.epubChapterSlider.value = String(clamped + 1);
    const pct = Math.round(((clamped + 1) / total) * 100);
    el.epubProgressPct.textContent = `%${pct}`;
    el.epubPrevChapterBtn.disabled = clamped <= 0;
    el.epubNextChapterBtn.disabled = clamped >= total - 1;

    renderEpubToc();

    el.epubArticle.innerHTML = "";
    el.epubLoading.classList.remove("hidden");

    const bookId = state.epubBook.id;
    try {
      const data = await apiFetch(`/api/comics/${bookId}/epub/chapter/${clamped}`);
      if (!state.epubOpen || !state.epubBook || state.epubBook.id !== bookId || state.epubChapterIndex !== clamped) {
        return;
      }
      el.epubCurrentChapterName.textContent = data.title || `Bölüm ${clamped + 1}`;
      el.epubArticle.innerHTML = data.html || "<p>Bu bölümde metin bulunamadı.</p>";

      requestAnimationFrame(() => {
        const maxScroll = Math.max(0, el.epubScrollStage.scrollHeight - el.epubScrollStage.clientHeight);
        el.epubScrollStage.scrollTop = restoreScrollRatio > 0 ? Math.round(maxScroll * restoreScrollRatio) : 0;
      });

      scheduleSaveEpubProgress(bookId, clamped, total, restoreScrollRatio);
    } catch (err) {
      el.epubArticle.innerHTML = `<p>${escapeHtml(err.message)}</p>`;
    } finally {
      el.epubLoading.classList.add("hidden");
    }
  }

  async function openEpubReader(bookId) {
    try {
      const data = await apiFetch(`/api/comics/${bookId}/epub/chapters`);
      if (!data.chapter_count || data.chapter_count <= 0) {
        showToast("Bu EPUB dosyasında okunabilir bölüm bulunamadı.", "error");
        return;
      }

      state.epubBook = data;
      state.epubOpen = true;
      const savedCh = data.progress ? Number(data.progress.page || 0) : 0;
      const savedRatio = data.progress && typeof data.progress.scroll_ratio === "number" ? data.progress.scroll_ratio : 0;
      state.epubChapterIndex = Math.max(0, Math.min(savedCh, data.chapter_count - 1));

      el.epubTitle.textContent = data.title || "EPUB Kitap";
      el.epubAuthorLabel.textContent = data.author || "";
      el.epubBackLabel.textContent = state.activeReadingQueue
        ? "Okuma Sırasına Dön"
        : state.activeSeriesId
          ? "Seriye Dön"
          : "Kütüphane";
      el.epubChapterSlider.min = "1";
      el.epubChapterSlider.max = String(data.chapter_count);

      setEpubTocOpen(false);
      applyEpubAppearance();

      el.epubReaderView.classList.remove("hidden");
      el.epubReaderView.setAttribute("aria-hidden", "false");
      document.body.classList.add("reader-open");

      await loadEpubChapter(state.epubChapterIndex, savedRatio);
      loadBookmarks(data.id);
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  function closeEpubReader() {
    exitFullscreenSafe();
    hideSelectionTranslateBtn();
    closeTranslatePopover();
    clearTimeout(epubScrollSaveTimer);
    if (state.epubBook) {
      // Çıkarken son kaydırma konumunu kaydet
      const ratio = getEpubScrollRatio();
      apiFetch(`/api/comics/${state.epubBook.id}/progress`, {
        method: "POST",
        body: JSON.stringify({
          page: state.epubChapterIndex,
          total: state.epubBook.chapter_count || 1,
          scroll_ratio: Number(ratio.toFixed(4)),
        }),
      }).catch(() => {});
    }
    state.epubOpen = false;
    state.epubBook = null;
    state.activeReadingQueue = null;
    setEpubTocOpen(false);
    el.epubArticle.innerHTML = "";
    el.epubReaderView.classList.add("hidden");
    el.epubReaderView.setAttribute("aria-hidden", "true");
    document.body.classList.remove("reader-open");
    if (state.viewMode === "orders") {
      loadReadingOrders(true);
    }
    renderLibrary();
  }

  function closeReader() {
    exitFullscreenSafe();
    resetReaderBarsState();
    stopAutoScroll();
    setMagnifierActive(false);
    closeZoomPopover();
    closeBookmarksPopover();
    closeVisualTranslateMode();
    hideSelectionTranslateBtn();
    closeTranslatePopover();
    teardownVerticalStream();
    el.pdfTextLayer.innerHTML = "";
    el.pdfTextLayer.classList.add("hidden");
    state.readerOpen = false;
    state.currentBookmarks = [];
    state.activeReadingQueue = null;
    setAiDrawerOpen(false);
    el.readerView.classList.add("hidden");
    el.readerView.setAttribute("aria-hidden", "true");
    document.body.classList.remove("reader-open");
    if (state.viewMode === "orders") {
      loadReadingOrders(true);
    }
    renderLibrary();
  }

  function pageUrl(comicId, pageIndex) {
    return `/api/comics/${comicId}/page/${pageIndex}`;
  }

  function preloadPage(comicId, pageIndex) {
    if (pageIndex < 0 || pageIndex >= state.totalPages) return;
    const img = new Image();
    img.src = pageUrl(comicId, pageIndex);
  }

  function loadCurrentPage() {
    if (!state.currentComic) return;
    const comicId = state.currentComic.id;
    const idx = state.currentPage;
    const url = pageUrl(comicId, idx);

    updateReaderPageUi(idx);

    el.pageImage.classList.add("loading");
    el.pageLoader.classList.remove("hidden");
    el.pdfTextLayer.innerHTML = "";
    el.pdfTextLayer.classList.add("hidden");
    hideSelectionTranslateBtn();

    const loaderImg = new Image();
    loaderImg.onload = () => {
      if (!state.currentComic || state.currentComic.id !== comicId || state.currentPage !== idx) {
        return;
      }
      el.pageImage.src = url;
      el.pageImage.dataset.naturalWidth = String(loaderImg.naturalWidth || 1000);
      el.pageImage.dataset.naturalHeight = String(loaderImg.naturalHeight || 1500);
      el.pageImage.classList.remove("loading");
      el.pageLoader.classList.add("hidden");
      applyFitAndZoom();
      el.readerStage.scrollTo({ top: 0, left: 0 });
      if (isCurrentComicPdf()) {
        loadSinglePagePdfText(comicId, idx);
      }
    };
    loaderImg.onerror = () => {
      el.pageLoader.classList.add("hidden");
      el.pageImage.classList.remove("loading");
      showToast(`Sayfa ${idx + 1} yüklenemedi.`, "error");
    };
    loaderImg.src = url;

    preloadPage(comicId, idx + 1);
    preloadPage(comicId, idx + 2);
    preloadPage(comicId, idx - 1);

    scheduleSaveProgress(comicId, idx, state.totalPages);
  }

  function syncSeriesProgress(comicId, progressEntry) {
    for (const s of state.series) {
      if (!s.comics || !s.comics.length) continue;
      let matched = false;
      for (const c of s.comics) {
        if (c.id === comicId) {
          c.progress = progressEntry;
          matched = true;
        }
      }
      if (!matched) continue;

      let readPages = 0;
      let totalPages = 0;
      let completedCount = 0;
      let lastReadAt = 0;
      let resumeComicId = s.comics[0].id;

      for (const c of s.comics) {
        const pages = Number(c.page_count || 0);
        totalPages += pages;
        if (c.progress && pages > 0) {
          const currentP = Math.min(pages, Number(c.progress.page || 0) + 1);
          readPages += currentP;
          if (currentP >= pages) completedCount += 1;
          const updated = Number(c.progress.updated_at || 0);
          if (updated > lastReadAt) {
            lastReadAt = updated;
            resumeComicId = c.id;
          }
        }
      }

      s.completed_count = completedCount;
      s.progress_pct =
        totalPages > 0 && readPages > 0 ? Math.min(100, Math.round((readPages / totalPages) * 100)) : 0;
      s.last_read_at = lastReadAt;
      s.resume_comic_id = resumeComicId;
    }
  }

  function scheduleSaveProgress(comicId, page, total) {
    const progressEntry = { page, total, updated_at: Date.now() / 1000 };
    const target = state.comics.find((c) => c.id === comicId);
    if (target) {
      target.progress = progressEntry;
    }
    syncSeriesProgress(comicId, progressEntry);

    clearTimeout(progressTimer);
    progressTimer = setTimeout(() => {
      apiFetch(`/api/comics/${comicId}/progress`, {
        method: "POST",
        body: JSON.stringify({ page, total }),
      }).catch(() => {});
    }, 350);
  }

  function goToPage(index) {
    if (!state.currentComic) return;
    const clamped = Math.max(0, Math.min(index, state.totalPages - 1));
    if (state.readerMode === "vertical") {
      state.currentPage = clamped;
      updateReaderPageUi(clamped);
      scrollToVerticalPage(clamped, "smooth");
      scheduleSaveProgress(state.currentComic.id, clamped, state.totalPages);
      return;
    }
    if (clamped === state.currentPage) return;
    state.currentPage = clamped;
    loadCurrentPage();
  }

  function applyFitAndZoom() {
    el.fitButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.fit === state.fitMode);
    });

    const zoomPct = Math.round(state.zoom * 100);
    el.zoomResetBtn.textContent = `${zoomPct}%`;
    syncZoomPopoverUi(zoomPct);

    const stageRect = el.readerStage.getBoundingClientRect();

    if (state.readerMode === "vertical") {
      const slots = el.verticalStream.children;
      for (let i = 0; i < slots.length; i++) {
        sizeVerticalSlot(slots[i], stageRect);
      }
      return;
    }

    const natW = Number(el.pageImage.dataset.naturalWidth) || el.pageImage.naturalWidth || 0;
    const natH = Number(el.pageImage.dataset.naturalHeight) || el.pageImage.naturalHeight || 0;

    if (!natW || !natH) {
      return;
    }

    const dims = computePageDisplaySize(natW, natH, stageRect);
    el.pageImage.style.width = `${dims.width}px`;
    el.pageImage.style.height = `${dims.height}px`;

    if (isCurrentComicPdf() && !el.pdfTextLayer.classList.contains("hidden")) {
      layoutPdfTextLayer(el.pdfTextLayer, dims.width, dims.height);
    }

    const needsVertScroll = dims.height > stageRect.height - 20;
    const needsHorizScroll = dims.width > stageRect.width - 20;
    el.readerStage.classList.toggle("scrollable-top", needsVertScroll);
    el.readerStage.classList.toggle("can-pan", needsVertScroll || needsHorizScroll);
  }

  function adjustZoom(delta) {
    state.zoom = Math.max(0.25, Math.min(4.0, Number((state.zoom + delta).toFixed(2))));
    applyFitAndZoom();
  }

  function resetZoom() {
    state.zoom = 1;
    applyFitAndZoom();
  }

  function setZoomPercent(pct) {
    const num = Number(pct);
    if (!Number.isFinite(num)) return;
    const clamped = Math.max(25, Math.min(400, Math.round(num)));
    state.zoom = Number((clamped / 100).toFixed(2));
    applyFitAndZoom();
  }

  function syncZoomPopoverUi(zoomPct) {
    el.zoomSliderValue.textContent = `${zoomPct}%`;
    el.zoomRangeSlider.value = String(Math.max(50, Math.min(300, zoomPct)));
    if (document.activeElement !== el.zoomCustomInput) {
      el.zoomCustomInput.value = String(zoomPct);
    }
    el.zoomPresetButtons.forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.zoomPreset) === zoomPct);
    });
  }

  function closeZoomPopover() {
    el.zoomPopover.classList.add("hidden");
    syncReaderBarsVisibility();
  }

  function toggleZoomPopover() {
    const willOpen = el.zoomPopover.classList.contains("hidden");
    closeBookmarksPopover();
    if (willOpen) {
      syncZoomPopoverUi(Math.round(state.zoom * 100));
      el.zoomPopover.classList.remove("hidden");
      syncReaderBarsVisibility();
    } else {
      closeZoomPopover();
    }
  }

  // --- Okuyucu Üst/Alt Bar Otomatik Gizleme (Auto-Hide) ---

  const READER_EDGE_THRESHOLD = 60;
  const READER_BAR_HIDE_DELAY = 450;
  let topBarHideTimer = null;
  let bottomBarHideTimer = null;

  function isTopBarLockedVisible() {
    return Boolean(
      state.readerBarsPinned ||
        state.readerHoverTop ||
        state.aiDrawerOpen ||
        state.visualTranslateOpen ||
        !el.zoomPopover.classList.contains("hidden") ||
        !el.bookmarksPopover.classList.contains("hidden") ||
        !el.translatePopover.classList.contains("hidden")
    );
  }

  function isBottomBarLockedVisible() {
    return Boolean(
      state.readerBarsPinned || state.readerHoverBottom || state.autoScrollActive
    );
  }

  function showReaderTopBar() {
    clearTimeout(topBarHideTimer);
    topBarHideTimer = null;
    el.readerView.classList.add("show-topbar");
  }

  function scheduleHideReaderTopBar() {
    if (isTopBarLockedVisible()) {
      showReaderTopBar();
      return;
    }
    if (topBarHideTimer) return;
    topBarHideTimer = setTimeout(() => {
      topBarHideTimer = null;
      if (!isTopBarLockedVisible()) {
        el.readerView.classList.remove("show-topbar");
      }
    }, READER_BAR_HIDE_DELAY);
  }

  function showReaderBottomBar() {
    clearTimeout(bottomBarHideTimer);
    bottomBarHideTimer = null;
    el.readerView.classList.add("show-bottombar");
  }

  function scheduleHideReaderBottomBar() {
    if (isBottomBarLockedVisible()) {
      showReaderBottomBar();
      return;
    }
    if (bottomBarHideTimer) return;
    bottomBarHideTimer = setTimeout(() => {
      bottomBarHideTimer = null;
      if (!isBottomBarLockedVisible()) {
        el.readerView.classList.remove("show-bottombar");
      }
    }, READER_BAR_HIDE_DELAY);
  }

  function syncReaderBarsVisibility() {
    if (!state.readerOpen) return;
    el.readerView.classList.toggle("bars-pinned", state.readerBarsPinned);
    if (isTopBarLockedVisible()) {
      showReaderTopBar();
    } else if (el.readerView.classList.contains("show-topbar")) {
      scheduleHideReaderTopBar();
    }
    if (isBottomBarLockedVisible()) {
      showReaderBottomBar();
    } else if (el.readerView.classList.contains("show-bottombar")) {
      scheduleHideReaderBottomBar();
    }
  }

  function toggleReaderBarsPinned() {
    if (!state.readerOpen) return;
    state.readerBarsPinned = !state.readerBarsPinned;
    clearTimeout(topBarHideTimer);
    clearTimeout(bottomBarHideTimer);
    topBarHideTimer = null;
    bottomBarHideTimer = null;
    el.readerView.classList.toggle("bars-pinned", state.readerBarsPinned);
    if (state.readerBarsPinned) {
      el.readerView.classList.add("show-topbar", "show-bottombar");
    } else {
      if (!isTopBarLockedVisible()) el.readerView.classList.remove("show-topbar");
      if (!isBottomBarLockedVisible()) el.readerView.classList.remove("show-bottombar");
    }
  }

  function resetReaderBarsState() {
    clearTimeout(topBarHideTimer);
    clearTimeout(bottomBarHideTimer);
    topBarHideTimer = null;
    bottomBarHideTimer = null;
    state.readerBarsPinned = false;
    state.readerHoverTop = false;
    state.readerHoverBottom = false;
    el.readerView.classList.remove("bars-pinned", "show-topbar", "show-bottombar");
  }

  // --- Otomatik Kaydırma (Dikey Akış) ---

  let autoScrollRaf = null;
  let autoScrollLastTs = 0;

  function syncAutoScrollUi() {
    el.autoScrollBtn.classList.toggle("is-active", state.autoScrollActive);
    el.autoScrollBar.classList.toggle("hidden", !state.autoScrollActive);
    el.autoScrollSpeedLabel.textContent = `${state.autoScrollSpeed} px/s`;
    el.autoScrollPauseBtn.textContent = state.autoScrollPaused
      ? t("autoScrollResume")
      : t("autoScrollPause");
    el.autoScrollPresetButtons.forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.scrollSpeed) === state.autoScrollSpeed);
    });
    syncReaderBarsVisibility();
  }

  function autoScrollTick(ts) {
    if (!state.autoScrollActive || state.autoScrollPaused || !state.readerOpen) {
      autoScrollRaf = null;
      return;
    }
    if (!autoScrollLastTs) autoScrollLastTs = ts;
    const dt = Math.min(0.1, (ts - autoScrollLastTs) / 1000);
    autoScrollLastTs = ts;

    const maxScroll = el.readerStage.scrollHeight - el.readerStage.clientHeight;
    if (el.readerStage.scrollTop >= maxScroll - 2) {
      state.autoScrollPaused = true;
      syncAutoScrollUi();
      autoScrollRaf = null;
      return;
    }

    el.readerStage.scrollTop += state.autoScrollSpeed * dt;
    autoScrollRaf = requestAnimationFrame(autoScrollTick);
  }

  function startAutoScroll() {
    if (!state.readerOpen) return;
    if (state.readerMode !== "vertical") {
      setReaderMode("vertical");
    }
    state.autoScrollActive = true;
    state.autoScrollPaused = false;
    autoScrollLastTs = 0;
    syncAutoScrollUi();
    if (autoScrollRaf === null) {
      autoScrollRaf = requestAnimationFrame(autoScrollTick);
    }
  }

  function stopAutoScroll() {
    state.autoScrollActive = false;
    state.autoScrollPaused = false;
    if (autoScrollRaf !== null) {
      cancelAnimationFrame(autoScrollRaf);
      autoScrollRaf = null;
    }
    autoScrollLastTs = 0;
    syncAutoScrollUi();
  }

  function setAutoScrollSpeed(pxPerSec) {
    state.autoScrollSpeed = Math.max(15, Math.min(360, Math.round(pxPerSec)));
    syncAutoScrollUi();
  }

  // --- Büyüteç Aracı (Yuvarlak Mercek) ---

  const MAGNIFIER_ZOOM = 2.2;
  const MAGNIFIER_SIZE = 196;

  function hideMagnifierLens() {
    el.magnifierLens.classList.add("hidden");
  }

  function setMagnifierActive(enabled) {
    state.magnifierActive = Boolean(enabled);
    el.magnifierBtn.classList.toggle("is-active", state.magnifierActive);
    el.readerStage.classList.toggle("magnifier-active", state.magnifierActive);
    if (state.magnifierActive) {
      closeVisualTranslateMode();
    } else {
      hideMagnifierLens();
    }
  }

  function updateMagnifierAt(clientX, clientY, targetEl) {
    if (!state.magnifierActive || !state.readerOpen) return;
    const imgEl =
      targetEl && targetEl.closest ? targetEl.closest(".page-image, .vertical-page-img") : null;
    if (!imgEl || !imgEl.src || !imgEl.complete) {
      hideMagnifierLens();
      return;
    }

    const rect = imgEl.getBoundingClientRect();
    if (
      rect.width <= 0 ||
      rect.height <= 0 ||
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      hideMagnifierLens();
      return;
    }

    const relX = clientX - rect.left;
    const relY = clientY - rect.top;
    const half = MAGNIFIER_SIZE / 2;
    const bgW = rect.width * MAGNIFIER_ZOOM;
    const bgH = rect.height * MAGNIFIER_ZOOM;
    const bgX = -(relX * MAGNIFIER_ZOOM - half);
    const bgY = -(relY * MAGNIFIER_ZOOM - half);

    el.magnifierLens.style.left = `${Math.round(clientX - half)}px`;
    el.magnifierLens.style.top = `${Math.round(clientY - half)}px`;
    el.magnifierLens.style.backgroundImage = `url("${imgEl.src}")`;
    el.magnifierLens.style.backgroundSize = `${bgW.toFixed(1)}px ${bgH.toFixed(1)}px`;
    el.magnifierLens.style.backgroundPosition = `${bgX.toFixed(1)}px ${bgY.toFixed(1)}px`;
    el.magnifierLens.classList.remove("hidden");
  }

  // --- Yer İmleri (Sayfa Kaydetme) ---

  function closeBookmarksPopover() {
    el.bookmarksPopover.classList.add("hidden");
    syncReaderBarsVisibility();
  }

  function updateBookmarkUi() {
    const bookmarks = state.currentBookmarks || [];
    el.bookmarkCountBadge.textContent = String(bookmarks.length);
    const isBookmarked = bookmarks.some((b) => Number(b.page) === state.currentPage);
    el.bookmarkBtn.classList.toggle("is-bookmarked", isBookmarked);
    el.bookmarkBtn.title = isBookmarked
      ? t("bookmarkRemoveTitle")
      : t("bookmarkAddTitle");

    el.bookmarksList.innerHTML = "";
    if (bookmarks.length === 0) {
      el.bookmarksEmpty.classList.remove("hidden");
      return;
    }
    el.bookmarksEmpty.classList.add("hidden");
    const frag = document.createDocumentFragment();
    for (const bm of bookmarks) {
      const row = document.createElement("div");
      row.className = `bookmark-item-row${Number(bm.page) === state.currentPage ? " current" : ""}`;

      const labelSpan = document.createElement("span");
      labelSpan.textContent = bm.label || `Sayfa ${Number(bm.page) + 1}`;

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "bookmark-item-del";
      delBtn.title = "Yer imini sil";
      delBtn.innerHTML =
        '<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
      delBtn.addEventListener("click", async (ev) => {
        ev.stopPropagation();
        if (!state.currentComic) return;
        try {
          const data = await apiFetch(
            `/api/comics/${state.currentComic.id}/bookmarks/${Number(bm.page)}`,
            { method: "DELETE" }
          );
          state.currentBookmarks = Array.isArray(data.bookmarks) ? data.bookmarks : [];
          updateBookmarkUi();
        } catch (err) {
          showToast(err.message || "Yer imi silinemedi.", "error");
        }
      });

      row.appendChild(labelSpan);
      row.appendChild(delBtn);
      row.addEventListener("click", () => {
        closeBookmarksPopover();
        goToPage(Number(bm.page));
      });
      frag.appendChild(row);
    }
    el.bookmarksList.appendChild(frag);
  }

  async function loadBookmarks(comicId) {
    state.currentBookmarks = [];
    updateBookmarkUi();
    if (!comicId) return;
    try {
      const data = await apiFetch(`/api/comics/${comicId}/bookmarks`);
      state.currentBookmarks = Array.isArray(data.bookmarks) ? data.bookmarks : [];
      updateBookmarkUi();
    } catch {
      // Sessizce geç
    }
  }

  async function toggleCurrentBookmark() {
    if (state.epubOpen && state.epubBook) {
      try {
        const ch = state.epubChapterIndex;
        const data = await apiFetch(`/api/comics/${state.epubBook.id}/bookmarks/toggle`, {
          method: "POST",
          body: JSON.stringify({ page: ch, label: `Bölüm ${ch + 1}` }),
        });
        state.currentBookmarks = Array.isArray(data.bookmarks) ? data.bookmarks : [];
        showToast(
          data.bookmarked ? `Bölüm ${ch + 1} yer imlerine eklendi.` : `Bölüm ${ch + 1} yer imlerinden kaldırıldı.`,
          "info"
        );
      } catch (err) {
        showToast(err.message || "Yer imi kaydedilemedi.", "error");
      }
      return;
    }

    if (!state.readerOpen || !state.currentComic) return;
    try {
      const pg = state.currentPage;
      const data = await apiFetch(`/api/comics/${state.currentComic.id}/bookmarks/toggle`, {
        method: "POST",
        body: JSON.stringify({ page: pg, label: `Sayfa ${pg + 1}` }),
      });
      state.currentBookmarks = Array.isArray(data.bookmarks) ? data.bookmarks : [];
      updateBookmarkUi();
      showToast(
        data.bookmarked ? `Sayfa ${pg + 1} yer imlerine eklendi.` : `Sayfa ${pg + 1} yer imlerinden kaldırıldı.`,
        "info"
      );
    } catch (err) {
      showToast(err.message || "Yer imi kaydedilemedi.", "error");
    }
  }

  // --- Bağlamsal AI Çeviri Aracı (EPUB Metin + Çizgi Roman Görsel) ---

  function hideSelectionTranslateBtn() {
    el.selectionTranslateBtn.classList.add("hidden");
    state.pendingSelection = null;
  }

  function closeTranslatePopover() {
    el.translatePopover.classList.add("hidden");
    syncReaderBarsVisibility();
  }

  function positionFloatingBox(boxEl, anchorRect) {
    const pad = 12;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bw = Math.min(370, vw - pad * 2);

    if (!anchorRect) {
      boxEl.style.left = `${Math.max(pad, Math.round(vw - bw - 18))}px`;
      boxEl.style.top = "66px";
      return;
    }

    let left = anchorRect.left + anchorRect.width / 2 - bw / 2;
    left = Math.max(pad, Math.min(vw - bw - pad, left));

    let top = anchorRect.bottom + 10;
    if (top + 260 > vh) {
      top = Math.max(62, anchorRect.top - 260);
    }

    boxEl.style.left = `${Math.round(left)}px`;
    boxEl.style.top = `${Math.round(top)}px`;
  }

  function extractContextSentence(selection) {
    if (!selection || selection.rangeCount === 0) return "";
    const selected = selection.toString().replace(/\s+/g, " ").trim();
    const anchorNode = selection.anchorNode;
    const blockEl =
      anchorNode && anchorNode.nodeType === 1
        ? anchorNode.closest(".pdf-text-block, p, li, blockquote, div, h1, h2, h3, h4")
        : anchorNode && anchorNode.parentElement
          ? anchorNode.parentElement.closest(".pdf-text-block, p, li, blockquote, div, h1, h2, h3, h4")
          : null;

    const fullText = (blockEl ? blockEl.textContent : anchorNode ? anchorNode.textContent : "") || "";
    const normalized = fullText.replace(/\s+/g, " ").trim();
    if (!normalized) return selected;
    if (normalized.length <= 360) return normalized;

    const idx = normalized.toLowerCase().indexOf(selected.toLowerCase());
    if (idx < 0) return normalized.slice(0, 360);

    // Seçilen metni kapsayan cümle sınırlarını bul
    const before = normalized.slice(0, idx);
    const after = normalized.slice(idx + selected.length);
    const prevPunct = Math.max(before.lastIndexOf("."), before.lastIndexOf("!"), before.lastIndexOf("?"));
    const start = prevPunct >= 0 ? prevPunct + 1 : Math.max(0, idx - 120);

    const nextMatch = after.search(/[.!?]/);
    const end =
      nextMatch >= 0
        ? idx + selected.length + nextMatch + 1
        : Math.min(normalized.length, idx + selected.length + 140);

    return normalized.slice(start, end).trim();
  }

  function isNodeInTranslatableText(node) {
    if (!node) return false;
    const elem = node.nodeType === 1 ? node : node.parentElement;
    if (!elem) return false;
    if (state.epubOpen && el.epubArticle.contains(elem)) return true;
    if (state.readerOpen && !state.cropModeActive && elem.closest(".pdf-text-layer")) {
      return true;
    }
    return false;
  }

  function updateTextSelectionTranslate() {
    if (!state.epubOpen && !state.readerOpen) {
      hideSelectionTranslateBtn();
      return;
    }
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      hideSelectionTranslateBtn();
      return;
    }

    const text = sel.toString().replace(/\s+/g, " ").trim();
    if (!text || text.length < 2 || text.length > 600) {
      hideSelectionTranslateBtn();
      return;
    }

    const range = sel.getRangeAt(0);
    if (!isNodeInTranslatableText(range.commonAncestorContainer)) {
      hideSelectionTranslateBtn();
      return;
    }

    const rect = range.getBoundingClientRect();
    if (!rect || (!rect.width && !rect.height)) {
      hideSelectionTranslateBtn();
      return;
    }

    const sentence = extractContextSentence(sel);
    state.pendingSelection = { text, sentence, rect };

    const btnW = 94;
    const left = Math.max(12, Math.min(window.innerWidth - btnW - 12, rect.left + rect.width / 2 - btnW / 2));
    const top = Math.max(60, rect.top - 38);
    el.selectionTranslateBtn.style.left = `${Math.round(left)}px`;
    el.selectionTranslateBtn.style.top = `${Math.round(top)}px`;
    el.selectionTranslateBtn.classList.remove("hidden");
  }

  function showTranslatePopoverLoading(anchorRect) {
    el.translateModelTag.textContent = "";
    el.translateError.classList.add("hidden");
    el.translateResult.classList.add("hidden");
    el.translateLoading.classList.remove("hidden");
    positionFloatingBox(el.translatePopover, anchorRect);
    el.translatePopover.classList.remove("hidden");
  }

  function renderTextTranslationResult(data) {
    el.translateModelTag.textContent = "";
    const parts = [];
    if (data.selected_text) {
      parts.push(`<div class="translate-quote">${escapeHtml(data.selected_text)}</div>`);
    }
    parts.push(
      `<div class="translate-main-meaning">${escapeHtml(data.translation || "Çeviri alınamadı.")}</div>`
    );
    if (data.sentence_translation) {
      parts.push(
        `<div class="translate-note-block">` +
          `<span class="translate-note-label">Cümle Bağlamı</span>` +
          `<span class="translate-note-text">${escapeHtml(data.sentence_translation)}</span>` +
        `</div>`
      );
    }
    if (data.idiom_note) {
      parts.push(
        `<div class="translate-note-block">` +
          `<span class="translate-note-label">Deyim / Kalıp</span>` +
          `<span class="translate-note-text">${escapeHtml(data.idiom_note)}</span>` +
        `</div>`
      );
    }
    if (data.grammar_note) {
      parts.push(
        `<div class="translate-note-block">` +
          `<span class="translate-note-label">Dilbilgisi &amp; Ton</span>` +
          `<span class="translate-note-text">${escapeHtml(data.grammar_note)}</span>` +
        `</div>`
      );
    }
    el.translateResult.innerHTML = parts.join("");
    el.translateResult.classList.remove("hidden");
  }

  function renderImageTranslationResult(data) {
    el.translateModelTag.textContent = "";
    const parts = [];
    if (data.summary) {
      parts.push(`<div class="translate-note-text">${escapeHtml(data.summary)}</div>`);
    }
    const items = Array.isArray(data.items) ? data.items : [];
    if (items.length === 0) {
      if (!data.summary) {
        parts.push(`<div class="translate-note-text">Seçilen görselde okunabilir metin bulunamadı.</div>`);
      }
    } else {
      for (const item of items) {
        parts.push(
          `<div class="translate-bubble-item">` +
            (item.original ? `<div class="translate-bubble-orig">${escapeHtml(item.original)}</div>` : "") +
            `<div class="translate-bubble-tr">${escapeHtml(item.translation || "")}</div>` +
            (item.note ? `<div class="translate-bubble-note">${escapeHtml(item.note)}</div>` : "") +
          `</div>`
        );
      }
    }
    el.translateResult.innerHTML = parts.join("");
    el.translateResult.classList.remove("hidden");
  }

  async function runTextTranslation(selectedText, contextSentence, anchorRect) {
    hideSelectionTranslateBtn();
    showTranslatePopoverLoading(anchorRect);
    try {
      const data = await apiFetch("/api/ai/translate", {
        method: "POST",
        body: JSON.stringify({
          mode: "text",
          selected_text: selectedText,
          context_sentence: contextSentence,
        }),
      });
      renderTextTranslationResult(data);
    } catch (err) {
      el.translateError.textContent = err.message;
      el.translateError.classList.remove("hidden");
    } finally {
      el.translateLoading.classList.add("hidden");
    }
  }

  function closeVisualTranslateMode() {
    state.visualTranslateOpen = false;
    state.cropModeActive = false;
    state.cropDragging = false;
    state.cropTargetImg = null;
    el.visualTranslateBar.classList.add("hidden");
    el.readerStage.classList.remove("crop-mode");
    el.cropSelectionBox.classList.add("hidden");
    el.startCropTranslateBtn.classList.add("btn-primary");
    el.startCropTranslateBtn.classList.remove("btn-secondary");
    el.visualTranslateHint.textContent = "Çevirmek istediğiniz yöntemi seçin:";
    syncReaderBarsVisibility();
  }

  function openVisualTranslateBar() {
    state.visualTranslateOpen = true;
    state.cropModeActive = false;
    el.readerStage.classList.remove("crop-mode");
    el.cropSelectionBox.classList.add("hidden");
    el.visualTranslateHint.textContent = "Çevirmek istediğiniz yöntemi seçin:";
    el.visualTranslateBar.classList.remove("hidden");
    syncReaderBarsVisibility();
  }

  function activateCropSelectionMode() {
    state.cropModeActive = true;
    el.readerStage.classList.add("crop-mode");
    el.visualTranslateHint.textContent = "Sayfa üzerinde konuşma balonunu fareyle seçin (Esc: iptal)";
    closeTranslatePopover();
  }

  async function runImageTranslation(pageIndex, cropObj = null, anchorRect = null) {
    if (!state.currentComic) return;
    showTranslatePopoverLoading(anchorRect);
    try {
      const data = await apiFetch("/api/ai/translate", {
        method: "POST",
        body: JSON.stringify({
          mode: "image",
          comic_id: state.currentComic.id,
          page_index: pageIndex,
          crop: cropObj,
        }),
      });
      renderImageTranslationResult(data);
    } catch (err) {
      el.translateError.textContent = err.message;
      el.translateError.classList.remove("hidden");
    } finally {
      el.translateLoading.classList.add("hidden");
    }
  }

  // --- AI Karakter Tanıma Paneli ---

  function setAiDrawerOpen(open) {
    state.aiDrawerOpen = open;
    el.aiDrawer.classList.toggle("hidden", !open);
    document.body.classList.toggle("ai-drawer-open", open);
    el.aiMissingKeyNotice.classList.toggle("hidden", Boolean(state.settings.has_api_key));
    syncReaderBarsVisibility();
    setTimeout(applyFitAndZoom, 50);
  }

  async function runAiIdentify({ forceIncludePage = null, customQuery = null } = {}) {
    if (!state.currentComic) return;

    const includePage =
      forceIncludePage !== null ? forceIncludePage : el.aiIncludePageCheckbox.checked;
    const query = customQuery !== null ? customQuery : el.aiQueryInput.value.trim();

    if (!includePage && !query) {
      showToast("Lütfen bir karakter adı yazın veya açık sayfayı gönderme seçeneğini işaretleyin.", "error");
      return;
    }

    el.aiError.classList.add("hidden");
    el.aiLoading.classList.remove("hidden");
    el.aiSubmitBtn.disabled = true;
    el.aiQuickScanBtn.disabled = true;

    try {
      const data = await apiFetch("/api/ai/identify", {
        method: "POST",
        body: JSON.stringify({
          comic_id: state.currentComic.id,
          page_index: state.currentPage,
          include_page: includePage,
          query,
        }),
      });

      el.aiModelUsed.textContent = "";
      el.aiResultContent.innerHTML = renderSimpleMarkdown(data.answer);
      el.aiResultCard.classList.remove("hidden");
    } catch (err) {
      el.aiError.textContent = err.message;
      el.aiError.classList.remove("hidden");
    } finally {
      el.aiLoading.classList.add("hidden");
      el.aiSubmitBtn.disabled = false;
      el.aiQuickScanBtn.disabled = false;
    }
  }

  // --- Klasör Seçici Modalı ---

  async function browsePath(targetPath = "") {
    el.folderList.innerHTML = '<div class="folder-empty">Klasörler yükleniyor...</div>';
    try {
      const data = await apiFetch(`/api/browse?path=${encodeURIComponent(targetPath)}`);
      state.browsePath = data.current_path || "";
      state.browseParent = data.parent_path;

      el.folderPathInput.value = state.browsePath;
      el.browseUpBtn.disabled = state.browseParent === null || state.browseParent === undefined;
      el.selectCurrentFolderBtn.disabled = !state.browsePath;

      if (!state.browsePath) {
        el.browseComicCount.textContent = "Bir sürücü seçin";
      } else if (data.comic_count > 0) {
        el.browseComicCount.textContent = `Bu klasörde ${data.comic_count} çizgi roman var`;
      } else {
        el.browseComicCount.textContent = "Alt klasörlerdeki dosyalar da otomatik taranır";
      }

      if (!data.directories || data.directories.length === 0) {
        el.folderList.innerHTML = '<div class="folder-empty">Bu konumda alt klasör bulunmuyor.</div>';
        return;
      }

      el.folderList.innerHTML = "";
      for (const dir of data.directories) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "folder-item";
        btn.innerHTML = `
          <svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </svg>
          <span>${escapeHtml(dir.name)}</span>
        `;
        btn.addEventListener("click", () => browsePath(dir.path));
        el.folderList.appendChild(btn);
      }
    } catch (err) {
      el.folderList.innerHTML = `<div class="folder-empty">${escapeHtml(err.message)}</div>`;
    }
  }

  function openFolderModal() {
    openModal(el.folderModal);
    browsePath(state.settings.library_path || "");
  }

  async function confirmSelectedFolder(pathToSave) {
    const cleaned = (pathToSave || "").trim();
    if (!cleaned) return;

    try {
      const data = await apiFetch("/api/settings", {
        method: "POST",
        body: JSON.stringify({ library_path: cleaned }),
      });
      state.settings = data.settings;
      state.tools = data.tools;
      state.activeSeriesId = null;
      state.showcaseIndex = 0;
      closeModal(el.folderModal);
      showToast("Klasör kaydedildi, kütüphane taranıyor...", "success");
      await loadLibrary(false);
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  // --- Ayarlar Modalı ---

  async function openSettingsModal() {
    try {
      const data = await apiFetch("/api/settings");
      state.settings = data.settings;
      state.tools = data.tools;
      updateStatusIndicators();
    } catch {
      // Mevcut durumla devam et
    }

    el.settingsApiKey.value = "";
    el.settingsLibraryPath.value = state.settings.library_path || "";
    el.settingsUnrarPath.value = state.settings.unrar_path || "";
    el.settingsRemoteArchiveUrl.value = state.settings.remote_archive_url || "";

    const modelValue = state.settings.gemini_model || "gemini-3.5-flash-lite";
    if (!Array.from(el.settingsModel.options).some((opt) => opt.value === modelValue)) {
      const opt = document.createElement("option");
      opt.value = modelValue;
      opt.textContent = modelValue;
      el.settingsModel.appendChild(opt);
    }
    el.settingsModel.value = modelValue;

    if (state.settings.api_key_source === "settings") {
      el.settingsApiStatus.textContent = `Ayarlardan kayıtlı (${state.settings.api_key_masked})`;
      el.settingsApiStatus.className = "field-hint ok";
      el.clearApiKeyBtn.classList.remove("hidden");
    } else if (state.settings.api_key_source === "env") {
      el.settingsApiStatus.textContent = `.env dosyasından yüklü (${state.settings.api_key_masked})`;
      el.settingsApiStatus.className = "field-hint ok";
      el.clearApiKeyBtn.classList.add("hidden");
    } else {
      el.settingsApiStatus.textContent = "Henüz bağlantı anahtarı tanımlanmadı.";
      el.settingsApiStatus.className = "field-hint warn";
      el.clearApiKeyBtn.classList.add("hidden");
    }

    if (state.tools.rar_tool_available) {
      el.settingsToolStatus.textContent = `Aktif araç: ${state.tools.rar_tool_path}`;
      el.settingsToolStatus.className = "field-hint ok";
    } else {
      el.settingsToolStatus.textContent =
        "UnRAR veya 7-Zip otomatik bulunamadı. .cbr dosyaları için yol belirtebilirsiniz.";
      el.settingsToolStatus.className = "field-hint warn";
    }

    openModal(el.settingsModal);
  }

  // --- Olay Dinleyicileri ---

  function bindEvents() {
    el.languageButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.dataset.langSelect;
        if (nextLang === state.settings.language) return;
        applyLanguage(nextLang, { persist: true, notify: true });
      });
    });

    el.openFolderModalBtn.addEventListener("click", openFolderModal);
    el.emptySelectFolderBtn.addEventListener("click", openFolderModal);
    el.openGuideBtn.addEventListener("click", () =>
      openGuideModal({ showShortcuts: true, startStep: 0 })
    );
    el.openSettingsBtn.addEventListener("click", openSettingsModal);
    el.aiOpenSettingsBtn.addEventListener("click", openSettingsModal);

    el.guideSkipBtn.addEventListener("click", () => closeGuideModal(true));
    el.guideCloseBtn.addEventListener("click", () => closeGuideModal(true));
    el.guidePrevBtn.addEventListener("click", () => {
      if (state.guideStep > 0) {
        state.guideStep -= 1;
        renderGuideStep();
      }
    });
    el.guideNextBtn.addEventListener("click", () => {
      if (state.guideStep < GUIDE_STEPS.length - 1) {
        state.guideStep += 1;
        renderGuideStep();
      } else {
        closeGuideModal(true);
      }
    });
    el.guideStepDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        state.guideStep = Number(dot.dataset.guideStep) || 0;
        renderGuideStep();
      });
    });
    el.guideModal.addEventListener("click", (ev) => {
      if (ev.target === el.guideModal) closeGuideModal(true);
    });

    el.refreshLibraryBtn.addEventListener("click", () => {
      if (!state.settings.library_path) {
        openFolderModal();
        return;
      }
      loadLibrary(true);
    });

    el.searchInput.addEventListener("input", (ev) => {
      state.searchQuery = ev.target.value;
      state.showcaseIndex = 0;
      renderLibrary();
    });

    el.formatFilterSelect.addEventListener("change", (ev) => {
      state.formatFilter = ev.target.value;
      state.activeSeriesId = null;
      state.showcaseIndex = 0;
      el.showcaseTrack.innerHTML = "";
      renderLibrary();
    });

    el.sortSelect.addEventListener("change", (ev) => {
      state.sortBy = ev.target.value;
      state.showcaseIndex = 0;
      renderLibrary();
    });

    el.layoutModeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLayout = btn.dataset.layoutMode;
        if (nextLayout === state.layoutMode) return;
        state.layoutMode = nextLayout;
        renderLibrary();
      });
    });

    el.viewModeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.viewMode = btn.dataset.viewMode;
        state.activeSeriesId = null;
        state.showcaseIndex = 0;
        el.showcaseTrack.innerHTML = "";
        renderLibrary();
      });
    });

    el.categoryFilterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextCat = btn.dataset.categoryFilter;
        if (nextCat === state.categoryFilter) return;
        state.categoryFilter = nextCat;
        state.activeSeriesId = null;
        state.showcaseIndex = 0;
        el.showcaseTrack.innerHTML = "";
        renderLibrary();
      });
    });

    el.showcaseCategoryBadge.addEventListener("click", (ev) => {
      ev.stopPropagation();
      toggleCategoryPopover();
    });

    el.categoryOptionButtons.forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        saveManualCategory(btn.dataset.setCategory);
      });
    });

    document.addEventListener("click", (ev) => {
      if (
        !el.categoryPopover.classList.contains("hidden") &&
        !el.showcaseCategoryWrap.contains(ev.target)
      ) {
        closeCategoryPopover();
      }
    });

    el.backFromSeriesBtn.addEventListener("click", closeSeriesView);

    // Arşiv / İndirme olayları
    el.archiveCategoryButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextCat = btn.dataset.archiveCategory;
        if (nextCat === state.archiveCategory) return;
        state.archiveCategory = nextCat;
        renderArchiveList();
      });
    });
    el.archiveSearchInput.addEventListener("input", (ev) => {
      state.archiveSearch = ev.target.value;
      renderArchiveList();
    });
    el.refreshArchiveBtn.addEventListener("click", () => loadArchiveCatalog(true));
    el.archiveSettingsBtn.addEventListener("click", openRemoteSourcesModal);
    el.addRemoteSourceForm.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const name = el.remoteSourceNameInput.value.trim();
      const url = el.remoteSourceUrlInput.value.trim();
      if (!url) return;
      try {
        const data = await apiFetch("/api/remote/sources", {
          method: "POST",
          body: JSON.stringify({ name, url }),
        });
        state.remoteSources = Array.isArray(data.sources) ? data.sources : [];
        el.remoteSourceNameInput.value = "";
        el.remoteSourceUrlInput.value = "";
        renderRemoteSourcesModal();
        showToast(t("toastSourceAdded", { name: (data.source && data.source.name) || name || "Kaynak" }), "success");
        state.archiveLoaded = false;
        if (state.viewMode === "archive") {
          loadArchiveCatalog(true);
        }
      } catch (err) {
        showToast(err.message || "Kaynak eklenemedi.", "error");
      }
    });
    el.archiveSelectFolderBtn.addEventListener("click", openFolderModal);
    el.archiveGroupModeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.dataset.archiveGroupMode;
        if (nextMode === state.archiveGroupMode) return;
        state.archiveGroupMode = nextMode;
        renderArchiveList();
      });
    });
    el.downloadsToggleBtn.addEventListener("click", () =>
      setDownloadManagerOpen(!state.downloadManagerOpen)
    );
    el.archiveOpenDownloadsBtn.addEventListener("click", () =>
      setDownloadManagerOpen(!state.downloadManagerOpen)
    );
    el.closeDownloadManagerBtn.addEventListener("click", () => setDownloadManagerOpen(false));
    el.clearFinishedDownloadsBtn.addEventListener("click", clearFinishedDownloads);

    // AI Okuma Sıraları olayları
    el.autoGenerateOrdersBtn.addEventListener("click", () => generateReadingOrders(""));
    el.ordersEmptyGenerateBtn.addEventListener("click", () => generateReadingOrders(""));
    el.customOrderForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const q = el.customOrderInput.value.trim();
      if (!q) {
        showToast("Lütfen istediğiniz event veya karakter için kısa bir tarif yazın.", "error");
        return;
      }
      generateReadingOrders(q);
    });
    el.backFromOrderBtn.addEventListener("click", () => {
      state.activeOrderId = null;
      renderReadingOrders();
      window.scrollTo({ top: 0 });
    });
    el.toggleOptionalBtn.addEventListener("click", () => {
      state.hideOptionalInOrder = !state.hideOptionalInOrder;
      renderReadingOrders();
    });

    el.nextIssueBtn.addEventListener("click", () => {
      const nextItem = getNextComicInQueue();
      if (!nextItem) return;
      openComicReader(nextItem.comic_id, { preserveQueue: true });
    });

    // Vitrin (Carousel) butonları ve etkileşimleri
    el.showcasePrevBtn.addEventListener("click", () => stepShowcase(-1));
    el.showcaseNextBtn.addEventListener("click", () => stepShowcase(1));
    el.showcaseActionBtn.addEventListener("click", () => {
      activateShowcaseItem(state.showcaseItems[state.showcaseIndex]);
    });
    el.showcasePrereqBtn.addEventListener("click", () => {
      const active = state.showcaseItems[state.showcaseIndex];
      if (active) openPrerequisitesModal(active, false);
    });
    el.seriesCategoryBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const activeSeries = getActiveSeries();
      if (!activeSeries) return;
      openItemCategoryMenu(
        {
          seriesKey: activeSeries.series_key || activeSeries.id,
          title: activeSeries.title,
          themeTitle: activeSeries.series_title || activeSeries.title,
          category: activeSeries.category || "",
        },
        { anchorEl: el.seriesCategoryBtn }
      );
    });
    el.itemCategoryManageBtn.addEventListener("click", () => {
      closeItemCategoryMenu();
      openCustomListsModal();
    });
    el.showcaseStage.addEventListener("contextmenu", (ev) => {
      const active = state.showcaseItems[state.showcaseIndex];
      if (!active) return;
      ev.preventDefault();
      openItemCategoryMenu(
        {
          seriesKey: active.seriesKey || "",
          title: active.title,
          themeTitle: active.themeTitle || active.title,
          category: active.category || "",
        },
        { x: ev.clientX, y: ev.clientY }
      );
    });
    document.addEventListener("mousedown", (ev) => {
      if (
        !el.itemCategoryMenu.classList.contains("hidden") &&
        !el.itemCategoryMenu.contains(ev.target) &&
        !ev.target.closest(".card-menu-btn") &&
        !ev.target.closest("#showcaseCategoryBadge") &&
        !ev.target.closest("#seriesCategoryBtn")
      ) {
        closeItemCategoryMenu();
      }
    });

    el.seriesPrereqBtn.addEventListener("click", () => {
      const activeSeries = getActiveSeries();
      if (activeSeries) {
        openPrerequisitesModal(
          {
            id: activeSeries.id,
            kind: "series",
            title: activeSeries.title,
            themeTitle: activeSeries.series_title || activeSeries.title,
          },
          false
        );
      }
    });
    el.prereqRefreshBtn.addEventListener("click", () => {
      if (state.currentPrereqTarget) {
        openPrerequisitesModal(state.currentPrereqTarget, true);
      }
    });

    // Vitrin sürükle-çek (drag / swipe)
    el.showcaseStage.addEventListener("pointerdown", (ev) => {
      if (ev.button !== 0 || ev.target.closest("button")) return;
      state.showcaseDragActive = true;
      state.showcaseDidDrag = false;
      state.showcaseDragStartX = ev.clientX;
      state.showcaseDragDeltaX = 0;
      resetActiveTilt();
      el.showcaseStage.classList.add("dragging");
    });

    window.addEventListener("pointermove", (ev) => {
      if (!state.showcaseDragActive) return;
      const dx = ev.clientX - state.showcaseDragStartX;
      state.showcaseDragDeltaX = dx;
      if (Math.abs(dx) > 8) {
        state.showcaseDidDrag = true;
      }
      // Sınırlarda hafif direnç
      const atStart = state.showcaseIndex === 0 && dx > 0;
      const atEnd = state.showcaseIndex >= state.showcaseItems.length - 1 && dx < 0;
      const effectiveDx = atStart || atEnd ? dx * 0.25 : dx;
      updateShowcaseDom(effectiveDx);
    });

    const finishShowcaseDrag = () => {
      if (!state.showcaseDragActive) return;
      const dx = state.showcaseDragDeltaX;
      state.showcaseDragActive = false;
      state.showcaseDragDeltaX = 0;
      el.showcaseStage.classList.remove("dragging");

      if (Math.abs(dx) > 55) {
        stepShowcase(dx < 0 ? 1 : -1);
      } else {
        updateShowcaseDom(0);
      }
      // Tıklama olayının hemen ardından sıfırla
      setTimeout(() => {
        state.showcaseDidDrag = false;
      }, 40);
    };

    window.addEventListener("pointerup", finishShowcaseDrag);
    window.addEventListener("pointercancel", finishShowcaseDrag);

    // Vitrin fare tekerleği (wheel) ile akıcı geçiş
    el.showcaseView.addEventListener(
      "wheel",
      (ev) => {
        if (state.readerOpen || state.layoutMode !== "showcase" || isAnyModalOpen()) return;
        if (state.showcaseItems.length <= 1) return;
        const delta = Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY;
        if (Math.abs(delta) < 12) return;
        ev.preventDefault();

        const now = Date.now();
        if (now - state.lastWheelNavAt < 220) return;
        state.lastWheelNavAt = now;
        stepShowcase(delta > 0 ? 1 : -1);
      },
      { passive: false }
    );

    // Okuyucu kontrolleri
    el.backToLibraryBtn.addEventListener("click", closeReader);
    el.prevPageBtn.addEventListener("click", () => goToPage(state.currentPage - 1));
    el.prevPageFloating.addEventListener("click", () => goToPage(state.currentPage - 1));
    el.nextPageBtn.addEventListener("click", () => goToPage(state.currentPage + 1));
    el.nextPageFloating.addEventListener("click", () => goToPage(state.currentPage + 1));

    el.pageSlider.addEventListener("input", (ev) => {
      const val = Number(ev.target.value) - 1;
      goToPage(val);
    });

    el.readerModeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setReaderMode(btn.dataset.readerMode);
      });
    });

    el.fitButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.fitMode = btn.dataset.fit;
        saveStoredPref("cizgi_reader_fit", state.fitMode);
        state.zoom = 1;
        applyFitAndZoom();
      });
    });

    // Dikey Akış modunda aktif sayfa takibi & seçim balonunu kaydırınca gizle
    el.readerStage.addEventListener(
      "scroll",
      () => {
        if (!el.selectionTranslateBtn.classList.contains("hidden")) {
          hideSelectionTranslateBtn();
        }
        if (!state.readerOpen || state.readerMode !== "vertical") return;
        if (verticalScrollRaf !== null) return;
        verticalScrollRaf = requestAnimationFrame(() => {
          verticalScrollRaf = null;
          detectActiveVerticalPage();
        });
      },
      { passive: true }
    );

    el.openCustomListsBtn.addEventListener("click", openCustomListsModal);
    el.createCustomListForm.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const name = el.customListNameInput.value.trim();
      if (!name) return;
      try {
        const data = await apiFetch("/api/lists", {
          method: "POST",
          body: JSON.stringify({ name }),
        });
        state.customLists = Array.isArray(data.lists) ? data.lists : [];
        state.selectedCustomListId = data.list ? data.list.id : state.selectedCustomListId;
        el.customListNameInput.value = "";
        renderCustomCategoryPills();
        renderCustomListsModal();
        showToast(`"${name}" listesi oluşturuldu.`, "success");
      } catch (err) {
        showToast(err.message || "Liste oluşturulamadı.", "error");
      }
    });
    el.customListItemSearch.addEventListener("input", (ev) => {
      state.customListSearchQuery = ev.target.value;
      renderCustomListsModal();
    });

    el.zoomInBtn.addEventListener("click", () => adjustZoom(0.2));
    el.zoomOutBtn.addEventListener("click", () => adjustZoom(-0.2));
    el.zoomResetBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      toggleZoomPopover();
    });
    el.zoomPresetButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setZoomPercent(Number(btn.dataset.zoomPreset));
      });
    });
    el.zoomRangeSlider.addEventListener("input", (ev) => {
      setZoomPercent(Number(ev.target.value));
    });
    el.zoomCustomForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      setZoomPercent(Number(el.zoomCustomInput.value));
      closeZoomPopover();
    });

    el.autoScrollBtn.addEventListener("click", () => {
      if (state.autoScrollActive) {
        stopAutoScroll();
      } else {
        startAutoScroll();
      }
    });
    el.autoScrollPresetButtons.forEach((btn) => {
      btn.addEventListener("click", () => setAutoScrollSpeed(Number(btn.dataset.scrollSpeed)));
    });
    el.autoScrollSlowerBtn.addEventListener("click", () =>
      setAutoScrollSpeed(state.autoScrollSpeed - 15)
    );
    el.autoScrollFasterBtn.addEventListener("click", () =>
      setAutoScrollSpeed(state.autoScrollSpeed + 15)
    );
    el.autoScrollPauseBtn.addEventListener("click", () => {
      if (!state.autoScrollActive) return;
      state.autoScrollPaused = !state.autoScrollPaused;
      syncAutoScrollUi();
      if (!state.autoScrollPaused && autoScrollRaf === null) {
        autoScrollLastTs = 0;
        autoScrollRaf = requestAnimationFrame(autoScrollTick);
      }
    });
    el.autoScrollCloseBtn.addEventListener("click", stopAutoScroll);

    el.magnifierBtn.addEventListener("click", () => {
      setMagnifierActive(!state.magnifierActive);
    });
    el.readerStage.addEventListener("mousemove", (ev) => {
      if (state.magnifierActive) {
        updateMagnifierAt(ev.clientX, ev.clientY, ev.target);
      }
    });
    el.readerStage.addEventListener("mouseleave", () => {
      if (state.magnifierActive) hideMagnifierLens();
    });

    el.bookmarkBtn.addEventListener("click", toggleCurrentBookmark);
    el.bookmarkListBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      closeZoomPopover();
      el.bookmarksPopover.classList.toggle("hidden");
      syncReaderBarsVisibility();
    });

    // Okuyucu üst/alt bar kenar yaklaşma ve sabitleme olayları
    const readerTopbarEl = el.readerView.querySelector(".reader-topbar");
    const readerBottombarEl = el.readerView.querySelector(".reader-bottombar");
    if (readerTopbarEl) {
      readerTopbarEl.addEventListener("mouseenter", () => {
        state.readerHoverTop = true;
        showReaderTopBar();
      });
      readerTopbarEl.addEventListener("mouseleave", () => {
        state.readerHoverTop = false;
        scheduleHideReaderTopBar();
      });
    }
    if (readerBottombarEl) {
      readerBottombarEl.addEventListener("mouseenter", () => {
        state.readerHoverBottom = true;
        showReaderBottomBar();
      });
      readerBottombarEl.addEventListener("mouseleave", () => {
        state.readerHoverBottom = false;
        scheduleHideReaderBottomBar();
      });
    }

    el.readerView.addEventListener("mousemove", (ev) => {
      if (!state.readerOpen) return;
      const nearTop = ev.clientY <= READER_EDGE_THRESHOLD;
      const nearBottom = ev.clientY >= window.innerHeight - READER_EDGE_THRESHOLD;

      if (nearTop || isTopBarLockedVisible()) {
        showReaderTopBar();
      } else if (el.readerView.classList.contains("show-topbar")) {
        scheduleHideReaderTopBar();
      }

      if (nearBottom || isBottomBarLockedVisible()) {
        showReaderBottomBar();
      } else if (el.readerView.classList.contains("show-bottombar")) {
        scheduleHideReaderBottomBar();
      }
    });

    el.readerStage.addEventListener("click", (ev) => {
      if (!state.readerOpen || state.didPanMove || state.cropModeActive || state.magnifierActive) {
        return;
      }
      if (
        ev.target.closest(
          "button, input, a, .visual-translate-bar, .auto-scroll-bar, .nav-floating, .zoom-popover, .bookmarks-popover"
        )
      ) {
        return;
      }
      const sel = window.getSelection ? window.getSelection() : null;
      if (sel && String(sel.toString() || "").trim()) return;

      // Tek sayfa modunda sol/sağ %30 sayfa çevirme bölgelerini koru; orta bölge veya boş alan barları açar/kapatır
      if (ev.target === el.pageImage) {
        const rect = el.pageImage.getBoundingClientRect();
        const relX = (ev.clientX - rect.left) / rect.width;
        if (relX < 0.3 || relX > 0.7) return;
      }
      toggleReaderBarsPinned();
    });

    document.addEventListener("mousedown", (ev) => {
      if (
        !el.zoomPopover.classList.contains("hidden") &&
        !el.zoomPopover.contains(ev.target) &&
        !ev.target.closest("#zoomResetBtn")
      ) {
        closeZoomPopover();
      }
      if (
        !el.bookmarksPopover.classList.contains("hidden") &&
        !el.bookmarksPopover.contains(ev.target) &&
        !ev.target.closest("#bookmarkListBtn")
      ) {
        closeBookmarksPopover();
      }
    });

    el.fullscreenBtn.addEventListener("click", () => {
      toggleFullscreen();
    });

    // EPUB Kitap Okuma Modu olayları
    el.epubBackBtn.addEventListener("click", closeEpubReader);
    el.epubThemeButtons.forEach((btn) => {
      btn.addEventListener("click", () => setEpubTheme(btn.dataset.epubThemeBtn));
    });
    el.epubFontDecBtn.addEventListener("click", () => adjustEpubFontSize(-2));
    el.epubFontIncBtn.addEventListener("click", () => adjustEpubFontSize(2));
    el.epubFontResetBtn.addEventListener("click", resetEpubFontSize);
    el.epubTocToggleBtn.addEventListener("click", () => setEpubTocOpen(!state.epubTocOpen));
    el.epubTocCloseBtn.addEventListener("click", () => setEpubTocOpen(false));
    el.epubFullscreenBtn.addEventListener("click", () => toggleFullscreen());
    el.epubPrevChapterBtn.addEventListener("click", () => {
      if (state.epubChapterIndex > 0) loadEpubChapter(state.epubChapterIndex - 1, 0);
    });
    el.epubNextChapterBtn.addEventListener("click", () => {
      if (state.epubBook && state.epubChapterIndex < state.epubBook.chapter_count - 1) {
        loadEpubChapter(state.epubChapterIndex + 1, 0);
      }
    });
    el.epubChapterSlider.addEventListener("input", (ev) => {
      const idx = Number(ev.target.value) - 1;
      loadEpubChapter(idx, 0);
    });
    el.epubScrollStage.addEventListener(
      "scroll",
      () => {
        if (!state.epubOpen || !state.epubBook) return;
        scheduleSaveEpubProgress(
          state.epubBook.id,
          state.epubChapterIndex,
          state.epubBook.chapter_count || 1,
          getEpubScrollRatio()
        );
      },
      { passive: true }
    );

    // Okuyucu sürükle-kaydır (yalnızca Sayfa Sayfa modunda, kırpma ve PDF metin seçimi dışındayken)
    el.readerStage.addEventListener("mousedown", (ev) => {
      if (state.cropModeActive) return;
      if (ev.target.closest(".pdf-text-layer")) return;
      if (state.readerMode === "vertical") return;
      if (ev.button !== 0 || ev.target.closest("button")) return;
      state.isPanning = true;
      state.didPanMove = false;
      state.panStartX = ev.clientX;
      state.panStartY = ev.clientY;
      state.panScrollLeft = el.readerStage.scrollLeft;
      state.panScrollTop = el.readerStage.scrollTop;
      if (el.readerStage.classList.contains("can-pan")) {
        el.readerStage.classList.add("panning");
      }
    });

    window.addEventListener("mousemove", (ev) => {
      if (!state.isPanning) return;
      const dx = ev.clientX - state.panStartX;
      const dy = ev.clientY - state.panStartY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        state.didPanMove = true;
        el.readerStage.scrollLeft = state.panScrollLeft - dx;
        el.readerStage.scrollTop = state.panScrollTop - dy;
      }
    });

    window.addEventListener("mouseup", () => {
      state.isPanning = false;
      el.readerStage.classList.remove("panning");
    });

    el.pageImage.addEventListener("click", (ev) => {
      if (state.didPanMove || state.cropModeActive || state.magnifierActive) return;
      const rect = el.pageImage.getBoundingClientRect();
      const relX = (ev.clientX - rect.left) / rect.width;
      if (relX < 0.3) {
        goToPage(state.currentPage - 1);
      } else if (relX > 0.7) {
        goToPage(state.currentPage + 1);
      }
    });

    el.readerStage.addEventListener(
      "wheel",
      (ev) => {
        if (!state.readerOpen || !ev.ctrlKey) return;
        ev.preventDefault();
        adjustZoom(ev.deltaY < 0 ? 0.15 : -0.15);
      },
      { passive: false }
    );

    window.addEventListener("resize", () => {
      if (state.readerOpen) applyFitAndZoom();
    });

    document.addEventListener("fullscreenchange", () => {
      syncFullscreenBodyClass();
      if (state.readerOpen) applyFitAndZoom();
    });

    // AI Paneli & Bağlamsal Çeviri
    el.toggleTranslateBtn.addEventListener("click", () => {
      if (state.visualTranslateOpen) {
        closeVisualTranslateMode();
      } else {
        openVisualTranslateBar();
      }
    });
    el.closeVisualTranslateBarBtn.addEventListener("click", closeVisualTranslateMode);
    el.startCropTranslateBtn.addEventListener("click", activateCropSelectionMode);
    el.translateFullPageBtn.addEventListener("click", () => {
      state.cropModeActive = false;
      el.readerStage.classList.remove("crop-mode");
      runImageTranslation(state.currentPage, null, null);
    });

    // Görsel üzerinde dikdörtgen alan seçimi (hem Sayfa Sayfa hem Dikey Akış)
    el.readerStage.addEventListener("dragstart", (ev) => {
      if (state.cropModeActive) ev.preventDefault();
    });

    el.readerStage.addEventListener("pointerdown", (ev) => {
      if (!state.cropModeActive || ev.button !== 0 || ev.target.closest(".visual-translate-bar")) {
        return;
      }
      const imgEl = ev.target.closest(".page-image, .vertical-page-img");
      if (!imgEl) return;
      ev.preventDefault();

      let targetPageIdx = state.currentPage;
      const slot = imgEl.closest(".vertical-page-slot");
      if (slot && slot.dataset.pageIndex !== undefined) {
        targetPageIdx = Number(slot.dataset.pageIndex);
      }

      state.cropDragging = true;
      state.cropTargetImg = imgEl;
      state.cropTargetPageIndex = targetPageIdx;
      state.cropStartX = ev.clientX;
      state.cropStartY = ev.clientY;
      state.cropRectScreen = { left: ev.clientX, top: ev.clientY, width: 0, height: 0 };

      el.cropSelectionBox.style.left = `${ev.clientX}px`;
      el.cropSelectionBox.style.top = `${ev.clientY}px`;
      el.cropSelectionBox.style.width = "0px";
      el.cropSelectionBox.style.height = "0px";
      el.cropSelectionBox.classList.remove("hidden");
    });

    window.addEventListener("pointermove", (ev) => {
      if (!state.cropDragging || !state.cropTargetImg) return;
      const imgRect = state.cropTargetImg.getBoundingClientRect();
      const curX = Math.max(imgRect.left, Math.min(imgRect.right, ev.clientX));
      const curY = Math.max(imgRect.top, Math.min(imgRect.bottom, ev.clientY));
      const startX = Math.max(imgRect.left, Math.min(imgRect.right, state.cropStartX));
      const startY = Math.max(imgRect.top, Math.min(imgRect.bottom, state.cropStartY));

      const left = Math.min(startX, curX);
      const top = Math.min(startY, curY);
      const width = Math.abs(curX - startX);
      const height = Math.abs(curY - startY);

      state.cropRectScreen = { left, top, width, height };
      el.cropSelectionBox.style.left = `${Math.round(left)}px`;
      el.cropSelectionBox.style.top = `${Math.round(top)}px`;
      el.cropSelectionBox.style.width = `${Math.round(width)}px`;
      el.cropSelectionBox.style.height = `${Math.round(height)}px`;
    });

    window.addEventListener("pointerup", () => {
      if (!state.cropDragging || !state.cropTargetImg) return;
      const imgEl = state.cropTargetImg;
      const pageIdx = state.cropTargetPageIndex;
      const box = state.cropRectScreen;

      state.cropDragging = false;
      state.cropTargetImg = null;
      el.cropSelectionBox.classList.add("hidden");

      if (!box || box.width < 16 || box.height < 16) {
        return;
      }

      const imgRect = imgEl.getBoundingClientRect();
      if (!imgRect.width || !imgRect.height) return;

      const cropObj = {
        x: Math.max(0, Math.min(1, (box.left - imgRect.left) / imgRect.width)),
        y: Math.max(0, Math.min(1, (box.top - imgRect.top) / imgRect.height)),
        w: Math.max(0.02, Math.min(1, box.width / imgRect.width)),
        h: Math.max(0.02, Math.min(1, box.height / imgRect.height)),
      };

      state.cropModeActive = false;
      el.readerStage.classList.remove("crop-mode");
      el.visualTranslateHint.textContent = "Çevirmek istediğiniz yöntemi seçin:";

      runImageTranslation(pageIdx, cropObj, {
        left: box.left,
        top: box.top,
        bottom: box.top + box.height,
        width: box.width,
        height: box.height,
      });
    });

    // EPUB ve PDF metin seçimi -> AI Çevir balonu
    el.epubArticle.addEventListener("mouseup", () => {
      setTimeout(updateTextSelectionTranslate, 10);
    });
    el.epubArticle.addEventListener("keyup", () => {
      setTimeout(updateTextSelectionTranslate, 10);
    });
    el.readerStage.addEventListener("mouseup", (ev) => {
      if (state.cropModeActive) return;
      if (ev.target && ev.target.closest && ev.target.closest(".pdf-text-layer")) {
        setTimeout(updateTextSelectionTranslate, 10);
      }
    });
    el.readerStage.addEventListener("keyup", () => {
      if (state.readerOpen && isCurrentComicPdf() && !state.cropModeActive) {
        setTimeout(updateTextSelectionTranslate, 10);
      }
    });
    el.epubScrollStage.addEventListener(
      "scroll",
      () => {
        if (!el.selectionTranslateBtn.classList.contains("hidden")) {
          hideSelectionTranslateBtn();
        }
      },
      { passive: true }
    );

    el.selectionTranslateBtn.addEventListener("mousedown", (ev) => {
      // Metin seçiminin tıklama anında temizlenmesini engelle
      ev.preventDefault();
    });
    el.selectionTranslateBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (!state.pendingSelection) return;
      const { text, sentence, rect } = state.pendingSelection;
      runTextTranslation(text, sentence, rect);
    });

    el.closeTranslatePopoverBtn.addEventListener("click", closeTranslatePopover);

    document.addEventListener("mousedown", (ev) => {
      if (
        !el.translatePopover.classList.contains("hidden") &&
        !el.translatePopover.contains(ev.target) &&
        !ev.target.closest("#selectionTranslateBtn") &&
        !ev.target.closest("#visualTranslateBar")
      ) {
        closeTranslatePopover();
      }
      if (
        !el.selectionTranslateBtn.classList.contains("hidden") &&
        !el.selectionTranslateBtn.contains(ev.target) &&
        !el.epubArticle.contains(ev.target) &&
        !ev.target.closest(".pdf-text-layer")
      ) {
        hideSelectionTranslateBtn();
      }
    });

    el.toggleAiBtn.addEventListener("click", () => setAiDrawerOpen(!state.aiDrawerOpen));
    el.closeAiDrawerBtn.addEventListener("click", () => setAiDrawerOpen(false));
    el.aiQuickScanBtn.addEventListener("click", () => {
      el.aiIncludePageCheckbox.checked = true;
      runAiIdentify({ forceIncludePage: true, customQuery: "" });
    });
    el.aiForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      runAiIdentify();
    });

    // Klasör modalı
    el.folderPathForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      browsePath(el.folderPathInput.value);
    });

    el.browseUpBtn.addEventListener("click", () => {
      if (state.browseParent !== null && state.browseParent !== undefined) {
        browsePath(state.browseParent);
      }
    });

    el.selectCurrentFolderBtn.addEventListener("click", () => {
      confirmSelectedFolder(state.browsePath || el.folderPathInput.value);
    });

    // Ayarlar modalı
    el.clearApiKeyBtn.addEventListener("click", async () => {
      try {
        const data = await apiFetch("/api/settings", {
          method: "POST",
          body: JSON.stringify({ clear_api_key: true }),
        });
        state.settings = data.settings;
        updateStatusIndicators();
        showToast("Kayıtlı anahtar temizlendi.", "success");
        openSettingsModal();
      } catch (err) {
        showToast(err.message, "error");
      }
    });

    el.settingsForm.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const prevFolder = state.settings.library_path;
      const prevRemoteUrl = state.settings.remote_archive_url || "";
      const payload = {
        library_path: el.settingsLibraryPath.value.trim(),
        gemini_model: el.settingsModel.value,
        unrar_path: el.settingsUnrarPath.value.trim(),
        remote_archive_url: el.settingsRemoteArchiveUrl.value.trim(),
      };
      const newKey = el.settingsApiKey.value.trim();
      if (newKey) {
        payload.gemini_api_key = newKey;
      }

      try {
        const data = await apiFetch("/api/settings", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        state.settings = data.settings;
        state.tools = data.tools;
        updateStatusIndicators();
        closeModal(el.settingsModal);
        showToast("Ayarlar başarıyla kaydedildi.", "success");

        const remoteChanged = payload.remote_archive_url !== prevRemoteUrl;
        if (remoteChanged) {
          state.archiveLoaded = false;
        }

        if (payload.library_path !== prevFolder || payload.unrar_path) {
          state.archiveLoaded = false;
          await loadLibrary(true);
        } else if (state.viewMode === "archive" && remoteChanged) {
          await loadArchiveCatalog(true);
        } else {
          if (state.layoutMode === "showcase") {
            syncShowcaseAmbient();
          }
          if (state.settings.has_api_key) {
            triggerBackgroundClassification();
          }
        }
      } catch (err) {
        showToast(err.message, "error");
      }
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.closeModal);
        if (target) closeModal(target);
      });
    });

    [el.folderModal, el.settingsModal, el.prereqModal, el.customListsModal, el.remoteSourcesModal].forEach((modal) => {
      modal.addEventListener("click", (ev) => {
        if (ev.target === modal) closeModal(modal);
      });
    });

    // Klavye kısayolları
    window.addEventListener("keydown", (ev) => {
      const tag = (ev.target && ev.target.tagName) || "";
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (ev.key === "F11") {
        ev.preventDefault();
        toggleFullscreen();
        return;
      }

      if (ev.key === "Escape") {
        if (!el.zoomPopover.classList.contains("hidden")) {
          closeZoomPopover();
          return;
        }
        if (!el.bookmarksPopover.classList.contains("hidden")) {
          closeBookmarksPopover();
          return;
        }
        if (state.magnifierActive) {
          setMagnifierActive(false);
          return;
        }
        if (state.autoScrollActive) {
          stopAutoScroll();
          return;
        }
        if (!el.translatePopover.classList.contains("hidden")) {
          closeTranslatePopover();
          return;
        }
        if (state.cropModeActive || state.visualTranslateOpen) {
          closeVisualTranslateMode();
          return;
        }
        if (!el.selectionTranslateBtn.classList.contains("hidden")) {
          hideSelectionTranslateBtn();
          return;
        }
        if (!el.itemCategoryMenu.classList.contains("hidden")) {
          closeItemCategoryMenu();
          return;
        }
        if (!el.categoryPopover.classList.contains("hidden")) {
          closeCategoryPopover();
          return;
        }
        if (!el.remoteSourcesModal.classList.contains("hidden")) {
          closeModal(el.remoteSourcesModal);
          return;
        }
        if (!el.customListsModal.classList.contains("hidden")) {
          closeModal(el.customListsModal);
          return;
        }
        if (!el.guideModal.classList.contains("hidden")) {
          closeGuideModal(true);
          return;
        }
        if (state.downloadManagerOpen) {
          setDownloadManagerOpen(false);
          return;
        }
        if (!el.prereqModal.classList.contains("hidden")) {
          closeModal(el.prereqModal);
          return;
        }
        if (!el.settingsModal.classList.contains("hidden")) {
          closeModal(el.settingsModal);
          return;
        }
        if (!el.folderModal.classList.contains("hidden")) {
          closeModal(el.folderModal);
          return;
        }
        if (state.aiDrawerOpen) {
          setAiDrawerOpen(false);
          return;
        }
        if (state.epubOpen) {
          if (state.epubTocOpen) {
            setEpubTocOpen(false);
          } else {
            closeEpubReader();
          }
          return;
        }
        if (state.readerOpen) {
          closeReader();
          return;
        }
        if (isFullscreenActive()) {
          exitFullscreenSafe();
          return;
        }
        if (state.activeSeriesId) {
          closeSeriesView();
          return;
        }
        if (state.viewMode === "orders" && state.activeOrderId) {
          state.activeOrderId = null;
          renderReadingOrders();
          return;
        }
        // Pywebview durumu senkron dışı kaldıysa güvenli tam ekran çıkışı
        exitFullscreenSafe();
        return;
      }

      if (!isTyping && !el.guideModal.classList.contains("hidden")) {
        if (ev.key === "ArrowRight") {
          ev.preventDefault();
          if (state.guideStep < GUIDE_STEPS.length - 1) {
            state.guideStep += 1;
            renderGuideStep();
          }
        } else if (ev.key === "ArrowLeft") {
          ev.preventDefault();
          if (state.guideStep > 0) {
            state.guideStep -= 1;
            renderGuideStep();
          }
        }
        return;
      }

      if (isTyping || isAnyModalOpen()) return;

      // EPUB Kitap Okuma Modu klavye kısayolları
      if (state.epubOpen) {
        switch (ev.key) {
          case "ArrowRight":
            ev.preventDefault();
            if (state.epubBook && state.epubChapterIndex < state.epubBook.chapter_count - 1) {
              loadEpubChapter(state.epubChapterIndex + 1, 0);
            }
            break;
          case "ArrowLeft":
            ev.preventDefault();
            if (state.epubChapterIndex > 0) {
              loadEpubChapter(state.epubChapterIndex - 1, 0);
            }
            break;
          case "+":
          case "=":
            ev.preventDefault();
            adjustEpubFontSize(2);
            break;
          case "-":
          case "_":
            ev.preventDefault();
            adjustEpubFontSize(-2);
            break;
          case "0":
            ev.preventDefault();
            resetEpubFontSize();
            break;
          case "f":
          case "F":
            ev.preventDefault();
            toggleFullscreen();
            break;
          case "t":
          case "T":
            ev.preventDefault();
            setEpubTocOpen(!state.epubTocOpen);
            break;
          case "b":
          case "B":
            ev.preventDefault();
            toggleCurrentBookmark();
            break;
          default:
            break;
        }
        return;
      }

      // Vitrin / kütüphane klavye kısayolları (okuyucu kapalıyken)
      if (!state.readerOpen) {
        if (ev.key === "f" || ev.key === "F") {
          ev.preventDefault();
          exitFullscreenSafe();
          return;
        }
        if (state.layoutMode === "showcase" && state.showcaseItems.length > 0) {
          if (ev.key === "ArrowRight") {
            ev.preventDefault();
            stepShowcase(1);
          } else if (ev.key === "ArrowLeft") {
            ev.preventDefault();
            stepShowcase(-1);
          } else if (ev.key === "Home") {
            ev.preventDefault();
            goToShowcase(0);
          } else if (ev.key === "End") {
            ev.preventDefault();
            goToShowcase(state.showcaseItems.length - 1);
          } else if (ev.key === "Enter" && tag !== "BUTTON") {
            ev.preventDefault();
            activateShowcaseItem(state.showcaseItems[state.showcaseIndex]);
          }
        }
        return;
      }

      // Okuyucu klavye kısayolları
      switch (ev.key) {
        case "ArrowRight":
        case "PageDown":
          ev.preventDefault();
          goToPage(state.currentPage + 1);
          break;
        case " ":
          ev.preventDefault();
          if (state.readerMode === "vertical") {
            el.readerStage.scrollBy({
              top: Math.round(el.readerStage.clientHeight * 0.82),
              behavior: "smooth",
            });
          } else {
            goToPage(state.currentPage + 1);
          }
          break;
        case "ArrowLeft":
        case "PageUp":
          ev.preventDefault();
          goToPage(state.currentPage - 1);
          break;
        case "Home":
          ev.preventDefault();
          goToPage(0);
          break;
        case "End":
          ev.preventDefault();
          goToPage(state.totalPages - 1);
          break;
        case "+":
        case "=":
          ev.preventDefault();
          adjustZoom(0.2);
          break;
        case "-":
        case "_":
          ev.preventDefault();
          adjustZoom(-0.2);
          break;
        case "0":
          ev.preventDefault();
          resetZoom();
          break;
        case "f":
        case "F":
          ev.preventDefault();
          el.fullscreenBtn.click();
          break;
        case "a":
        case "A":
          ev.preventDefault();
          setAiDrawerOpen(!state.aiDrawerOpen);
          break;
        case "b":
        case "B":
          ev.preventDefault();
          toggleCurrentBookmark();
          break;
        case "h":
        case "H":
          ev.preventDefault();
          toggleReaderBarsPinned();
          break;
        default:
          break;
      }
    });
  }

  // --- Başlat ---

  async function init() {
    bindEvents();
    let statusLoaded = false;
    try {
      await loadStatus();
      statusLoaded = true;
      await loadCustomLists();
      await loadLibrary(false);
      await fetchDownloadQueueOnce();
    } catch (err) {
      showToast(`Başlatma hatası: ${err.message}`, "error");
    }
    if (statusLoaded && !hasSeenTutorial()) {
      openGuideModal({ showShortcuts: false, startStep: 0 });
    }
  }

  init();
})();
