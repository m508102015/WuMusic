const dom = {
    container: document.getElementById("mainContainer"),
    backgroundStage: document.getElementById("backgroundStage"),
    backgroundBaseLayer: document.getElementById("backgroundBaseLayer"),
    backgroundTransitionLayer: document.getElementById("backgroundTransitionLayer"),
    playlist: document.getElementById("playlist"),
    playlistItems: document.getElementById("playlistItems"),
    favorites: document.getElementById("favorites"),
    favoriteItems: document.getElementById("favoriteItems"),
    lyrics: document.getElementById("lyrics"),
    lyricsScroll: document.getElementById("lyricsScroll"),
    lyricsContent: document.getElementById("lyricsContent"),
    lyricsFontDecBtn: document.getElementById("lyricsFontDecBtn"),
    lyricsFontIncBtn: document.getElementById("lyricsFontIncBtn"),
    mobileInlineLyrics: document.getElementById("mobileInlineLyrics"),
    mobileInlineLyricsScroll: document.getElementById("mobileInlineLyricsScroll"),
    mobileInlineLyricsContent: document.getElementById("mobileInlineLyricsContent"),
    audioPlayer: document.getElementById("audioPlayer"),
    themeToggleButton: document.getElementById("themeToggleButton"),
    loadOnlineBtn: document.getElementById("loadOnlineBtn"),
    showPlaylistBtn: document.getElementById("showPlaylistBtn"),
    showLyricsBtn: document.getElementById("showLyricsBtn"),
    searchInput: document.getElementById("searchInput"),
    searchBtn: document.getElementById("searchBtn"),
    sourceSelectButton: document.getElementById("sourceSelectButton"),
    sourceSelectLabel: document.getElementById("sourceSelectLabel"),
    sourceMenu: document.getElementById("sourceMenu"),
    searchResults: document.getElementById("searchResults"),
    searchResultsList: document.getElementById("searchResultsList"),
    personalizedRecsSection: document.getElementById("personalizedRecsSection"),
    personalizedRecsSubtitle: document.getElementById("personalizedRecsSubtitle"),
    tasteChipsRow: document.getElementById("tasteChipsRow"),
    recommendedSongsList: document.getElementById("recommendedSongsList"),
    refreshRecsBtn: document.getElementById("refreshRecsBtn"),
    addAllRecsBtn: document.getElementById("addAllRecsBtn"),
    toggleRecsCollapseBtn: document.getElementById("toggleRecsCollapseBtn"),
    notification: document.getElementById("notification"),
    albumCover: document.getElementById("albumCover"),
    ytFallbackOverlay: document.getElementById("ytFallbackOverlay"),
    ytFallbackMount: document.getElementById("ytFallbackMount"),
    currentSongTitle: document.getElementById("currentSongTitle"),
    currentSongArtist: document.getElementById("currentSongArtist"),
    debugInfo: document.getElementById("debugInfo"),
    importSelectedBtn: document.getElementById("importSelectedBtn"),
    importSelectedCount: document.getElementById("importSelectedCount"),
    importSelectedMenu: document.getElementById("importSelectedMenu"),
    importToPlaylist: document.getElementById("importToPlaylist"),
    importToFavorites: document.getElementById("importToFavorites"),
    importPlaylistBtn: document.getElementById("importPlaylistBtn"),
    exportPlaylistBtn: document.getElementById("exportPlaylistBtn"),
    importPlaylistInput: document.getElementById("importPlaylistInput"),
    clearPlaylistBtn: document.getElementById("clearPlaylistBtn"),
    mobileImportPlaylistBtn: document.getElementById("mobileImportPlaylistBtn"),
    mobileExportPlaylistBtn: document.getElementById("mobileExportPlaylistBtn"),
    playModeBtn: document.getElementById("playModeBtn"),
    playPauseBtn: document.getElementById("playPauseBtn"),
    progressBar: document.getElementById("progressBar"),
    currentTimeDisplay: document.getElementById("currentTimeDisplay"),
    durationDisplay: document.getElementById("durationDisplay"),
    volumeSlider: document.getElementById("volumeSlider"),
    volumeIcon: document.getElementById("volumeIcon"),
    qualityToggle: document.getElementById("qualityToggle"),
    playerQualityMenu: document.getElementById("playerQualityMenu"),
    qualityLabel: document.getElementById("qualityLabel"),
    mobileToolbarTitle: document.getElementById("mobileToolbarTitle"),
    mobileSearchToggle: document.getElementById("mobileSearchToggle"),
    mobileSearchClose: document.getElementById("mobileSearchClose"),
    mobilePanelClose: document.getElementById("mobilePanelClose"),
    mobileClearPlaylistBtn: document.getElementById("mobileClearPlaylistBtn"),
    mobilePlaylistActions: document.getElementById("mobilePlaylistActions"),
    mobileFavoritesActions: document.getElementById("mobileFavoritesActions"),
    mobileAddAllFavoritesBtn: document.getElementById("mobileAddAllFavoritesBtn"),
    mobileImportFavoritesBtn: document.getElementById("mobileImportFavoritesBtn"),
    mobileExportFavoritesBtn: document.getElementById("mobileExportFavoritesBtn"),
    mobileClearFavoritesBtn: document.getElementById("mobileClearFavoritesBtn"),
    mobileOverlayScrim: document.getElementById("mobileOverlayScrim"),
    mobileExploreButton: document.getElementById("mobileExploreButton"),
    mobileQualityToggle: document.getElementById("mobileQualityToggle"),
    mobileQualityLabel: document.getElementById("mobileQualityLabel"),
    mobilePanel: document.getElementById("mobilePanel"),
    mobileQueueToggle: document.getElementById("mobileQueueToggle"),
    shuffleToggleBtn: document.getElementById("shuffleToggleBtn"),
    searchArea: document.getElementById("searchArea"),
    libraryTabs: Array.from(document.querySelectorAll(".playlist-tab[data-target]")),
    addAllFavoritesBtn: document.getElementById("addAllFavoritesBtn"),
    importFavoritesBtn: document.getElementById("importFavoritesBtn"),
    exportFavoritesBtn: document.getElementById("exportFavoritesBtn"),
    importFavoritesInput: document.getElementById("importFavoritesInput"),
    clearFavoritesBtn: document.getElementById("clearFavoritesBtn"),
    currentFavoriteToggle: document.getElementById("currentFavoriteToggle"),
    settingsModal: document.getElementById("settingsModal"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    saveSettingsBtn: document.getElementById("saveSettingsBtn"),
    openSettingsBtn: document.getElementById("openSettingsBtn"),
    radarGenreList: document.getElementById("radarGenreList"),
    youtubeApiKeyInput: document.getElementById("youtubeApiKeyInput"),
    youtubeInstancesInput: document.getElementById("youtubeInstancesInput"),
    mobileSettingsToggle: document.getElementById("mobileSettingsToggle"),
    headerUserBadge: document.getElementById("headerUserBadge"),
    headerAdminBtn: document.getElementById("headerAdminBtn"),
    headerLogoutBtn: document.getElementById("headerLogoutBtn"),
    accountSettingsSection: document.getElementById("accountSettingsSection"),
    settingsUserName: document.getElementById("settingsUserName"),
    settingsUserMeta: document.getElementById("settingsUserMeta"),
    settingsAdminBtn: document.getElementById("settingsAdminBtn"),
    settingsLogoutBtn: document.getElementById("settingsLogoutBtn"),
    logo: document.querySelector(".header h1"),
};

window.SolaraDom = dom;

const isMobileView = Boolean(window.__SOLARA_IS_MOBILE);

const mobileBridge = window.SolaraMobileBridge || {};
mobileBridge.handlers = mobileBridge.handlers || {};
mobileBridge.queue = Array.isArray(mobileBridge.queue) ? mobileBridge.queue : [];
window.SolaraMobileBridge = mobileBridge;

function invokeMobileHook(name, ...args) {
    if (!isMobileView) {
        return undefined;
    }
    const handler = mobileBridge.handlers[name];
    if (typeof handler === "function") {
        return handler(...args);
    }
    mobileBridge.queue.push({ name, args });
    return undefined;
}

function initializeMobileUI() {
    return invokeMobileHook("initialize");
}

function updateMobileToolbarTitle() {
    return invokeMobileHook("updateToolbarTitle");
}

function runAfterOverlayFrame(callback) {
    if (typeof callback !== "function" || !isMobileView) {
        return;
    }
    const runner = () => {
        if (!document.body) {
            return;
        }
        callback();
    };
    if (typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(runner);
    } else {
        window.setTimeout(runner, 0);
    }
}

function syncMobileOverlayVisibility() {
    if (!isMobileView || !document.body) {
        return;
    }
    const searchOpen = document.body.classList.contains("mobile-search-open");
    const panelOpen = document.body.classList.contains("mobile-panel-open");
    if (dom.searchArea) {
        dom.searchArea.setAttribute("aria-hidden", searchOpen ? "false" : "true");
    }
    if (dom.mobileOverlayScrim) {
        dom.mobileOverlayScrim.setAttribute("aria-hidden", (searchOpen || panelOpen) ? "false" : "true");
    }
}

function updateMobileClearPlaylistVisibility() {
    if (!isMobileView) {
        return;
    }
    const button = dom.mobileClearPlaylistBtn;
    if (!button) {
        return;
    }
    const playlistElement = dom.playlist;
    const body = document.body;
    const currentView = body ? body.getAttribute("data-mobile-panel-view") : null;
    const isPlaylistView = !body || !currentView || currentView === "playlist";
    const playlistSongs = (typeof state !== "undefined" && Array.isArray(state.playlistSongs)) ? state.playlistSongs : [];
    const isEmpty = playlistSongs.length === 0 || !playlistElement || playlistElement.classList.contains("empty");
    const isPlaylistVisible = Boolean(playlistElement && !playlistElement.hasAttribute("hidden"));
    const shouldShow = isPlaylistView && isPlaylistVisible && !isEmpty;
    button.hidden = !shouldShow;
    button.setAttribute("aria-hidden", shouldShow ? "false" : "true");
}

function updateMobileLibraryActionVisibility(showFavorites) {
    if (!isMobileView) {
        return;
    }
    const playlistGroup = dom.mobilePlaylistActions;
    const favoritesGroup = dom.mobileFavoritesActions;
    const showFavoritesGroup = Boolean(showFavorites);

    if (playlistGroup) {
        if (showFavoritesGroup) {
            playlistGroup.setAttribute("hidden", "");
            playlistGroup.setAttribute("aria-hidden", "true");
        } else {
            playlistGroup.removeAttribute("hidden");
            playlistGroup.setAttribute("aria-hidden", "false");
        }
    }

    if (favoritesGroup) {
        if (showFavoritesGroup) {
            favoritesGroup.removeAttribute("hidden");
            favoritesGroup.setAttribute("aria-hidden", "false");
        } else {
            favoritesGroup.setAttribute("hidden", "");
            favoritesGroup.setAttribute("aria-hidden", "true");
        }
    }
}

function forceCloseMobileSearchOverlay() {
    if (!isMobileView || !document.body) {
        return;
    }
    document.body.classList.remove("mobile-search-open");
    if (dom.searchInput) {
        dom.searchInput.blur();
    }
    syncMobileOverlayVisibility();
}

function forceCloseMobilePanelOverlay() {
    if (!isMobileView || !document.body) {
        return;
    }
    document.body.classList.remove("mobile-panel-open");
    syncMobileOverlayVisibility();
}

function openMobileSearch() {
    return invokeMobileHook("openSearch");
}

function closeMobileSearch() {
    const result = invokeMobileHook("closeSearch");
    runAfterOverlayFrame(forceCloseMobileSearchOverlay);
    return result;
}

function toggleMobileSearch() {
    return invokeMobileHook("toggleSearch");
}

function openMobilePanel(view = "playlist") {
    return invokeMobileHook("openPanel", view);
}

function closeMobilePanel() {
    const result = invokeMobileHook("closePanel");
    runAfterOverlayFrame(forceCloseMobilePanelOverlay);
    return result;
}

function toggleMobilePanel(view = "playlist") {
    return invokeMobileHook("togglePanel", view);
}

function closeAllMobileOverlays() {
    const result = invokeMobileHook("closeAllOverlays");
    runAfterOverlayFrame(() => {
        forceCloseMobileSearchOverlay();
        forceCloseMobilePanelOverlay();
    });
    return result;
}

function updateMobileInlineLyricsAria(isOpen) {
    if (!dom.mobileInlineLyrics) {
        return;
    }
    dom.mobileInlineLyrics.setAttribute("aria-hidden", isOpen ? "false" : "true");
}

function setMobileInlineLyricsOpen(isOpen) {
    if (!isMobileView || !document.body || !dom.mobileInlineLyrics) {
        return;
    }
    state.isMobileInlineLyricsOpen = Boolean(isOpen);
    document.body.classList.toggle("mobile-inline-lyrics-open", Boolean(isOpen));
    updateMobileInlineLyricsAria(Boolean(isOpen));
}

function hasInlineLyricsContent() {
    const content = dom.mobileInlineLyricsContent;
    if (!content) {
        return false;
    }
    return content.textContent.trim().length > 0;
}

function canOpenMobileInlineLyrics() {
    if (!isMobileView || !document.body) {
        return false;
    }
    const hasSong = Boolean(state.currentSong);
    return hasSong && hasInlineLyricsContent();
}

function closeMobileInlineLyrics(options = {}) {
    if (!isMobileView || !document.body) {
        return false;
    }
    if (!document.body.classList.contains("mobile-inline-lyrics-open")) {
        updateMobileInlineLyricsAria(false);
        state.isMobileInlineLyricsOpen = false;
        return false;
    }
    setMobileInlineLyricsOpen(false);
    if (options.force) {
        state.userScrolledLyrics = false;
    }
    return true;
}

function openMobileInlineLyrics() {
    if (!isMobileView || !document.body) {
        return false;
    }
    if (!canOpenMobileInlineLyrics()) {
        return false;
    }
    setMobileInlineLyricsOpen(true);
    state.userScrolledLyrics = false;
    window.requestAnimationFrame(() => {
        const container = dom.mobileInlineLyricsScroll || dom.mobileInlineLyrics;
        const activeLyric = dom.mobileInlineLyricsContent?.querySelector(".current") ||
            dom.mobileInlineLyricsContent?.querySelector("div[data-index]");
        if (container && activeLyric) {
            scrollToCurrentLyric(activeLyric, container);
        }
    });
    syncLyrics();
    return true;
}

function toggleMobileInlineLyrics() {
    if (!isMobileView || !document.body) {
        return;
    }
    if (document.body.classList.contains("mobile-inline-lyrics-open")) {
        closeMobileInlineLyrics();
    } else {
        openMobileInlineLyrics();
    }
}

const PLACEHOLDER_HTML = `<div class="placeholder"><i class="fas fa-music"></i></div>`;
const paletteCache = new Map();
const PALETTE_STORAGE_KEY = "paletteCache.v1";
let paletteAbortController = null;
const BACKGROUND_TRANSITION_DURATION = 850;
let backgroundTransitionTimer = null;
const PALETTE_APPLY_DELAY = 140;
let pendingPaletteTimer = null;
let deferredPaletteHandle = null;
let deferredPaletteType = "";
let deferredPaletteUrl = null;
const themeDefaults = {
    light: {
        gradient: "",
        primaryColor: "",
        primaryColorDark: "",
    },
    dark: {
        gradient: "",
        primaryColor: "",
        primaryColorDark: "",
    }
};
let paletteRequestId = 0;

const REMOTE_STORAGE_ENDPOINT = "/api/storage";
let remoteSyncEnabled = false;
const STORAGE_KEYS_TO_SYNC = new Set([
    "playlistSongs",
    "currentTrackIndex",
    "playMode",
    "playbackQuality",
    "playerVolume",
    "currentPlaylist",
    "currentList",
    "currentSong",
    "currentPlaybackTime",
    "favoriteSongs",
    "currentFavoriteIndex",
    "favoritePlayMode",
    "favoritePlaybackTime",
    "searchSource",
    "lastSearchState.v1",
    "radarSettings",
    "userSearchHistory",
]);

function createPersistentStorageClient() {
    let availabilityPromise = null;
    let remoteAvailable = false;

    const checkAvailability = async () => {
        if (availabilityPromise) {
            return availabilityPromise;
        }
        availabilityPromise = (async () => {
            try {
                const url = new URL(REMOTE_STORAGE_ENDPOINT, window.location.origin);
                url.searchParams.set("status", "1");
                const response = await fetch(url.toString(), { method: "GET" });
                if (!response.ok) {
                    return false;
                }
                const result = await response.json().catch(() => ({}));
                remoteAvailable = Boolean(result && result.d1Available);
                return remoteAvailable;
            } catch (error) {
                console.warn("检查远程存储可用性失败", error);
                return false;
            }
        })();
        return availabilityPromise;
    };

    const getItems = async (keys = []) => {
        const available = await checkAvailability();
        if (!available || !Array.isArray(keys) || keys.length === 0) {
            return null;
        }
        try {
            const url = new URL(REMOTE_STORAGE_ENDPOINT, window.location.origin);
            url.searchParams.set("keys", keys.join(","));
            const response = await fetch(url.toString(), { method: "GET" });
            if (!response.ok) {
                return null;
            }
            return await response.json();
        } catch (error) {
            console.warn("获取远程存储数据失败", error);
            return null;
        }
    };

    const setItems = async (items) => {
        const available = await checkAvailability();
        if (!available || !items || typeof items !== "object") {
            return false;
        }
        try {
            await fetch(REMOTE_STORAGE_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ data: items }),
            });
            return true;
        } catch (error) {
            console.warn("写入远程存储失败", error);
            return false;
        }
    };

    const removeItems = async (keys = []) => {
        const available = await checkAvailability();
        if (!available || !Array.isArray(keys) || keys.length === 0) {
            return false;
        }
        try {
            await fetch(REMOTE_STORAGE_ENDPOINT, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ keys }),
            });
            return true;
        } catch (error) {
            console.warn("删除远程存储数据失败", error);
            return false;
        }
    };

    return {
        checkAvailability,
        getItems,
        setItems,
        removeItems,
    };
}

const persistentStorage = createPersistentStorageClient();

function shouldSyncStorageKey(key) {
    return STORAGE_KEYS_TO_SYNC.has(key);
}

function persistStorageItems(items) {
    if (!items || typeof items !== "object") {
        return;
    }
    persistentStorage.setItems(items).catch((error) => {
        console.warn("同步远程存储失败", error);
    });
}

function removePersistentItems(keys = []) {
    if (!Array.isArray(keys) || keys.length === 0) {
        return;
    }
    persistentStorage.removeItems(keys).catch((error) => {
        console.warn("移除远程存储数据失败", error);
    });
}

function safeGetLocalStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        console.warn(`读取本地存储失败: ${key}`, error);
        return null;
    }
}

function safeSetLocalStorage(key, value, options = {}) {
    const { skipRemote = false } = options;
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.warn(`写入本地存储失败: ${key}`, error);
    }
    if (!skipRemote && remoteSyncEnabled && shouldSyncStorageKey(key)) {
        persistStorageItems({ [key]: value });
    }
}

function safeRemoveLocalStorage(key, options = {}) {
    const { skipRemote = false } = options;
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.warn(`移除本地存储失败: ${key}`, error);
    }
    if (!skipRemote && remoteSyncEnabled && shouldSyncStorageKey(key)) {
        removePersistentItems([key]);
    }
}

function parseJSON(value, fallback) {
    if (!value) return fallback;
    try {
        const parsed = JSON.parse(value);
        return parsed;
    } catch (error) {
        console.warn("解析本地存储 JSON 失败", error);
        return fallback;
    }
}

function cloneSearchResults(results) {
    if (!Array.isArray(results)) {
        return [];
    }
    try {
        return JSON.parse(JSON.stringify(results));
    } catch (error) {
        console.warn("复制搜索结果失败，回退到浅拷贝", error);
        return results.map((item) => {
            if (item && typeof item === "object") {
                return { ...item };
            }
            return item;
        });
    }
}

function sanitizeStoredSearchState(data, defaultSource = SOURCE_OPTIONS[0].value) {
    if (!data || typeof data !== "object") {
        return null;
    }

    const keyword = typeof data.keyword === "string" ? data.keyword : "";
    const sourceValue = typeof data.source === "string" ? data.source : defaultSource;
    const source = normalizeSource(sourceValue);
    const page = Number.isInteger(data.page) && data.page > 0 ? data.page : 1;
    const hasMore = typeof data.hasMore === "boolean" ? data.hasMore : true;
    const results = cloneSearchResults(data.results);

    return { keyword, source, page, hasMore, results };
}

function loadStoredPalettes() {
    const stored = safeGetLocalStorage(PALETTE_STORAGE_KEY);
    if (!stored) {
        return;
    }

    try {
        const entries = JSON.parse(stored);
        if (Array.isArray(entries)) {
            for (const entry of entries) {
                if (Array.isArray(entry) && typeof entry[0] === "string" && entry[1] && typeof entry[1] === "object") {
                    paletteCache.set(entry[0], entry[1]);
                }
            }
        }
    } catch (error) {
        console.warn("解析调色板缓存失败", error);
    }
}

function persistPaletteCache() {
    const maxEntries = 20;
    const entries = Array.from(paletteCache.entries()).slice(-maxEntries);
    try {
        safeSetLocalStorage(PALETTE_STORAGE_KEY, JSON.stringify(entries));
    } catch (error) {
        console.warn("保存调色板缓存失败", error);
    }
}

function preferHttpsUrl(url) {
    if (!url || typeof url !== "string") return url;

    try {
        const parsedUrl = new URL(url, window.location.href);
        if (parsedUrl.protocol === "http:" && window.location.protocol === "https:") {
            parsedUrl.protocol = "https:";
            return parsedUrl.toString();
        }
        return parsedUrl.toString();
    } catch (error) {
        if (window.location.protocol === "https:" && url.startsWith("http://")) {
            return "https://" + url.substring("http://".length);
        }
        return url;
    }
}

function toAbsoluteUrl(url) {
    if (!url) {
        return "";
    }

    try {
        const absolute = new URL(url, window.location.href);
        return absolute.href;
    } catch (_) {
        return url;
    }
}

function buildAudioProxyUrl(url) {
    if (!url || typeof url !== "string") return url;

    try {
        const parsedUrl = new URL(url, window.location.href);
        if (parsedUrl.protocol === "https:") {
            return parsedUrl.toString();
        }

        if (parsedUrl.protocol === "http:" && /(^|\.)kuwo\.cn$/i.test(parsedUrl.hostname)) {
            return `${API.baseUrl}?target=${encodeURIComponent(parsedUrl.toString())}`;
        }

        return parsedUrl.toString();
    } catch (error) {
        console.warn("无法解析音频地址，跳过代理", error);
        return url;
    }
}

const SOURCE_OPTIONS = [
    { value: "all", label: "全部來源" },
    { value: "youtube", label: "YouTube" },
    { value: "netease", label: "网易云音乐" },
    { value: "kuwo", label: "酷我音乐" },
    { value: "joox", label: "JOOX音乐" },
    { value: "bilibili", label: "哔哩哔哩" }
];

const AGGREGATE_SEARCH_SOURCES = ["youtube", "netease", "joox", "bilibili", "kuwo"];

function getSourceBadgeMeta(source) {
    const key = String(source || "").toLowerCase();
    switch (key) {
        case "youtube": return { key: "youtube", label: "YouTube" };
        case "netease": return { key: "netease", label: "網易雲" };
        case "kuwo": return { key: "kuwo", label: "酷我" };
        case "joox": return { key: "joox", label: "JOOX" };
        case "bilibili": return { key: "bilibili", label: "B站" };
        default: return { key: "other", label: source || "音樂" };
    }
}

const YOUTUBE_API_ENDPOINT = "/api/youtube";
const YOUTUBE_API_KEY_STORAGE = "youtubeApiKey";
const YOUTUBE_INSTANCES_STORAGE = "youtubeInstances";
const YOUTUBE_URL_DETECT_RE = /(?:youtube\.com\/|youtu\.be\/|music\.youtube\.com\/)/i;
const YOUTUBE_VIDEO_ID_RE = /^[\w-]{11}$/;

function isYouTubeUrlInput(text) {
    return typeof text === "string" && YOUTUBE_URL_DETECT_RE.test(text.trim());
}

function isYouTubeSong(song) {
    return Boolean(song && String(song.source || "").toLowerCase() === "youtube");
}

function getYouTubeApiKey() {
    const val = safeGetLocalStorage(YOUTUBE_API_KEY_STORAGE);
    return typeof val === "string" ? val.trim() : "";
}

function getYouTubeCustomInstances() {
    const val = safeGetLocalStorage(YOUTUBE_INSTANCES_STORAGE);
    return typeof val === "string" ? val.trim() : "";
}

function getYouTubeArtworkUrl(song) {
    if (!song) return "";
    if (typeof song.thumbnail === "string" && song.thumbnail.trim()) {
        return preferHttpsUrl(song.thumbnail.trim());
    }
    const vid = String(song.pic_id || song.id || "").trim();
    if (YOUTUBE_VIDEO_ID_RE.test(vid)) {
        return `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
    }
    return "";
}

function buildYouTubeStreamUrl(videoId, quality = "320", options = {}) {
    const { nocache = false, download = false, filename = "" } = options;
    const params = new URLSearchParams({
        action: "stream",
        id: String(videoId || "").trim(),
        br: String(quality || "320"),
    });
    const customInstances = getYouTubeCustomInstances();
    if (customInstances) {
        params.set("instances", customInstances);
    }
    if (nocache) {
        params.set("nocache", "true");
        params.set("t", String(Date.now()));
    }
    if (download) {
        params.set("download", "1");
        if (filename) {
            params.set("filename", filename);
        }
    }
    return `${YOUTUBE_API_ENDPOINT}?${params.toString()}`;
}

function normalizeSource(value) {
    const allowed = SOURCE_OPTIONS.map(option => option.value);
    return allowed.includes(value) ? value : SOURCE_OPTIONS[0].value;
}

const QUALITY_OPTIONS = [
    { value: "128", label: "标准音质", description: "128 kbps" },
    { value: "192", label: "高品音质", description: "192 kbps" },
    { value: "320", label: "极高音质", description: "320 kbps" },
    { value: "999", label: "无损音质", description: "FLAC" }
];

function normalizeQuality(value) {
    const match = QUALITY_OPTIONS.find(option => option.value === value);
    return match ? match.value : "320";
}

const savedPlaylistSongs = (() => {
    const stored = safeGetLocalStorage("playlistSongs");
    const playlist = parseJSON(stored, []);
    return Array.isArray(playlist) ? playlist : [];
})();

const PLAYLIST_EXPORT_VERSION = 1;

const savedFavoriteSongs = (() => {
    const stored = safeGetLocalStorage("favoriteSongs");
    const favorites = parseJSON(stored, []);
    return Array.isArray(favorites) ? favorites : [];
})();

const FAVORITE_EXPORT_VERSION = 1;

const savedCurrentFavoriteIndex = (() => {
    const stored = safeGetLocalStorage("currentFavoriteIndex");
    const index = Number.parseInt(stored, 10);
    return Number.isInteger(index) && index >= 0 ? index : 0;
})();

const savedFavoritePlayMode = (() => {
    const stored = safeGetLocalStorage("favoritePlayMode");
    const normalized = stored === "order" ? "list" : stored;
    const modes = ["list", "single", "random"];
    return modes.includes(normalized) ? normalized : "list";
})();

const savedFavoritePlaybackTime = (() => {
    const stored = safeGetLocalStorage("favoritePlaybackTime");
    const time = Number.parseFloat(stored);
    return Number.isFinite(time) && time >= 0 ? time : 0;
})();

const savedCurrentList = (() => {
    const stored = safeGetLocalStorage("currentList");
    return stored === "favorite" ? "favorite" : "playlist";
})();

const savedCurrentTrackIndex = (() => {
    const stored = safeGetLocalStorage("currentTrackIndex");
    const index = Number.parseInt(stored, 10);
    return Number.isInteger(index) ? index : -1;
})();

const savedPlayMode = (() => {
    const stored = safeGetLocalStorage("playMode");
    const modes = ["list", "single", "random"];
    return modes.includes(stored) ? stored : "list";
})();

const savedPlaybackQuality = normalizeQuality(safeGetLocalStorage("playbackQuality"));

const savedVolume = (() => {
    const stored = safeGetLocalStorage("playerVolume");
    const volume = Number.parseFloat(stored);
    if (Number.isFinite(volume)) {
        return Math.min(Math.max(volume, 0), 1);
    }
    return 0.8;
})();

const savedSearchSource = (() => {
    const migrated = safeGetLocalStorage("searchSourceMigratedToAll.v1");
    if (!migrated) {
        safeSetLocalStorage("searchSourceMigratedToAll.v1", "1", { skipRemote: true });
        safeSetLocalStorage("searchSource", "all", { skipRemote: true });
        return "all";
    }
    const stored = safeGetLocalStorage("searchSource");
    return normalizeSource(stored);
})();

const LAST_SEARCH_STATE_STORAGE_KEY = "lastSearchState.v1";

const savedLastSearchState = (() => {
    const stored = safeGetLocalStorage(LAST_SEARCH_STATE_STORAGE_KEY);
    const parsed = parseJSON(stored, null);
    return sanitizeStoredSearchState(parsed, savedSearchSource || SOURCE_OPTIONS[0].value);
})();

let lastSearchStateCache = savedLastSearchState
    ? { ...savedLastSearchState, results: cloneSearchResults(savedLastSearchState.results) }
    : null;

const savedPlaybackTime = (() => {
    const stored = safeGetLocalStorage("currentPlaybackTime");
    const time = Number.parseFloat(stored);
    return Number.isFinite(time) && time >= 0 ? time : 0;
})();

const savedCurrentSong = (() => {
    const stored = safeGetLocalStorage("currentSong");
    return parseJSON(stored, null);
})();

const savedCurrentPlaylist = (() => {
    const stored = safeGetLocalStorage("currentPlaylist");
    const playlists = ["playlist", "online", "search", "favorites"];
    return playlists.includes(stored) ? stored : "playlist";
})();

// API配置 - 修复API地址和请求方式
const API = {
    baseUrl: "/proxy",

    generateSignature: () => {
        return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    },

    fetchJson: async (url) => {
        try {
            const response = await fetch(url, {
                headers: {
                    "Accept": "application/json",
                },
            });

            if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}`);
            }

            const cacheStatus = response.headers.get("X-Cache-Status");
            if (cacheStatus) {
                const urlObj = new URL(url, window.location.origin);
                const type = urlObj.searchParams.get("types") || "未知接口";
                if (cacheStatus === "HIT") {
                    debugLog(`[边缘缓存] 命中接口数据: ${type}`);
                } else if (cacheStatus === "MISS") {
                    debugLog(`[穿透回源] 拉取接口数据: ${type}`);
                }
            }

            const text = await response.text();
            try {
                return JSON.parse(text);
            } catch (parseError) {
                console.warn("JSON parse failed, returning raw text", parseError);
                return text;
            }
        } catch (error) {
            console.error("API request error:", error);
            throw error;
        }
    },

    search: async (keyword, source = "all", count = 20, page = 1) => {
        if (source === "all") {
            const perSourceCount = Math.max(8, Math.ceil(count / 2));
            const withTimeout = (promise, ms = 6000) =>
                Promise.race([
                    promise,
                    new Promise((_, reject) => window.setTimeout(() => reject(new Error("timeout")), ms)),
                ]);

            const sourcesToQuery = page > 1
                ? AGGREGATE_SEARCH_SOURCES.filter((src) => src !== "youtube" || Boolean(state.youtubeNextPageToken))
                : AGGREGATE_SEARCH_SOURCES;

            const settled = await Promise.allSettled(
                sourcesToQuery.map((src) =>
                    withTimeout(API.search(keyword, src, perSourceCount, page), src === "youtube" ? 7500 : 5000)
                )
            );

            const buckets = [];
            for (const res of settled) {
                if (res.status === "fulfilled" && Array.isArray(res.value) && res.value.length > 0) {
                    buckets.push(res.value);
                }
            }

            if (buckets.length === 0) {
                return [];
            }

            // 交錯合併（Round-robin），讓各來源最精準的曲目一起排在最前面
            const merged = [];
            const seen = new Set();
            const maxLen = Math.max(...buckets.map((b) => b.length));
            for (let i = 0; i < maxLen; i += 1) {
                for (const bucket of buckets) {
                    const song = bucket[i];
                    if (!song) continue;
                    const key = `${String(song.source || "").toLowerCase()}:${String(song.id || "")}`;
                    if (seen.has(key)) continue;
                    seen.add(key);
                    merged.push(song);
                }
            }

            debugLog(`聚合搜尋完成: 關鍵字「${keyword}」，成功來源 ${buckets.length} 個，合併共 ${merged.length} 首`);
            return merged;
        }

        if (source === "youtube") {
            const params = new URLSearchParams({
                action: "search",
                q: keyword,
                limit: String(count),
            });
            if (page > 1 && state.youtubeNextPageToken) {
                params.set("pageToken", state.youtubeNextPageToken);
            }
            const url = `${YOUTUBE_API_ENDPOINT}?${params.toString()}`;
            const headers = { Accept: "application/json" };
            const ytKey = getYouTubeApiKey();
            if (ytKey) headers["X-YouTube-Api-Key"] = ytKey;
            const ytInstances = getYouTubeCustomInstances();
            if (ytInstances) headers["X-YouTube-Instances"] = ytInstances;

            try {
                debugLog(`YouTube API请求: ${url}`);
                const response = await fetch(url, { headers });
                const data = await response.json().catch(() => ({}));
                if (!response.ok) {
                    throw new Error(data.error || `YouTube 搜尋失敗 (${response.status})`);
                }
                if (data.warning) {
                    showNotification(data.warning, "warning");
                }
                if (data.error && (!Array.isArray(data.items) || data.items.length === 0)) {
                    showNotification(data.error, "error");
                }

                state.youtubeNextPageToken = data.nextPageToken || null;
                state.lastYouTubeSearchType = data.type || "search";

                const items = Array.isArray(data.items) ? data.items : [];
                debugLog(`YouTube 返回结果: ${items.length} 首 (type=${state.lastYouTubeSearchType}, provider=${data.provider || "unknown"})`);
                return items.map(song => ({
                    id: song.id,
                    name: song.name,
                    artist: song.artist || "YouTube",
                    album: song.album || "YouTube",
                    pic_id: song.pic_id || song.id,
                    url_id: song.url_id || song.id,
                    lyric_id: song.lyric_id || song.id,
                    source: "youtube",
                    duration: Number(song.duration) || 0,
                    thumbnail: song.thumbnail || getYouTubeArtworkUrl(song),
                }));
            } catch (error) {
                debugLog(`YouTube API错误: ${error.message}`);
                throw error;
            }
        }

        const signature = API.generateSignature();
        const url = `${API.baseUrl}?types=search&source=${source}&name=${encodeURIComponent(keyword)}&count=${count}&pages=${page}&s=${signature}`;

        try {
            debugLog(`API请求: ${url}`);
            const data = await API.fetchJson(url);
            debugLog(`API响应: ${JSON.stringify(data).substring(0, 200)}...`);

            if (!Array.isArray(data)) throw new Error("搜索结果格式错误");

            return data.map(song => ({
                id: song.id,
                name: song.name,
                artist: song.artist,
                album: song.album,
                pic_id: song.pic_id,
                url_id: song.url_id,
                lyric_id: song.lyric_id,
                source: song.source,
            }));
        } catch (error) {
            debugLog(`API错误: ${error.message}`);
            throw error;
        }
    },

    getRadarPlaylist: async (playlistId = "3778678", options = {}) => {
        const signature = API.generateSignature();

        let limit = 50;
        let offset = 0;

        if (typeof options === "number") {
            limit = options;
        } else if (options && typeof options === "object") {
            if (Number.isFinite(options.limit)) {
                limit = options.limit;
            } else if (Number.isFinite(options.count)) {
                limit = options.count;
            }
            if (Number.isFinite(options.offset)) {
                offset = options.offset;
            }
        }

        limit = Math.max(1, Math.min(200, Math.trunc(limit)) || 50);
        offset = Math.max(0, Math.trunc(offset) || 0);

        const params = new URLSearchParams({
            types: "playlist",
            id: playlistId,
            limit: String(limit),
            offset: String(offset),
            s: signature,
        });
        const url = `${API.baseUrl}?${params.toString()}`;

        try {
            const data = await API.fetchJson(url);
            const tracks = data && data.playlist && Array.isArray(data.playlist.tracks)
                ? data.playlist.tracks.slice(0, limit)
                : [];

            if (tracks.length === 0) throw new Error("No tracks found");

            return tracks.map(track => ({
                id: track.id,
                name: track.name,
                artist: Array.isArray(track.ar) ? track.ar.map(artist => artist.name).join(" / ") : "",
                source: "netease",
                lyric_id: track.id,
                pic_id: track.al?.pic_str || track.al?.pic || track.al?.picUrl || "",
            }));
        } catch (error) {
            console.error("API request failed:", error);
            throw error;
        }
    },

    getSongUrl: (song, quality = "320") => {
        if (isYouTubeSong(song)) {
            return buildYouTubeStreamUrl(song.id, quality);
        }
        const signature = API.generateSignature();
        return `${API.baseUrl}?types=url&id=${song.id}&source=${song.source || "netease"}&br=${quality}&s=${signature}`;
    },

    getLyric: (song) => {
        if (isYouTubeSong(song)) {
            const artistText = Array.isArray(song.artist) ? song.artist.join(", ") : (song.artist || "");
            const duration = Number(song.duration) || (Number.isFinite(dom.audioPlayer?.duration) ? Math.round(dom.audioPlayer.duration) : 0);
            const params = new URLSearchParams({
                action: "lyrics",
                title: song.name || "",
                artist: artistText,
                duration: String(duration || 0),
            });
            return `${YOUTUBE_API_ENDPOINT}?${params.toString()}`;
        }
        const signature = API.generateSignature();
        return `${API.baseUrl}?types=lyric&id=${song.lyric_id || song.id}&source=${song.source || "netease"}&s=${signature}`;
    },

    getPicUrl: (song) => {
        if (isYouTubeSong(song)) {
            return `${YOUTUBE_API_ENDPOINT}?action=pic&id=${encodeURIComponent(song.pic_id || song.id)}`;
        }
        const signature = API.generateSignature();
        return `${API.baseUrl}?types=pic&id=${song.pic_id}&source=${song.source || "netease"}&size=300&s=${signature}`;
    }
};

Object.freeze(API);

const state = {
    onlineSongs: [],
    searchResults: cloneSearchResults(savedLastSearchState?.results) || [],
    renderedSearchCount: 0,
    currentTrackIndex: savedCurrentTrackIndex,
    currentAudioUrl: null,
    lyricsData: [],
    currentLyricLine: -1,
    currentPlaylist: savedCurrentPlaylist, // 'online', 'search', or 'playlist'
    searchPage: savedLastSearchState?.page || 1,
    searchKeyword: savedLastSearchState?.keyword || "", // 确保这里有初始值
    searchSource: savedSearchSource,
    youtubeNextPageToken: null,
    lastYouTubeSearchType: "search",
    hasMoreResults: typeof savedLastSearchState?.hasMore === "boolean" ? savedLastSearchState.hasMore : true,
    currentSong: savedCurrentSong,
    currentArtworkUrl: null,
    debugMode: false,
    isSearchMode: false, // 新增：搜索模式状态
    playlistSongs: savedPlaylistSongs, // 新增：统一播放列表
    playMode: savedPlayMode, // 新增：播放模式 'list', 'single', 'random'
    playlistLastNonRandomMode: savedPlayMode === "random" ? "list" : savedPlayMode,
    favoriteSongs: savedFavoriteSongs,
    currentFavoriteIndex: savedCurrentFavoriteIndex,
    currentList: savedCurrentList,
    favoritePlayMode: savedFavoritePlayMode,
    favoriteLastNonRandomMode: savedFavoritePlayMode === "random" ? "list" : savedFavoritePlayMode,
    favoritePlaybackTime: savedFavoritePlaybackTime,
    playbackQuality: savedPlaybackQuality,
    volume: savedVolume,
    currentPlaybackTime: savedPlaybackTime,
    lastSavedPlaybackTime: savedPlaybackTime,
    favoriteLastSavedPlaybackTime: savedFavoritePlaybackTime,
    pendingSeekTime: null,
    isSeeking: false,
    qualityMenuOpen: false,
    sourceMenuOpen: false,
    userScrolledLyrics: false, // 新增：用户是否手动滚动歌词
    lyricsScrollTimeout: null, // 新增：歌词滚动超时
    themeDefaultsCaptured: false,
    dynamicPalette: null,
    currentPaletteImage: null,
    pendingPaletteData: null,
    pendingPaletteImage: null,
    pendingPaletteImmediate: false,
    pendingPaletteReady: false,
    audioReadyForPalette: true,
    currentGradient: '',
    isMobileInlineLyricsOpen: false,
    selectedSearchResults: new Set(),
    currentUser: null,
    userSearchHistory: (() => {
        const stored = safeGetLocalStorage("userSearchHistory");
        const parsed = parseJSON(stored, []);
        return Array.isArray(parsed) ? parsed : [];
    })(),
    recommendedSongs: [],
    isLoadingRecs: false,
    recsInitialized: false,
};

const ACTIVE_PROFILE_STORAGE_KEY = "wumusicActiveProfileId";
let heartbeatIntervalId = null;

function clearUserSyncedLocalCache() {
    STORAGE_KEYS_TO_SYNC.forEach((key) => {
        safeRemoveLocalStorage(key, { skipRemote: true });
    });
    state.playlistSongs = [];
    state.favoriteSongs = [];
    state.currentSong = null;
    state.currentTrackIndex = -1;
    state.currentFavoriteIndex = 0;
    state.currentAudioUrl = null;
    state.currentPlaybackTime = 0;
    state.favoritePlaybackTime = 0;
    state.searchResults = [];
    state.userSearchHistory = [];
    state.recommendedSongs = [];
    state.recsInitialized = false;
    if (typeof renderPlaylist === "function") renderPlaylist();
    if (typeof renderFavorites === "function") renderFavorites();
    if (typeof renderTasteChips === "function") renderTasteChips();
}

function sendMusicHeartbeat(event = "visit", song = null) {
    if (!state.currentUser || !state.currentUser.profileId) return;
    const payload = { event };
    if (song && typeof song === "object") {
        const artistText = Array.isArray(song.artist) ? song.artist.join(", ") : (song.artist || "");
        payload.song = {
            id: String(song.id || ""),
            name: String(song.name || ""),
            artist: artistText,
            source: String(song.source || "youtube"),
        };
    }
    fetch("/api/user/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
    }).catch(() => {});
}

function renderAccountUI(session) {
    const isLoggedIn = Boolean(session && session.profileId);
    const isAdmin = Boolean(session && session.role === "super_admin");
    const displayName = session?.name || session?.username || "用戶";
    const usernameLabel = session?.username ? `@${session.username}` : "";

    if (dom.headerUserBadge) {
        dom.headerUserBadge.hidden = !isLoggedIn;
        dom.headerUserBadge.textContent = displayName;
        dom.headerUserBadge.title = usernameLabel ? `${displayName} (${usernameLabel})` : displayName;
    }
    if (dom.headerAdminBtn) {
        dom.headerAdminBtn.hidden = !isAdmin;
    }
    if (dom.headerLogoutBtn) {
        dom.headerLogoutBtn.hidden = !isLoggedIn;
    }
    if (dom.accountSettingsSection) {
        dom.accountSettingsSection.hidden = !isLoggedIn;
    }
    if (dom.settingsUserName) {
        dom.settingsUserName.textContent = usernameLabel ? `${displayName} (${usernameLabel})` : displayName;
    }
    if (dom.settingsUserMeta) {
        const roleText = isAdmin ? "超級管理員" : (session?.role === "admin" ? "管理員" : "一般用戶");
        dom.settingsUserMeta.textContent =
            session?.mode === "managed"
                ? `${roleText} · 與 WUvideo 共用帳號 · 歌單已雲端同步`
                : `${roleText} · 單密碼模式`;
    }
    if (dom.settingsAdminBtn) {
        dom.settingsAdminBtn.hidden = !isAdmin;
    }
}

async function performLogout() {
    try {
        await fetch("/api/auth/session", { method: "DELETE", credentials: "include" });
    } catch (_) {}
    clearUserSyncedLocalCache();
    safeRemoveLocalStorage(ACTIVE_PROFILE_STORAGE_KEY, { skipRemote: true });
    window.location.href = "/login";
}

async function syncUserSessionBeforeStorage() {
    try {
        const res = await fetch("/api/auth/session", { credentials: "include", cache: "no-store" });
        if (!res.ok) return null;
        const data = await res.json().catch(() => null);
        if (!data || !data.authenticated || !data.session) {
            renderAccountUI(null);
            return null;
        }
        const session = data.session;
        state.currentUser = session;

        // 切換不同帳號時清除前一位用戶的 localStorage，避免歌單混檔
        const prevProfileId = safeGetLocalStorage(ACTIVE_PROFILE_STORAGE_KEY);
        if (prevProfileId && prevProfileId !== session.profileId) {
            debugLog(`偵測到帳號切換 (${prevProfileId} -> ${session.profileId})，重置本機快取`);
            clearUserSyncedLocalCache();
        }
        safeSetLocalStorage(ACTIVE_PROFILE_STORAGE_KEY, session.profileId, { skipRemote: true });
        renderAccountUI(session);

        // 上報造訪心跳，並每 5 分鐘在前景時更新在線狀態
        sendMusicHeartbeat("visit");
        if (!heartbeatIntervalId) {
            heartbeatIntervalId = window.setInterval(() => {
                if (!document.hidden && state.currentUser) {
                    sendMusicHeartbeat("ping");
                }
            }, 5 * 60 * 1000);
        }
        return session;
    } catch (error) {
        console.warn("檢查登入會話失敗", error);
        return null;
    }
}

let importSelectedMenuOutsideHandler = null;

/**
 * 状态自洽性检查：
 * 如果当前指向的播放列表为空，则清除当前歌曲状态，防止“幽灵播放”
 */
function validateStateConsistency() {
    const isPlaylistEmpty = () => {
        if (state.currentPlaylist === 'playlist') return state.playlistSongs.length === 0;
        if (state.currentPlaylist === 'favorites') return state.favoriteSongs.length === 0;
        if (state.currentPlaylist === 'search') return state.searchResults.length === 0;
        if (state.currentPlaylist === 'online') return state.onlineSongs.length === 0;
        return false;
    };

    if (isPlaylistEmpty() && state.currentSong !== null) {
        debugLog("检测到列表为空，清除幽灵播放歌曲");
        state.currentSong = null;
        state.currentTrackIndex = -1;
        state.currentAudioUrl = null;
        state.currentPlaybackTime = 0;
        
        // 更新本地持久化
        safeRemoveLocalStorage("currentSong", { skipRemote: true });
        safeSetLocalStorage("currentTrackIndex", "-1", { skipRemote: true });
        
        // 更新 UI (如果 DOM 已加载)
        if (dom.currentSongTitle) dom.currentSongTitle.textContent = "选择一首歌曲开始播放";
        if (dom.currentSongArtist) dom.currentSongArtist.textContent = "未知艺术家";
        if (typeof showAlbumCoverPlaceholder === "function") showAlbumCoverPlaceholder();
        if (typeof updateMobileToolbarTitle === "function") updateMobileToolbarTitle();
        if (typeof updatePlayPauseButton === "function") updatePlayPauseButton();
    }
}

// 规范化收藏夹数据
state.favoriteSongs = (typeof ensureFavoriteSongsArray === "function" ? ensureFavoriteSongsArray() : (state.favoriteSongs || []))
    .map((song) => (typeof sanitizeImportedSong === "function" ? sanitizeImportedSong(song) : song) || song)
    .filter((song) => song && typeof song === "object");

// 确保 currentList 状态正确
if (state.currentList === "favorite" && state.favoriteSongs.length === 0) {
    state.currentList = "playlist";
}
if (state.currentList === "favorite") {
    state.currentPlaylist = "favorites";
}

// 修正收藏夹索引
if (state.favoriteSongs.length === 0) {
    state.currentFavoriteIndex = 0;
} else if (state.currentFavoriteIndex >= state.favoriteSongs.length) {
    state.currentFavoriteIndex = state.favoriteSongs.length - 1;
}

// 启动时执行一次自洽性检查
validateStateConsistency();
saveFavoriteState();

async function bootstrapPersistentStorage() {
    try {
        await syncUserSessionBeforeStorage();
        const remoteKeys = Array.from(STORAGE_KEYS_TO_SYNC);
        const snapshot = await persistentStorage.getItems(remoteKeys);
        if (!snapshot || !snapshot.d1Available || !snapshot.data) {
            return;
        }
        applyPersistentSnapshotFromRemote(snapshot.data);
        // 远程同步后再次检查自洽性
        validateStateConsistency();
    } catch (error) {
        console.warn("加载远程存储失败", error);
    } finally {
        remoteSyncEnabled = true;
    }
}

function applyPersistentSnapshotFromRemote(data) {
    if (!data || typeof data !== "object") {
        return;
    }

    let playlistUpdated = false;

    if (typeof data.playlistSongs === "string") {
        const playlist = parseJSON(data.playlistSongs, []);
        if (Array.isArray(playlist)) {
            state.playlistSongs = playlist;
            safeSetLocalStorage("playlistSongs", data.playlistSongs, { skipRemote: true });
            playlistUpdated = true;
        }
    }

    if (typeof data.radarSettings === "string") {
        const radarSettings = parseJSON(data.radarSettings, null);
        if (radarSettings) {
            state.radarSettings = radarSettings;
            safeSetLocalStorage("radarSettings", data.radarSettings, { skipRemote: true });
            if (typeof applySettingsToUI === "function") {
                applySettingsToUI();
            }
        }
    }

    if (typeof data.userSearchHistory === "string") {
        const history = parseJSON(data.userSearchHistory, []);
        if (Array.isArray(history)) {
            state.userSearchHistory = history;
            safeSetLocalStorage("userSearchHistory", data.userSearchHistory, { skipRemote: true });
            if (typeof renderTasteChips === "function") {
                renderTasteChips();
            }
        }
    }

    if (typeof data.currentTrackIndex === "string") {
        const index = Number.parseInt(data.currentTrackIndex, 10);
        if (Number.isInteger(index)) {
            state.currentTrackIndex = index;
            safeSetLocalStorage("currentTrackIndex", data.currentTrackIndex, { skipRemote: true });
        }
    }

    if (typeof data.playMode === "string") {
        state.playMode = ["list", "single", "random"].includes(data.playMode) ? data.playMode : state.playMode;
        safeSetLocalStorage("playMode", state.playMode, { skipRemote: true });
    }

    if (typeof data.playbackQuality === "string") {
        state.playbackQuality = normalizeQuality(data.playbackQuality);
        safeSetLocalStorage("playbackQuality", state.playbackQuality, { skipRemote: true });
    }

    if (typeof data.playerVolume === "string") {
        const volume = Number.parseFloat(data.playerVolume);
        if (Number.isFinite(volume)) {
            const clamped = Math.min(Math.max(volume, 0), 1);
            state.volume = clamped;
            safeSetLocalStorage("playerVolume", String(clamped), { skipRemote: true });
        }
    }

    if (typeof data.currentPlaylist === "string") {
        state.currentPlaylist = data.currentPlaylist;
        safeSetLocalStorage("currentPlaylist", data.currentPlaylist, { skipRemote: true });
    }

    if (typeof data.currentList === "string") {
        state.currentList = data.currentList === "favorite" ? "favorite" : "playlist";
        safeSetLocalStorage("currentList", state.currentList, { skipRemote: true });
    }

    if (typeof data.currentSong === "string" && data.currentSong) {
        const currentSong = parseJSON(data.currentSong, null);
        if (currentSong) {
            state.currentSong = currentSong;
            safeSetLocalStorage("currentSong", data.currentSong, { skipRemote: true });
        }
    }

    if (typeof data.currentPlaybackTime === "string") {
        const playbackTime = Number.parseFloat(data.currentPlaybackTime);
        if (Number.isFinite(playbackTime) && playbackTime >= 0) {
            state.currentPlaybackTime = playbackTime;
            safeSetLocalStorage("currentPlaybackTime", data.currentPlaybackTime, { skipRemote: true });
        }
    }

    if (typeof data.favoriteSongs === "string") {
        const favorites = parseJSON(data.favoriteSongs, []);
        if (Array.isArray(favorites)) {
            state.favoriteSongs = favorites;
            safeSetLocalStorage("favoriteSongs", data.favoriteSongs, { skipRemote: true });
        }
    }

    if (typeof data.currentFavoriteIndex === "string") {
        const favoriteIndex = Number.parseInt(data.currentFavoriteIndex, 10);
        if (Number.isInteger(favoriteIndex)) {
            state.currentFavoriteIndex = favoriteIndex;
            safeSetLocalStorage("currentFavoriteIndex", data.currentFavoriteIndex, { skipRemote: true });
        }
    }

    if (state.currentList === "favorite" && (!Array.isArray(state.favoriteSongs) || state.favoriteSongs.length === 0)) {
        state.currentList = "playlist";
    }

    if (typeof data.favoritePlayMode === "string") {
        state.favoritePlayMode = ["list", "single", "random"].includes(data.favoritePlayMode)
            ? data.favoritePlayMode
            : state.favoritePlayMode;
        safeSetLocalStorage("favoritePlayMode", state.favoritePlayMode, { skipRemote: true });
    }

    if (typeof data.favoritePlaybackTime === "string") {
        const favoritePlaybackTime = Number.parseFloat(data.favoritePlaybackTime);
        if (Number.isFinite(favoritePlaybackTime) && favoritePlaybackTime >= 0) {
            state.favoritePlaybackTime = favoritePlaybackTime;
            safeSetLocalStorage("favoritePlaybackTime", data.favoritePlaybackTime, { skipRemote: true });
        }
    }

    if (typeof data.searchSource === "string") {
        state.searchSource = normalizeSource(data.searchSource);
        safeSetLocalStorage("searchSource", state.searchSource, { skipRemote: true });
        updateSourceLabel();
        buildSourceMenu();
    }

    if (typeof data[LAST_SEARCH_STATE_STORAGE_KEY] === "string") {
        const restoredSearch = parseJSON(data[LAST_SEARCH_STATE_STORAGE_KEY], null);
        const restored = restoreStateFromSnapshot(restoredSearch);
        if (restored) {
            safeSetLocalStorage(LAST_SEARCH_STATE_STORAGE_KEY, data[LAST_SEARCH_STATE_STORAGE_KEY], { skipRemote: true });
            restoreSearchResultsList();
        }
    }

    dom.audioPlayer.volume = state.volume;
    dom.volumeSlider.value = state.volume;
    updateVolumeSliderBackground(state.volume);
    updateVolumeIcon(state.volume);

    renderFavorites();
    switchLibraryTab(state.currentList === "favorite" ? "favorites" : "playlist");
    updatePlayModeUI();
    updateQualityLabel();
    updatePlayPauseButton();

    if (state.favoriteSongs.length === 0) {
        state.currentFavoriteIndex = 0;
    } else if (state.currentFavoriteIndex >= state.favoriteSongs.length) {
        state.currentFavoriteIndex = state.favoriteSongs.length - 1;
    }

    if (playlistUpdated) {
        let restoredIndex = state.currentTrackIndex;
        if (!Number.isInteger(restoredIndex) || restoredIndex < 0 || restoredIndex >= state.playlistSongs.length) {
            restoredIndex = 0;
            state.currentTrackIndex = restoredIndex;
        }
        state.currentPlaylist = "playlist";
        renderPlaylist();

        const restoredSong = state.playlistSongs[restoredIndex];
        if (restoredSong) {
            state.currentSong = restoredSong;
            updatePlaylistHighlight();
            updateCurrentSongInfo(restoredSong).catch((error) => {
                console.error("恢复远程歌曲信息失败:", error);
            });
        }
    } else if (dom.playlist) {
        dom.playlist.classList.add("empty");
        if (dom.playlistItems) {
            dom.playlistItems.innerHTML = "";
        }
    }

    savePlayerState({ skipRemote: true });
    saveFavoriteState({ skipRemote: true });
    updatePlaylistActionStates();
    updateMobileClearPlaylistVisibility();
}

bootstrapPersistentStorage();

// ==== Media Session integration (Safari/iOS Lock Screen) ====
(() => {
    const audio = dom.audioPlayer;
    if (!('mediaSession' in navigator) || !audio) return;

    let handlersBound = false;
    let lastPositionUpdateTime = 0;
    const MEDIA_SESSION_ENDED_FLAG = '__solaraMediaSessionHandledEnded';

    const preferLockScreenTrackControls = (() => {
        if (typeof navigator === 'undefined') {
            return false;
        }
        const ua = navigator.userAgent || '';
        const platform = navigator.platform || '';
        const isIOS = /iP(ad|hone|od)/.test(ua);
        const isTouchMac = !isIOS && platform === 'MacIntel' && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1;
        return isIOS || isTouchMac;
    })();
    const allowLockScreenScrubbing = typeof navigator.mediaSession.setPositionState === 'function' && !preferLockScreenTrackControls;

    function triggerMediaSessionMetadataRefresh() {
        let refreshed = false;
        if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA === 'function') {
            try {
                window.__SOLARA_UPDATE_MEDIA_METADATA();
                refreshed = true;
            } catch (error) {
                console.warn('刷新媒体信息失败:', error);
            }
        }
        if (!refreshed) {
            updateMediaMetadata();
        }
    }

    function getArtworkMime(url) {
        if (!url) {
            return 'image/png';
        }

        const normalized = url.split('?')[0].toLowerCase();
        if (normalized.endsWith('.jpg') || normalized.endsWith('.jpeg')) {
            return 'image/jpeg';
        }
        if (normalized.endsWith('.webp')) {
            return 'image/webp';
        }
        if (normalized.endsWith('.gif')) {
            return 'image/gif';
        }
        if (normalized.endsWith('.bmp')) {
            return 'image/bmp';
        }
        if (normalized.endsWith('.svg')) {
            return 'image/svg+xml';
        }
        return 'image/png';
    }

    function getArtworkList(url) {
        // iOS/Safari 建议多尺寸封面；你的 API 已有 pic_id -> pic url（300），这里做兜底多尺寸
        // 注意：尽量提供 https 链接；你的项目里已有 preferHttpsUrl/buildAudioProxyUrl 工具函数
        const src = (typeof preferHttpsUrl === 'function') ? preferHttpsUrl(url) : (url || '');
        // 如果没有封面，用默认封面兜底
        const fallback = '/favicon.png';
        const baseSrc = src || fallback;
        const base = toAbsoluteUrl(baseSrc);
        const type = getArtworkMime(base);
        return [
            { src: base, sizes: '1024x1024', type },
            { src: base, sizes: '640x640', type },
            { src: base, sizes: '512x512', type },
            { src: base, sizes: '384x384', type },
            { src: base, sizes: '256x256', type },
            { src: base, sizes: '192x192', type },
            { src: base, sizes: '128x128', type },
            { src: base, sizes: '96x96',  type }
        ];
    }

    function updateMediaMetadata() {
        // 依赖现有全局 state.currentSong；已在项目中使用 localStorage 保存/恢复。:contentReference[oaicite:7]{index=7}
        const song = state.currentSong || {};
        const title = song.name || dom.currentSongTitle?.textContent || 'Solara';
        const artist = song.artist || dom.currentSongArtist?.textContent || '';
        const artworkUrl = state.currentArtworkUrl || '';

        try {
            navigator.mediaSession.metadata = new MediaMetadata({
                title,
                artist,
                album: song.album || '',
                artwork: getArtworkList(artworkUrl)
            });
        } catch (e) {
            // 某些旧 iOS 可能对 artwork 尺寸挑剔，失败时用最小配置重试
            try {
                navigator.mediaSession.metadata = new MediaMetadata({ title, artist });
            } catch (_) {}
        }
    }

    function updatePositionState() {
        // iOS 15+ 支持 setPositionState；用于让锁屏进度条可拖动与显示
        if (!allowLockScreenScrubbing) return;
        const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
        const position = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
        const playbackRate = Number.isFinite(audio.playbackRate) ? audio.playbackRate : 1;
        navigator.mediaSession.setPositionState({ duration, position, playbackRate });
    }

    ['currentSong', 'currentArtworkUrl'].forEach((key) => {
        if (!Object.prototype.hasOwnProperty.call(state, key)) {
            return;
        }
        let internalValue = state[key];
        Object.defineProperty(state, key, {
            configurable: true,
            enumerable: true,
            get() {
                return internalValue;
            },
            set(nextValue) {
                internalValue = nextValue;
                triggerMediaSessionMetadataRefresh();
            }
        });
    });

    function bindActionHandlersOnce() {
        if (handlersBound) return;
        handlersBound = true;

        // 播放/暂停交给 <audio> 默认行为即可
        try {
            navigator.mediaSession.setActionHandler('previoustrack', () => {
                // 直接复用你已有的全局函数（HTML 里也在用）:contentReference[oaicite:9]{index=9}
                if (typeof window.playPrevious === 'function') {
                    const result = window.playPrevious();
                    if (result && typeof result.then === 'function') {
                        result.finally(triggerMediaSessionMetadataRefresh);
                    } else {
                        triggerMediaSessionMetadataRefresh();
                    }
                }
            });
            navigator.mediaSession.setActionHandler('nexttrack', () => {
                if (typeof window.playNext === 'function') {
                    const result = window.playNext();
                    if (result && typeof result.then === 'function') {
                        result.finally(triggerMediaSessionMetadataRefresh);
                    } else {
                        triggerMediaSessionMetadataRefresh();
                    }
                }
            });

            navigator.mediaSession.setActionHandler('seekbackward', null);
            navigator.mediaSession.setActionHandler('seekforward', null);

            if (allowLockScreenScrubbing) {
                // 关键：让锁屏支持拖动进度到任意位置
                navigator.mediaSession.setActionHandler('seekto', (e) => {
                    if (!e || typeof e.seekTime !== 'number') return;
                    audio.currentTime = Math.max(0, Math.min(audio.duration || 0, e.seekTime));
                    if (e.fastSeek && typeof audio.fastSeek === 'function') {
                        audio.fastSeek(audio.currentTime);
                    }
                    updatePositionState();
                });
            } else {
                try {
                    navigator.mediaSession.setActionHandler('seekto', null);
                } catch (_) {}
            }

            // 可选：切换播放状态（大部分系统自己会处理）
            navigator.mediaSession.setActionHandler('play', async () => {
                try { await audio.play(); } catch(_) {}
            });
            navigator.mediaSession.setActionHandler('pause', () => audio.pause());
        } catch (_) {
            // 某些平台不支持全部动作
        }
    }

    // 监听 audio 事件，同步锁屏信息与进度
    audio.addEventListener('loadedmetadata', () => {
        triggerMediaSessionMetadataRefresh();
        updatePositionState();
        lastPositionUpdateTime = Date.now();
        bindActionHandlersOnce();
    });

    audio.addEventListener('play', () => {
        navigator.mediaSession.playbackState = 'playing';
        updatePositionState();
        lastPositionUpdateTime = Date.now();
    });

    audio.addEventListener('pause', () => {
        navigator.mediaSession.playbackState = 'paused';
        updatePositionState();
        lastPositionUpdateTime = Date.now();
    });

    audio.addEventListener('timeupdate', () => {
        const now = Date.now();
        if (now - lastPositionUpdateTime >= 1000) {
            lastPositionUpdateTime = now;
            updatePositionState();
        }
    });

    audio.addEventListener('durationchange', updatePositionState);
    audio.addEventListener('ratechange', updatePositionState);
    audio.addEventListener('seeking', updatePositionState);
    audio.addEventListener('seeked', updatePositionState);

    audio.addEventListener('ended', () => {
        const refresh = () => {
            triggerMediaSessionMetadataRefresh();
            audio[MEDIA_SESSION_ENDED_FLAG] = false;
        };
        if (typeof autoPlayNext === 'function') {
            try {
                audio[MEDIA_SESSION_ENDED_FLAG] = 'handling';
                autoPlayNext();
                audio[MEDIA_SESSION_ENDED_FLAG] = 'skip';
                Promise.resolve().then(refresh);
                return;
            } catch (error) {
                console.warn('自动播放下一首失败:', error);
            }
        }
        audio[MEDIA_SESSION_ENDED_FLAG] = 'skip';
        if (typeof window.playNext === 'function') {
            try {
                const result = window.playNext();
                if (typeof updatePlayPauseButton === 'function') {
                    updatePlayPauseButton();
                }
                if (result && typeof result.then === 'function') {
                    result.finally(refresh);
                } else {
                    Promise.resolve().then(refresh);
                }
                return;
            } catch (error) {
                console.warn('自动播放下一首失败:', error);
            }
        }
        navigator.mediaSession.playbackState = 'paused';
        updatePositionState();
        refresh();
    });

    // 当你在应用内切歌（更新 state.currentSong / 封面 / 标题）时，也调用一次：
    // window.__SOLARA_UPDATE_MEDIA_METADATA = updateMediaMetadata;
    // 这样在你现有的切歌逻辑里，设置完新的 audio.src 后手动调用它可立即更新锁屏封面/文案。
    if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA !== 'function') {
        window.__SOLARA_UPDATE_MEDIA_METADATA = updateMediaMetadata;
    }

    triggerMediaSessionMetadataRefresh();
})();

let sourceMenuPositionFrame = null;
let qualityMenuPositionFrame = null;
let floatingMenuListenersAttached = false;
let qualityMenuAnchor = null;

function runWithoutTransition(element, callback) {
    if (!element || typeof callback !== "function") return;
    const previousTransition = element.style.transition;
    element.style.transition = "none";
    callback();
    void element.offsetHeight;
    if (previousTransition) {
        element.style.transition = previousTransition;
    } else {
        element.style.removeProperty("transition");
    }
}

function cancelSourceMenuPositionUpdate() {
    if (sourceMenuPositionFrame !== null) {
        window.cancelAnimationFrame(sourceMenuPositionFrame);
        sourceMenuPositionFrame = null;
    }
}

function scheduleSourceMenuPositionUpdate() {
    if (!state.sourceMenuOpen) {
        cancelSourceMenuPositionUpdate();
        return;
    }
    if (sourceMenuPositionFrame !== null) {
        return;
    }
    sourceMenuPositionFrame = window.requestAnimationFrame(() => {
        sourceMenuPositionFrame = null;
        updateSourceMenuPosition();
    });
}

function cancelPlayerQualityMenuPositionUpdate() {
    if (qualityMenuPositionFrame !== null) {
        window.cancelAnimationFrame(qualityMenuPositionFrame);
        qualityMenuPositionFrame = null;
    }
}

function schedulePlayerQualityMenuPositionUpdate() {
    if (!state.qualityMenuOpen) {
        cancelPlayerQualityMenuPositionUpdate();
        return;
    }
    if (qualityMenuPositionFrame !== null) {
        return;
    }
    qualityMenuPositionFrame = window.requestAnimationFrame(() => {
        qualityMenuPositionFrame = null;
        updatePlayerQualityMenuPosition();
    });
}

function handleFloatingMenuResize() {
    if (state.sourceMenuOpen) {
        scheduleSourceMenuPositionUpdate();
    }
    if (state.qualityMenuOpen) {
        schedulePlayerQualityMenuPositionUpdate();
    }
}

function handleFloatingMenuScroll() {
    if (state.sourceMenuOpen) {
        scheduleSourceMenuPositionUpdate();
    }
    if (state.qualityMenuOpen) {
        schedulePlayerQualityMenuPositionUpdate();
    }
}

function ensureFloatingMenuListeners() {
    if (floatingMenuListenersAttached) {
        return;
    }
    window.addEventListener("resize", handleFloatingMenuResize);
    window.addEventListener("scroll", handleFloatingMenuScroll, { passive: true, capture: true });
    floatingMenuListenersAttached = true;
}

function releaseFloatingMenuListenersIfIdle() {
    if (state.sourceMenuOpen || state.qualityMenuOpen) {
        return;
    }
    if (!floatingMenuListenersAttached) {
        return;
    }
    window.removeEventListener("resize", handleFloatingMenuResize);
    window.removeEventListener("scroll", handleFloatingMenuScroll, true);
    floatingMenuListenersAttached = false;
}

state.currentGradient = getComputedStyle(document.documentElement)
    .getPropertyValue("--bg-gradient")
    .trim();

function setGlobalThemeProperty(name, value) {
    if (typeof name !== "string") {
        return;
    }
    document.documentElement.style.setProperty(name, value);
    if (document.body) {
        document.body.style.setProperty(name, value);
    }
}

function removeGlobalThemeProperty(name) {
    if (typeof name !== "string") {
        return;
    }
    document.documentElement.style.removeProperty(name);
    if (document.body) {
        document.body.style.removeProperty(name);
    }
}

if (state.currentGradient) {
    setGlobalThemeProperty("--bg-gradient-next", state.currentGradient);
}

function captureThemeDefaults() {
    if (state.themeDefaultsCaptured) {
        return;
    }

    const initialIsDark = document.body.classList.contains("dark-mode");
    document.body.classList.remove("dark-mode");

    const oldBg = document.documentElement.style.getPropertyValue("--bg-gradient");
    const oldPrimary = document.documentElement.style.getPropertyValue("--primary-color");
    const oldPrimaryDark = document.documentElement.style.getPropertyValue("--primary-color-dark");
    
    document.documentElement.style.removeProperty("--bg-gradient");
    document.documentElement.style.removeProperty("--primary-color");
    document.documentElement.style.removeProperty("--primary-color-dark");

    const lightStyles = getComputedStyle(document.body);
    themeDefaults.light.gradient = lightStyles.getPropertyValue("--bg-gradient").trim();
    themeDefaults.light.primaryColor = lightStyles.getPropertyValue("--primary-color").trim();
    themeDefaults.light.primaryColorDark = lightStyles.getPropertyValue("--primary-color-dark").trim();

    document.body.classList.add("dark-mode");
    const darkStyles = getComputedStyle(document.body);
    themeDefaults.dark.gradient = darkStyles.getPropertyValue("--bg-gradient").trim();
    themeDefaults.dark.primaryColor = darkStyles.getPropertyValue("--primary-color").trim();
    themeDefaults.dark.primaryColorDark = darkStyles.getPropertyValue("--primary-color-dark").trim();

    if (!initialIsDark) {
        document.body.classList.remove("dark-mode");
    }

    if (oldBg) document.documentElement.style.setProperty("--bg-gradient", oldBg);
    if (oldPrimary) document.documentElement.style.setProperty("--primary-color", oldPrimary);
    if (oldPrimaryDark) document.documentElement.style.setProperty("--primary-color-dark", oldPrimaryDark);

    state.themeDefaultsCaptured = true;
}

function applyThemeTokens(tokens) {
    if (!tokens) return;
    if (tokens.primaryColor) {
        setGlobalThemeProperty("--primary-color", tokens.primaryColor);
    }
    if (tokens.primaryColorDark) {
        setGlobalThemeProperty("--primary-color-dark", tokens.primaryColorDark);
    }
}

function setDocumentGradient(gradient, { immediate = false } = {}) {
    const normalized = (gradient || "").trim();
    const current = (state.currentGradient || "").trim();
    const shouldSkipTransition = immediate || normalized === current;

    if (!dom.backgroundTransitionLayer || !dom.backgroundBaseLayer) {
        if (normalized) {
            setGlobalThemeProperty("--bg-gradient", normalized);
            setGlobalThemeProperty("--bg-gradient-next", normalized);
        } else {
            removeGlobalThemeProperty("--bg-gradient");
            removeGlobalThemeProperty("--bg-gradient-next");
        }
        state.currentGradient = normalized;
        return;
    }

    window.clearTimeout(backgroundTransitionTimer);

    if (shouldSkipTransition) {
        if (normalized) {
            setGlobalThemeProperty("--bg-gradient", normalized);
            setGlobalThemeProperty("--bg-gradient-next", normalized);
        } else {
            removeGlobalThemeProperty("--bg-gradient");
            removeGlobalThemeProperty("--bg-gradient-next");
        }
        document.body.classList.remove("background-transitioning");
        state.currentGradient = normalized;
        return;
    }

    if (normalized) {
        setGlobalThemeProperty("--bg-gradient-next", normalized);
    } else {
        removeGlobalThemeProperty("--bg-gradient-next");
    }

    requestAnimationFrame(() => {
        document.body.classList.add("background-transitioning");
        backgroundTransitionTimer = window.setTimeout(() => {
            if (normalized) {
                setGlobalThemeProperty("--bg-gradient", normalized);
                setGlobalThemeProperty("--bg-gradient-next", normalized);
            } else {
                removeGlobalThemeProperty("--bg-gradient");
                removeGlobalThemeProperty("--bg-gradient-next");
            }
            document.body.classList.remove("background-transitioning");
            state.currentGradient = normalized;
        }, BACKGROUND_TRANSITION_DURATION);
    });
}

function applyDynamicGradient(options = {}) {
    if (!state.themeDefaultsCaptured) {
        captureThemeDefaults();
    }
    const isDark = document.body.classList.contains("dark-mode");
    const mode = isDark ? "dark" : "light";
    const defaults = themeDefaults[mode];

    let targetGradient = defaults.gradient || "";
    applyThemeTokens(defaults);

    const palette = state.dynamicPalette;
    if (palette && palette.gradients) {
        const gradients = palette.gradients;
        let gradientMode = mode;
        let gradientInfo = gradients[gradientMode] || null;

        if (!gradientInfo) {
            const fallbackModes = gradientMode === "dark" ? ["light"] : ["dark"];
            for (const candidate of fallbackModes) {
                if (gradients[candidate]) {
                    gradientMode = candidate;
                    gradientInfo = gradients[candidate];
                    break;
                }
            }
            if (!gradientInfo) {
                const availableModes = Object.keys(gradients);
                if (availableModes.length) {
                    const candidate = availableModes[0];
                    gradientMode = candidate;
                    gradientInfo = gradients[candidate];
                }
            }
        }

        if (gradientInfo && gradientInfo.gradient) {
            targetGradient = gradientInfo.gradient;
        }

        if (palette.tokens) {
            const tokens = palette.tokens[gradientMode] || palette.tokens[mode];
            if (tokens) {
                applyThemeTokens(tokens);
            }
        }
    }

    setDocumentGradient(targetGradient, options);
}

function queueDefaultPalette(options = {}) {
    window.clearTimeout(pendingPaletteTimer);
    pendingPaletteTimer = null;
    cancelDeferredPaletteUpdate();
    state.pendingPaletteData = null;
    state.pendingPaletteImage = null;
    state.pendingPaletteImmediate = Boolean(options.immediate);
    state.pendingPaletteReady = true;
    attemptPaletteApplication();
}

function resetDynamicBackground(options = {}) {
    paletteRequestId += 1;
    cancelDeferredPaletteUpdate();
    if (paletteAbortController) {
        paletteAbortController.abort();
        paletteAbortController = null;
    }
    state.dynamicPalette = null;
    state.currentPaletteImage = null;
    queueDefaultPalette(options);
}

function queuePaletteApplication(palette, imageUrl, options = {}) {
    window.clearTimeout(pendingPaletteTimer);
    pendingPaletteTimer = null;
    state.pendingPaletteData = palette || null;
    state.pendingPaletteImage = imageUrl || null;
    state.pendingPaletteImmediate = Boolean(options.immediate);
    state.pendingPaletteReady = true;
    attemptPaletteApplication();
}

function cancelDeferredPaletteUpdate() {
    if (deferredPaletteHandle === null) {
        return;
    }
    if (deferredPaletteType === "idle" && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(deferredPaletteHandle);
    } else {
        window.clearTimeout(deferredPaletteHandle);
    }
    deferredPaletteHandle = null;
    deferredPaletteType = "";
    deferredPaletteUrl = null;
}

function scheduleDeferredPaletteUpdate(imageUrl, options = {}) {
    const immediate = Boolean(options.immediate);
    if (!imageUrl) {
        cancelDeferredPaletteUpdate();
        if (immediate) {
            resetDynamicBackground();
        }
        return;
    }

    if (immediate) {
        cancelDeferredPaletteUpdate();
        updateDynamicBackground(imageUrl);
        return;
    }

    if (deferredPaletteHandle !== null) {
        if (deferredPaletteType === "idle" && typeof window.cancelIdleCallback === "function") {
            window.cancelIdleCallback(deferredPaletteHandle);
        } else {
            window.clearTimeout(deferredPaletteHandle);
        }
    }

    deferredPaletteUrl = imageUrl;
    const runner = () => {
        deferredPaletteHandle = null;
        deferredPaletteType = "";
        const targetUrl = deferredPaletteUrl;
        deferredPaletteUrl = null;
        if (targetUrl) {
            updateDynamicBackground(targetUrl);
        }
    };

    if (typeof window.requestIdleCallback === "function") {
        deferredPaletteType = "idle";
        deferredPaletteHandle = window.requestIdleCallback(runner, { timeout: 800 });
    } else {
        deferredPaletteType = "timeout";
        deferredPaletteHandle = window.setTimeout(runner, 120);
    }
}

function attemptPaletteApplication() {
    if (!state.pendingPaletteReady || !state.audioReadyForPalette) {
        return;
    }

    const palette = state.pendingPaletteData || null;
    const imageUrl = state.pendingPaletteImage || null;
    const immediate = state.pendingPaletteImmediate;

    state.pendingPaletteData = null;
    state.pendingPaletteImage = null;
    state.pendingPaletteImmediate = false;
    state.pendingPaletteReady = false;

    const apply = () => {
        pendingPaletteTimer = null;
        state.dynamicPalette = palette;
        state.currentPaletteImage = imageUrl;
        applyDynamicGradient({ immediate: false });
    };

    if (immediate) {
        pendingPaletteTimer = null;
        state.dynamicPalette = palette;
        state.currentPaletteImage = imageUrl;
        applyDynamicGradient({ immediate: true });
        return;
    }

    pendingPaletteTimer = window.setTimeout(apply, PALETTE_APPLY_DELAY);
}

function showAlbumCoverPlaceholder() {
    dom.albumCover.innerHTML = PLACEHOLDER_HTML;
    dom.albumCover.classList.remove("loading");
    state.currentArtworkUrl = toAbsoluteUrl('/favicon.png');
    queueDefaultPalette();
    if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA === 'function') {
        window.__SOLARA_UPDATE_MEDIA_METADATA();
    }
}

function setAlbumCoverImage(url) {
    const safeUrl = toAbsoluteUrl(preferHttpsUrl(url));
    state.currentArtworkUrl = safeUrl;
    dom.albumCover.innerHTML = `<img src="${safeUrl}" alt="专辑封面">`;
    dom.albumCover.classList.remove("loading");
    if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA === 'function') {
        window.__SOLARA_UPDATE_MEDIA_METADATA();
    }
}

// --- 客户端调色板提取核心算法 (从 palette.ts 移植) ---
const PALETTE_MAX_DIMENSION = 96;
const PALETTE_TARGET_SAMPLE_COUNT = 2400;

function paletteClamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function paletteComponentToHex(value) {
    const clamped = paletteClamp(Math.round(value), 0, 255);
    return clamped.toString(16).padStart(2, "0");
}

function paletteRgbToHex({ r, g, b }) {
    return `#${paletteComponentToHex(r)}${paletteComponentToHex(g)}${paletteComponentToHex(b)}`;
}

function paletteRgbToHsl(r, g, b) {
    const rNorm = paletteClamp(r / 255, 0, 1);
    const gNorm = paletteClamp(g / 255, 0, 1);
    const bNorm = paletteClamp(b / 255, 0, 1);

    const max = Math.max(rNorm, gNorm, bNorm);
    const min = Math.min(rNorm, gNorm, bNorm);
    const delta = max - min;

    let h = 0;
    if (delta !== 0) {
        if (max === rNorm) {
            h = ((gNorm - bNorm) / delta) % 6;
        } else if (max === gNorm) {
            h = (bNorm - rNorm) / delta + 2;
        } else {
            h = (rNorm - gNorm) / delta + 4;
        }
        h *= 60;
        if (h < 0) {
            h += 360;
        }
    }

    const l = (max + min) / 2;
    const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));

    return { h, s, l };
}

function paletteHueToRgb(p, q, t) {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
}

function paletteHslToRgb(h, s, l) {
    const saturation = paletteClamp(s, 0, 1);
    const lightness = paletteClamp(l, 0, 1);

    const normalizedHue = ((h % 360) + 360) % 360 / 360;

    if (saturation === 0) {
        const value = lightness * 255;
        return { r: value, g: value, b: value };
    }

    const q = lightness < 0.5
        ? lightness * (1 + saturation)
        : lightness + saturation - lightness * saturation;
    const p = 2 * lightness - q;

    const r = paletteHueToRgb(p, q, normalizedHue + 1 / 3) * 255;
    const g = paletteHueToRgb(p, q, normalizedHue) * 255;
    const b = paletteHueToRgb(p, q, normalizedHue - 1 / 3) * 255;

    return { r, g, b };
}

function paletteHslToHex(color) {
    const rgb = paletteHslToRgb(color.h, color.s, color.l);
    return paletteRgbToHex(rgb);
}

function paletteRelativeLuminance(r, g, b) {
    const normalize = (value) => {
        const channel = paletteClamp(value / 255, 0, 1);
        return channel <= 0.03928
            ? channel / 12.92
            : Math.pow((channel + 0.055) / 1.055, 2.4);
    };

    const rLin = normalize(r);
    const gLin = normalize(g);
    const bLin = normalize(b);

    return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

function palettePickContrastColor(color) {
    const luminance = paletteRelativeLuminance(color.r, color.g, color.b);
    return luminance > 0.45 ? "#1f2937" : "#f8fafc";
}

function paletteAdjustSaturation(base, factor, offset = 0) {
    return paletteClamp(base * factor + offset, 0, 1);
}

function paletteAdjustLightness(base, offset, factor = 1) {
    return paletteClamp(base * factor + offset, 0, 1);
}

function analyzeImageDataColors(imageData) {
    const { data } = imageData;
    const totalPixels = data.length / 4;
    const step = Math.max(1, Math.floor(totalPixels / PALETTE_TARGET_SAMPLE_COUNT));

    let totalR = 0;
    let totalG = 0;
    let totalB = 0;
    let count = 0;

    let accent = null;

    for (let index = 0; index < data.length; index += step * 4) {
        const alpha = data[index + 3];
        if (alpha < 48) {
            continue;
        }

        const r = data[index];
        const g = data[index + 1];
        const b = data[index + 2];

        totalR += r;
        totalG += g;
        totalB += b;
        count++;

        const hsl = paletteRgbToHsl(r, g, b);
        const vibrance = hsl.s;
        const balance = 1 - Math.abs(hsl.l - 0.5);
        const score = vibrance * 0.65 + balance * 0.35;

        if (!accent || score > accent.score) {
            accent = { color: hsl, score };
        }
    }

    if (count === 0) {
        throw new Error("No opaque pixels available for analysis");
    }

    const averageR = totalR / count;
    const averageG = totalG / count;
    const averageB = totalB / count;
    const average = paletteRgbToHsl(averageR, averageG, averageB);

    const accentColor = accent ? accent.color : average;

    return {
        average,
        accent: accentColor,
    };
}

function buildPaletteFromAccent(accent, average) {
    const lightColors = [
        paletteHslToHex({ h: accent.h, s: paletteAdjustSaturation(accent.s, 0.4, 0.08), l: paletteAdjustLightness(accent.l, 0.42, 0.52) }),
        paletteHslToHex({ h: accent.h, s: paletteAdjustSaturation(accent.s, 0.52, 0.05), l: paletteAdjustLightness(accent.l, 0.26, 0.62) }),
        paletteHslToHex({ h: accent.h, s: paletteAdjustSaturation(accent.s, 0.65), l: paletteAdjustLightness(accent.l, 0.12, 0.72) }),
    ];

    const darkColors = [
        paletteHslToHex({ h: accent.h, s: paletteAdjustSaturation(accent.s, 0.55, 0.04), l: paletteAdjustLightness(accent.l, 0.14, 0.38) }),
        paletteHslToHex({ h: accent.h, s: paletteAdjustSaturation(accent.s, 0.62, 0.02), l: paletteAdjustLightness(accent.l, 0.04, 0.3) }),
        paletteHslToHex({ h: accent.h, s: paletteAdjustSaturation(accent.s, 0.72), l: paletteAdjustLightness(accent.l, -0.04, 0.22) }),
    ];

    const accentRgb = paletteHslToRgb(accent.h, accent.s, accent.l);

    return {
        source: "client",
        baseColor: paletteHslToHex(accent),
        averageColor: paletteHslToHex(average),
        accentColor: paletteHslToHex(accent),
        contrastColor: palettePickContrastColor(accentRgb),
        gradients: {
            light: {
                colors: lightColors,
                gradient: `linear-gradient(140deg, ${lightColors[0]} 0%, ${lightColors[1]} 45%, ${lightColors[2]} 100%)`,
            },
            dark: {
                colors: darkColors,
                gradient: `linear-gradient(135deg, ${darkColors[0]} 0%, ${darkColors[1]} 55%, ${darkColors[2]} 100%)`,
            },
        },
        tokens: {
            light: {
                primaryColor: paletteHslToHex({ h: accent.h, s: paletteAdjustSaturation(accent.s, 0.6, 0.06), l: paletteAdjustLightness(accent.l, 0.22, 0.6) }),
                primaryColorDark: paletteHslToHex({ h: accent.h, s: paletteAdjustSaturation(accent.s, 0.72, 0.02), l: paletteAdjustLightness(accent.l, 0.06, 0.52) }),
            },
            dark: {
                primaryColor: paletteHslToHex({ h: accent.h, s: paletteAdjustSaturation(accent.s, 0.58, 0.04), l: paletteAdjustLightness(accent.l, 0.16, 0.42) }),
                primaryColorDark: paletteHslToHex({ h: accent.h, s: paletteAdjustSaturation(accent.s, 0.68), l: paletteAdjustLightness(accent.l, 0.02, 0.32) }),
            },
        },
    };
}

async function extractPaletteFromCanvas(imageUrl) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                
                const maxSide = Math.max(img.width, img.height);
                const scale = PALETTE_MAX_DIMENSION / maxSide;
                const w = Math.max(1, Math.round(img.width * scale));
                const h = Math.max(1, Math.round(img.height * scale));
                
                canvas.width = w;
                canvas.height = h;
                ctx.drawImage(img, 0, 0, w, h);
                
                const imageData = ctx.getImageData(0, 0, w, h);
                const analyzed = analyzeImageDataColors(imageData);
                const palette = buildPaletteFromAccent(analyzed.accent, analyzed.average);
                palette.source = imageUrl;
                
                resolve(palette);
            } catch (err) {
                reject(err);
            }
        };
        img.onerror = () => reject(new Error("Failed to load image for canvas analysis"));
        img.src = imageUrl;
    });
}

loadStoredPalettes();

async function fetchPaletteData(imageUrl, signal) {
    if (paletteCache.has(imageUrl)) {
        const cached = paletteCache.get(imageUrl);
        paletteCache.delete(imageUrl);
        paletteCache.set(imageUrl, cached);
        return cached;
    }

    const response = await fetch(`/palette?image=${encodeURIComponent(imageUrl)}`, { signal });
    const raw = await response.text();
    let payload = null;
    try {
        payload = raw ? JSON.parse(raw) : null;
    } catch (parseError) {
        console.warn("解析调色板响应失败:", parseError);
    }

    if (!response.ok) {
        const detail = payload && payload.error ? ` (${payload.error})` : "";
        throw new Error(`Palette request failed: ${response.status}${detail}`);
    }

    if (payload === null) {
        throw new Error("Palette response missing body");
    }

    const data = payload;
    if (paletteCache.has(imageUrl)) {
        paletteCache.delete(imageUrl);
    }
    paletteCache.set(imageUrl, data);
    persistPaletteCache();
    return data;
}

async function updateDynamicBackground(imageUrl) {
    paletteRequestId += 1;
    const requestId = paletteRequestId;

    if (!imageUrl) {
        resetDynamicBackground();
        return;
    }

    debugLog(`动态背景: 更新至新的图片 ${imageUrl}`);

    if (paletteAbortController) {
        paletteAbortController.abort();
        paletteAbortController = null;
    }

    if (paletteCache.has(imageUrl)) {
        const cached = paletteCache.get(imageUrl);
        paletteCache.delete(imageUrl);
        paletteCache.set(imageUrl, cached);
        queuePaletteApplication(cached, imageUrl);
        debugLog("[本地缓存] 动态背景提取成功");
        console.log(`[Palette CACHE] Loaded colors from local cache: ${imageUrl}`);
        return;
    }

    if (state.currentPaletteImage === imageUrl && state.dynamicPalette) {
        queuePaletteApplication(state.dynamicPalette, imageUrl);
        debugLog("[内存复用] 动态背景提取成功");
        return;
    }

    let controller = null;
    try {
        if (paletteAbortController) {
            paletteAbortController.abort();
        }

        controller = new AbortController();
        paletteAbortController = controller;

        const palette = await fetchPaletteData(imageUrl, controller.signal);
        if (requestId !== paletteRequestId) {
            return;
        }
        queuePaletteApplication(palette, imageUrl);
        debugLog("[后端解析] 动态背景提取成功");
        console.log(`[Palette BACKEND] Successfully extracted colors using Backend API: ${imageUrl}`);
    } catch (error) {
        if (error?.name === "AbortError") {
            return;
        }

        console.warn(`[Palette ERROR] Backend extraction failed:`, error);
        debugLog("[后端解析] 失败，尝试前端降级");

        try {
            // 降级方案：使用客户端 Canvas 提取 (支持 PNG/WebP 且绕过服务器解码限制)
            console.log(`[Palette FALLBACK] Attempting extraction using Frontend Canvas API...`);
            const clientPalette = await extractPaletteFromCanvas(imageUrl);
            if (requestId !== paletteRequestId) {
                return;
            }

            // 提取成功后存入缓存，下次可直接使用
            if (paletteCache.has(imageUrl)) {
                paletteCache.delete(imageUrl);
            }
            paletteCache.set(imageUrl, clientPalette);
            persistPaletteCache();

            queuePaletteApplication(clientPalette, imageUrl);
            debugLog("[前端降级] 动态背景提取成功");
            console.log(`[Palette FRONTEND] Successfully extracted colors using Frontend Canvas API: ${imageUrl}`);
        } catch (fallbackError) {
            console.warn("客户端降级提取也失败了:", fallbackError);
            debugLog(`[前端降级] 失败: 使用默认背景`);
            if (requestId === paletteRequestId) {
                resetDynamicBackground();
            }
        }
    } finally {
        if (controller && paletteAbortController === controller) {
            paletteAbortController = null;
        }
    }
}

function savePlayerState(options = {}) {
    const { skipRemote = false } = options;
    safeSetLocalStorage("playlistSongs", JSON.stringify(state.playlistSongs), { skipRemote });
    safeSetLocalStorage("currentTrackIndex", String(state.currentTrackIndex), { skipRemote });
    safeSetLocalStorage("playMode", state.playMode, { skipRemote });
    safeSetLocalStorage("playbackQuality", state.playbackQuality, { skipRemote });
    safeSetLocalStorage("playerVolume", String(state.volume), { skipRemote });
    safeSetLocalStorage("currentPlaylist", state.currentPlaylist, { skipRemote });
    safeSetLocalStorage("currentList", state.currentList, { skipRemote });
    if (state.currentSong) {
        safeSetLocalStorage("currentSong", JSON.stringify(state.currentSong), { skipRemote });
    } else {
        safeSetLocalStorage("currentSong", "", { skipRemote });
    }
    safeSetLocalStorage("currentPlaybackTime", String(state.currentPlaybackTime || 0), { skipRemote });
}

function saveFavoriteState(options = {}) {
    const { skipRemote = false } = options;
    safeSetLocalStorage("favoriteSongs", JSON.stringify(state.favoriteSongs), { skipRemote });
    safeSetLocalStorage("currentFavoriteIndex", String(state.currentFavoriteIndex), { skipRemote });
    safeSetLocalStorage("favoritePlayMode", state.favoritePlayMode, { skipRemote });
    safeSetLocalStorage("favoritePlaybackTime", String(state.favoritePlaybackTime || 0), { skipRemote });
}

// 调试日志函数
function debugLog(message) {
    console.log(`[DEBUG] ${message}`);
    if (state.debugMode) {
        const debugInfo = dom.debugInfo;
        const entry = document.createElement("div");
        entry.textContent = `${new Date().toLocaleTimeString()}: ${message}`;
        debugInfo.appendChild(entry);

        while (debugInfo.childNodes.length > 50) {
            debugInfo.removeChild(debugInfo.firstChild);
        }

        debugInfo.classList.add("show");
        debugInfo.scrollTop = debugInfo.scrollHeight;
    }
}

// 启用调试模式（按Ctrl+D）
document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.key === "d") {
        e.preventDefault();
        state.debugMode = !state.debugMode;
        if (state.debugMode) {
            dom.debugInfo.classList.add("show");
            debugLog("调试模式已启用");
        } else {
            dom.debugInfo.classList.remove("show");
        }
    }
});

// 新增：切换搜索模式
function toggleSearchMode(enable) {
    state.isSearchMode = enable;
    if (enable) {
        dom.container.classList.add("search-mode");
        debugLog("进入搜索模式");
    } else {
        dom.container.classList.remove("search-mode");
        debugLog("退出搜索模式");
    }
}

// 新增：显示搜索结果
function showSearchResults(options = {}) {
    const { restore = false } = options;
    toggleSearchMode(true);
    if (state.sourceMenuOpen) {
        scheduleSourceMenuPositionUpdate();
    }
    if (state.qualityMenuOpen) {
        schedulePlayerQualityMenuPositionUpdate();
    }
    if (restore) {
        restoreSearchResultsList();
    }
}

// 新增：隐藏搜索结果 - 优化立即收起
function hideSearchResults() {
    toggleSearchMode(false);
    if (state.sourceMenuOpen) {
        scheduleSourceMenuPositionUpdate();
    }
    if (state.qualityMenuOpen) {
        schedulePlayerQualityMenuPositionUpdate();
    }
    // 立即清空搜索结果内容
    const container = dom.searchResultsList || dom.searchResults;
    if (container) {
        container.innerHTML = "";
    }
    state.renderedSearchCount = 0;
    resetSelectedSearchResults();
    closeImportSelectedMenu();
}

function createSearchStateSnapshot() {
    return {
        keyword: typeof state.searchKeyword === "string" ? state.searchKeyword : "",
        source: normalizeSource(state.searchSource),
        page: Number.isInteger(state.searchPage) && state.searchPage > 0 ? state.searchPage : 1,
        hasMore: Boolean(state.hasMoreResults),
        results: cloneSearchResults(state.searchResults),
    };
}

function persistLastSearchState() {
    const snapshot = createSearchStateSnapshot();
    if (!snapshot.keyword) {
        lastSearchStateCache = null;
        safeRemoveLocalStorage(LAST_SEARCH_STATE_STORAGE_KEY);
        return;
    }
    lastSearchStateCache = { ...snapshot, results: cloneSearchResults(snapshot.results) };
    safeSetLocalStorage(LAST_SEARCH_STATE_STORAGE_KEY, JSON.stringify(snapshot));
}

function restoreStateFromSnapshot(snapshot) {
    const sanitized = sanitizeStoredSearchState(snapshot, state.searchSource || SOURCE_OPTIONS[0].value);
    if (!sanitized || !sanitized.keyword) {
        return false;
    }
    state.searchKeyword = sanitized.keyword;
    state.searchSource = sanitized.source;
    state.searchPage = sanitized.page;
    state.hasMoreResults = sanitized.hasMore;
    state.searchResults = cloneSearchResults(sanitized.results);
    lastSearchStateCache = { ...sanitized, results: cloneSearchResults(sanitized.results) };
    safeSetLocalStorage("searchSource", state.searchSource);
    updateSourceLabel();
    buildSourceMenu();
    return true;
}

function restoreSearchResultsList() {
    const container = dom.searchResultsList || dom.searchResults;
    if (!container) {
        return;
    }
    if (container.childElementCount > 0) {
        return;
    }
    const results = Array.isArray(state.searchResults) ? state.searchResults : [];
    state.renderedSearchCount = 0;
    displaySearchResults(results, {
        reset: true,
        totalCount: results.length,
    });
}

function handleSearchInputFocus() {
    if (!dom.searchInput) {
        return;
    }

    const currentValue = dom.searchInput.value.trim();
    if (currentValue && state.searchKeyword && currentValue !== state.searchKeyword) {
        return;
    }

    const hasKeyword = typeof state.searchKeyword === "string" && state.searchKeyword.length > 0;
    const hasResults = Array.isArray(state.searchResults) && state.searchResults.length > 0;

    if (!hasKeyword || !hasResults) {
        const restored = restoreStateFromSnapshot(lastSearchStateCache);
        if (!restored) {
            return;
        }
    }

    if (!dom.searchInput.value.trim()) {
        dom.searchInput.value = state.searchKeyword;
        window.requestAnimationFrame(() => {
            try {
                dom.searchInput.select();
            } catch (error) {
                console.warn("选择搜索文本失败", error);
            }
        });
    }

    showSearchResults({ restore: true });
}

const playModeTexts = {
    "list": "列表循环",
    "single": "单曲循环",
    "random": "随机播放"
};

const playModeIcons = {
    "list": "fa-repeat",
    "single": "fa-redo",
    "random": "fa-shuffle"
};

function getActivePlayMode() {
    return state.currentList === "favorite" ? state.favoritePlayMode : state.playMode;
}

function getLastNonRandomMode() {
    if (state.currentList === "favorite") {
        return state.favoriteLastNonRandomMode || "list";
    }
    return state.playlistLastNonRandomMode || "list";
}

function rememberLastNonRandomMode() {
    const currentMode = getActivePlayMode();
    if (currentMode === "random") {
        return;
    }
    const mode = currentMode || "list";
    if (state.currentList === "favorite") {
        state.favoriteLastNonRandomMode = mode;
    } else {
        state.playlistLastNonRandomMode = mode;
    }
}

function updateShuffleButtonUI() {
    const button = dom.shuffleToggleBtn;
    if (!button) {
        return;
    }
    const mode = getActivePlayMode();
    const isRandom = mode === "random";
    button.setAttribute("aria-pressed", isRandom ? "true" : "false");
    const iconClass = isRandom ? "shuffle-icon shuffle-icon--on" : "shuffle-icon shuffle-icon--off";
    button.innerHTML = `<i class="fas fa-shuffle ${iconClass}"></i>`;
    const label = isRandom ? "关闭随机播放" : "开启随机播放";
    button.title = label;
    button.setAttribute("aria-label", label);
}

function updatePlayModeUI() {
    const mode = getActivePlayMode();
    if (dom.playModeBtn) {
        dom.playModeBtn.innerHTML = `<i class="fas ${playModeIcons[mode] || playModeIcons.list}"></i>`;
        dom.playModeBtn.title = `播放模式: ${playModeTexts[mode] || playModeTexts.list}`;
    }
    updateShuffleButtonUI();
}

function setPlayMode(mode, { announce = true } = {}) {
    const validModes = ["list", "single", "random"];
    if (!validModes.includes(mode)) {
        return getActivePlayMode();
    }
    const isFavoriteList = state.currentList === "favorite";
    const key = isFavoriteList ? "favoritePlayMode" : "playMode";
    const previousMode = state[key];
    if (previousMode === mode) {
        updatePlayModeUI();
        return mode;
    }

    state[key] = mode;
    if (mode !== "random") {
        if (isFavoriteList) {
            state.favoriteLastNonRandomMode = mode;
        } else {
            state.playlistLastNonRandomMode = mode;
        }
    }

    if (isFavoriteList) {
        saveFavoriteState();
    } else {
        savePlayerState();
    }

    updatePlayModeUI();

    if (announce) {
        const modeText = playModeTexts[mode] || playModeTexts.list;
        showNotification(`播放模式: ${modeText}`);
        debugLog(`播放模式切换为: ${mode} (列表: ${state.currentList})`);
    }

    return mode;
}

// 新增：播放模式切换
function togglePlayMode() {
    const modes = isMobileView ? ["list", "single", "random"] : ["list", "single"];
    const currentMode = getActivePlayMode();
    let currentIndex = modes.indexOf(currentMode);
    if (currentIndex === -1) {
        currentIndex = 0;
    }
    const nextIndex = (currentIndex + 1) % modes.length;
    const nextMode = modes[nextIndex];
    if (nextMode === "random") {
        rememberLastNonRandomMode();
    }
    setPlayMode(nextMode);
}

function toggleShuffleMode() {
    const currentMode = getActivePlayMode();
    if (currentMode === "random") {
        const fallback = getLastNonRandomMode();
        setPlayMode(fallback);
        return;
    }
    rememberLastNonRandomMode();
    setPlayMode("random");
}

function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
        return "00:00";
    }
    const totalSeconds = Math.floor(seconds);
    const minutes = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function updatePlayPauseButton() {
    if (!dom.playPauseBtn) return;
    const isPlaying = ytFallback.active
        ? ytFallback.isPlaying
        : (!dom.audioPlayer.paused && !dom.audioPlayer.ended);
    dom.playPauseBtn.innerHTML = `<i class="fas ${isPlaying ? "fa-pause" : "fa-play"}"></i>`;
    dom.playPauseBtn.title = isPlaying ? "暂停" : "播放";
    if (document.body) {
        document.body.classList.toggle("is-playing", isPlaying);
    }
}

function updateProgressBarBackground(value = Number(dom.progressBar.value), max = Number(dom.progressBar.max)) {
    const duration = Number.isFinite(max) && max > 0 ? max : 0;
    const progressValue = Number.isFinite(value) ? Math.max(value, 0) : 0;
    const percent = duration > 0 ? Math.min(progressValue / duration, 1) * 100 : 0;
    dom.progressBar.style.setProperty("--progress", `${percent}%`);
}

function updateVolumeSliderBackground(volume = dom.audioPlayer.volume) {
    const clamped = Math.min(Math.max(Number.isFinite(volume) ? volume : 0, 0), 1);
    dom.volumeSlider.style.setProperty("--volume-progress", `${clamped * 100}%`);
}

function updateVolumeIcon(volume) {
    if (!dom.volumeIcon) return;
    const clamped = Math.min(Math.max(Number.isFinite(volume) ? volume : 0, 0), 1);
    let icon = "fa-volume-high";
    if (clamped === 0) {
        icon = "fa-volume-xmark";
    } else if (clamped < 0.4) {
        icon = "fa-volume-low";
    }
    dom.volumeIcon.className = `fas ${icon}`;
}

function onAudioVolumeChange() {
    const volume = dom.audioPlayer.volume;
    state.volume = volume;
    dom.volumeSlider.value = volume;
    updateVolumeSliderBackground(volume);
    updateVolumeIcon(volume);
    savePlayerState();
}

function handleVolumeChange(event) {
    const volume = Number.parseFloat(event.target.value);
    const clamped = Number.isFinite(volume) ? Math.min(Math.max(volume, 0), 1) : dom.audioPlayer.volume;
    dom.audioPlayer.volume = clamped;
    if (ytFallback.active && ytFallback.player && typeof ytFallback.player.setVolume === "function") {
        ytFallback.player.setVolume(Math.round(clamped * 100));
    }
    state.volume = clamped;
    updateVolumeSliderBackground(clamped);
    updateVolumeIcon(clamped);
    safeSetLocalStorage("playerVolume", String(clamped));
}

function handleTimeUpdate() {
    const currentTime = dom.audioPlayer.currentTime || 0;
    if (!state.isSeeking) {
        dom.progressBar.value = currentTime;
        dom.currentTimeDisplay.textContent = formatTime(currentTime);
        updateProgressBarBackground(currentTime, Number(dom.progressBar.max));
    }

    syncLyrics();

    if (state.currentList === "favorite") {
        state.favoritePlaybackTime = currentTime;
        if (Math.abs(currentTime - state.favoriteLastSavedPlaybackTime) >= 2) {
            state.favoriteLastSavedPlaybackTime = currentTime;
            safeSetLocalStorage("favoritePlaybackTime", currentTime.toFixed(1));
        }
    } else {
        state.currentPlaybackTime = currentTime;
        if (Math.abs(currentTime - state.lastSavedPlaybackTime) >= 2) {
            state.lastSavedPlaybackTime = currentTime;
            safeSetLocalStorage("currentPlaybackTime", currentTime.toFixed(1));
        }
    }
}

function handleLoadedMetadata() {
    const duration = dom.audioPlayer.duration || 0;
    dom.progressBar.max = duration;
    dom.durationDisplay.textContent = formatTime(duration);
    const storedTime = state.currentList === "favorite"
        ? state.favoritePlaybackTime
        : state.currentPlaybackTime;
    dom.progressBar.value = storedTime;
    dom.currentTimeDisplay.textContent = formatTime(storedTime);
    updateProgressBarBackground(storedTime, duration);

    if (state.pendingSeekTime != null) {
        setAudioCurrentTime(state.pendingSeekTime);
        state.pendingSeekTime = null;
    }
}

function setAudioCurrentTime(time) {
    if (!Number.isFinite(time)) return;
    const duration = ytFallback.active
        ? (ytFallback.getDuration() || Number(dom.progressBar.max) || 0)
        : (dom.audioPlayer.duration || Number(dom.progressBar.max) || 0);
    const clamped = duration > 0 ? Math.min(Math.max(time, 0), duration) : Math.max(time, 0);
    try {
        if (ytFallback.active) {
            ytFallback.seekTo(clamped);
        } else {
            dom.audioPlayer.currentTime = clamped;
        }
    } catch (error) {
        console.warn("设置播放进度失败", error);
    }
    dom.progressBar.value = clamped;
    dom.currentTimeDisplay.textContent = formatTime(clamped);
    updateProgressBarBackground(clamped, duration);
    if (state.currentList === "favorite") {
        state.favoritePlaybackTime = clamped;
    } else {
        state.currentPlaybackTime = clamped;
    }
}

function handleProgressInput() {
    state.isSeeking = true;
    const value = Number(dom.progressBar.value);
    dom.currentTimeDisplay.textContent = formatTime(value);
    updateProgressBarBackground(value, Number(dom.progressBar.max));
}

function handleProgressChange() {
    const value = Number(dom.progressBar.value);
    state.isSeeking = false;
    seekAudio(value);
}

function seekAudio(value) {
    if (!Number.isFinite(value)) return;
    setAudioCurrentTime(value);
    if (state.currentList === "favorite") {
        state.favoriteLastSavedPlaybackTime = state.favoritePlaybackTime;
        safeSetLocalStorage("favoritePlaybackTime", state.favoritePlaybackTime.toFixed(1));
    } else {
        state.lastSavedPlaybackTime = state.currentPlaybackTime;
        safeSetLocalStorage("currentPlaybackTime", state.currentPlaybackTime.toFixed(1));
    }
}

async function performManualSync() {
    const btn = document.getElementById("manualSyncBtn");
    if (btn) btn.disabled = true;
    showNotification("正在同步云端数据...");
    try {
        await syncDataToCloud();
        showNotification("同步成功", "success");
    } catch (e) {
        showNotification("同步失败", "error");
    } finally {
        if (btn) btn.disabled = false;
    }
}

async function togglePlayPause() {
    if (!state.currentSong) {
        if (state.playlistSongs.length > 0) {
            const targetIndex = state.currentTrackIndex >= 0 && state.currentTrackIndex < state.playlistSongs.length
                ? state.currentTrackIndex
                : 0;
            await playPlaylistSong(targetIndex);
        } else {
            showNotification("播放列表为空，请先添加歌曲", "error");
        }
        return;
    }

    if (ytFallback.active) {
        ytFallback.togglePlayPause();
        return;
    }

    if (!dom.audioPlayer.src) {
        try {
            await playSong(state.currentSong, {
                autoplay: true,
                startTime: state.currentPlaybackTime,
                preserveProgress: true,
            });
        } catch (error) {
            console.error("恢复播放失败:", error);
            showNotification("播放失败，请稍后重试", "error");
        }
        return;
    }

    if (dom.audioPlayer.paused) {
        const playPromise = dom.audioPlayer.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.error("播放失败:", error);
                showNotification("播放失败，请检查网络连接", "error");
            });
        }
    } else {
        dom.audioPlayer.pause();
    }
}

function buildSourceMenu() {
    if (!dom.sourceMenu) return;
    const optionsHtml = SOURCE_OPTIONS.map(option => {
        const isActive = option.value === state.searchSource;
        return `
            <div class="source-option${isActive ? " active" : ""}" data-source="${option.value}" role="option" aria-selected="${isActive}">
                <span>${option.label}</span>
                ${isActive ? '<i class="fas fa-check" aria-hidden="true"></i>' : ""}
            </div>
        `;
    }).join("");
    dom.sourceMenu.innerHTML = optionsHtml;
    if (state.sourceMenuOpen) {
        scheduleSourceMenuPositionUpdate();
    }
}

function updateSourceLabel() {
    const option = SOURCE_OPTIONS.find(item => item.value === state.searchSource) || SOURCE_OPTIONS[0];
    if (!option || !dom.sourceSelectLabel || !dom.sourceSelectButton) return;
    dom.sourceSelectLabel.textContent = option.label;
    dom.sourceSelectButton.dataset.source = option.value;
    dom.sourceSelectButton.setAttribute("aria-expanded", state.sourceMenuOpen ? "true" : "false");
    dom.sourceSelectButton.setAttribute("aria-label", `当前音源：${option.label}，点击切换音源`);
    dom.sourceSelectButton.setAttribute("title", `音源：${option.label}`);
}

function updateSourceMenuPosition() {
    if (!state.sourceMenuOpen || !dom.sourceMenu || !dom.sourceSelectButton) return;

    const menu = dom.sourceMenu;
    const button = dom.sourceSelectButton;
    const spacing = 10;
    const buttonWidth = Math.ceil(button.getBoundingClientRect().width);
    const effectiveWidth = Math.max(buttonWidth, 140);

    menu.style.left = "0px";
    menu.style.width = `${effectiveWidth}px`;
    menu.style.minWidth = `${effectiveWidth}px`;
    menu.style.maxWidth = `${effectiveWidth}px`;

    const menuHeight = Math.max(menu.scrollHeight, 0);
    const buttonRect = button.getBoundingClientRect();
    const viewportHeight = Math.max(window.innerHeight || 0, document.documentElement.clientHeight || 0);
    const spaceBelow = Math.max(viewportHeight - buttonRect.bottom - spacing, 0);
    const canOpenUpwards = buttonRect.top - spacing - menuHeight >= 0;
    const shouldOpenUpwards = menuHeight > spaceBelow && canOpenUpwards;

    if (shouldOpenUpwards) {
        menu.classList.add("open-upwards");
        menu.classList.remove("open-downwards");
        menu.style.top = "";
        menu.style.bottom = `${button.offsetHeight + spacing}px`;
    } else {
        menu.classList.add("open-downwards");
        menu.classList.remove("open-upwards");
        menu.style.bottom = "";
        menu.style.top = `${button.offsetHeight + spacing}px`;
    }
}

function resetSourceMenuPosition() {
    if (!dom.sourceMenu) return;
    dom.sourceMenu.classList.remove("open-upwards", "open-downwards");
    dom.sourceMenu.style.top = "";
    dom.sourceMenu.style.left = "";
    dom.sourceMenu.style.bottom = "";
    dom.sourceMenu.style.minWidth = "";
    dom.sourceMenu.style.maxWidth = "";
    dom.sourceMenu.style.width = "";
}

function openSourceMenu() {
    if (!dom.sourceMenu || !dom.sourceSelectButton) return;
    state.sourceMenuOpen = true;
    ensureFloatingMenuListeners();
    buildSourceMenu();
    dom.sourceMenu.classList.add("show");
    dom.sourceSelectButton.classList.add("active");
    dom.sourceSelectButton.setAttribute("aria-expanded", "true");
    updateSourceMenuPosition();
    scheduleSourceMenuPositionUpdate();
}

function closeSourceMenu() {
    if (!dom.sourceMenu) return;
    dom.sourceMenu.classList.remove("show");
    dom.sourceSelectButton.classList.remove("active");
    dom.sourceSelectButton.setAttribute("aria-expanded", "false");
    state.sourceMenuOpen = false;
    cancelSourceMenuPositionUpdate();
    resetSourceMenuPosition();
    releaseFloatingMenuListenersIfIdle();
}

function toggleSourceMenu(event) {
    event.preventDefault();
    event.stopPropagation();
    if (state.sourceMenuOpen) {
        closeSourceMenu();
    } else {
        openSourceMenu();
    }
}

function handleSourceSelection(event) {
    const option = event.target.closest(".source-option");
    if (!option) return;
    event.preventDefault();
    event.stopPropagation();
    const { source } = option.dataset;
    if (source) {
        selectSearchSource(source);
    }
}

function selectSearchSource(source) {
    const normalized = normalizeSource(source);
    if (normalized === state.searchSource) {
        closeSourceMenu();
        return;
    }
    state.searchSource = normalized;
    safeSetLocalStorage("searchSource", normalized);
    updateSourceLabel();
    buildSourceMenu();
    closeSourceMenu();
}

function buildQualityMenu() {
    if (!dom.playerQualityMenu) return;
    const optionsHtml = QUALITY_OPTIONS.map(option => {
        const isActive = option.value === state.playbackQuality;
        return `
            <div class="player-quality-option${isActive ? " active" : ""}" data-quality="${option.value}">
                <span>${option.label}</span>
                <small>${option.description}</small>
            </div>
        `;
    }).join("");
    dom.playerQualityMenu.innerHTML = optionsHtml;
    if (state.qualityMenuOpen) {
        schedulePlayerQualityMenuPositionUpdate();
    }
}

function isElementNode(value) {
    return Boolean(value) && typeof value === "object" && value.nodeType === 1;
}

function resolveQualityAnchor(anchor) {
    if (isElementNode(anchor)) {
        return anchor;
    }
    if (isElementNode(dom.qualityToggle)) {
        return dom.qualityToggle;
    }
    if (isElementNode(dom.mobileQualityToggle)) {
        return dom.mobileQualityToggle;
    }
    return null;
}

function setQualityAnchorState(anchor, expanded) {
    if (!isElementNode(anchor)) {
        return;
    }
    anchor.classList.toggle("active", Boolean(expanded));
    if (typeof anchor.setAttribute === "function") {
        anchor.setAttribute("aria-expanded", expanded ? "true" : "false");
    }
}

function getQualityMenuAnchor() {
    if (isElementNode(qualityMenuAnchor) && (!document.body || document.body.contains(qualityMenuAnchor))) {
        return qualityMenuAnchor;
    }
    const fallback = resolveQualityAnchor();
    qualityMenuAnchor = fallback;
    return fallback;
}

function updateQualityLabel() {
    const option = QUALITY_OPTIONS.find(item => item.value === state.playbackQuality) || QUALITY_OPTIONS[0];
    if (!option) return;
    dom.qualityLabel.textContent = option.label;
    dom.qualityToggle.title = `音质: ${option.label} (${option.description})`;
    if (dom.mobileQualityLabel) {
        dom.mobileQualityLabel.textContent = option.label;
    }
    if (dom.mobileQualityToggle) {
        dom.mobileQualityToggle.title = `音质: ${option.label} (${option.description})`;
    }
}

function togglePlayerQualityMenu(event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const anchor = resolveQualityAnchor(event && event.currentTarget ? event.currentTarget : qualityMenuAnchor);
    if (!anchor) {
        return;
    }
    if (state.qualityMenuOpen && qualityMenuAnchor === anchor) {
        closePlayerQualityMenu();
    } else {
        openPlayerQualityMenu(anchor);
    }
}

function updatePlayerQualityMenuPosition() {
    if (!state.qualityMenuOpen || !dom.playerQualityMenu) return;

    const anchor = getQualityMenuAnchor();
    if (!isElementNode(anchor)) {
        return;
    }
    const menu = dom.playerQualityMenu;
    const toggleRect = anchor.getBoundingClientRect();
    const viewportWidth = Math.max(window.innerWidth || 0, document.documentElement.clientWidth || 0);
    const viewportHeight = Math.max(window.innerHeight || 0, document.documentElement.clientHeight || 0);
    const spacing = 10;

    menu.classList.add("floating");

    const targetWidth = Math.max(Math.round(toggleRect.width), 180);
    menu.style.minWidth = `${targetWidth}px`;
    menu.style.maxWidth = `${targetWidth}px`;
    menu.style.width = `${targetWidth}px`;
    menu.style.right = "auto";

    const menuRect = menu.getBoundingClientRect();
    const menuHeight = Math.round(menuRect.height);
    const menuWidth = Math.round(menuRect.width) || targetWidth;

    let top = Math.round(toggleRect.bottom + spacing);
    let openUpwards = false;
    if (top + menuHeight > viewportHeight - spacing) {
        const upwardTop = Math.round(toggleRect.top - spacing - menuHeight);
        if (upwardTop >= spacing) {
            top = upwardTop;
            openUpwards = true;
        } else {
            top = Math.max(spacing, viewportHeight - spacing - menuHeight);
        }
    }

    const isPortraitOrientation = (() => {
        if (typeof window.matchMedia === "function") {
            const portraitQuery = window.matchMedia("(orientation: portrait)");
            if (typeof portraitQuery.matches === "boolean") {
                return portraitQuery.matches;
            }
        }
        return viewportHeight >= viewportWidth;
    })();

    let left;
    if (isMobileView && isPortraitOrientation) {
        left = Math.round(toggleRect.left + (toggleRect.width - menuWidth) / 2);
    } else {
        left = Math.round(toggleRect.right - menuWidth);
    }

    const minLeft = spacing;
    const maxLeft = Math.max(minLeft, viewportWidth - spacing - menuWidth);
    left = Math.min(Math.max(left, minLeft), maxLeft);

    menu.style.top = `${top}px`;
    menu.style.left = `${left}px`;
    menu.classList.toggle("open-upwards", openUpwards);
    menu.classList.toggle("open-downwards", !openUpwards);
}

function resetPlayerQualityMenuPosition() {
    if (!dom.playerQualityMenu) return;
    dom.playerQualityMenu.classList.remove("floating", "open-upwards", "open-downwards");
    dom.playerQualityMenu.style.top = "";
    dom.playerQualityMenu.style.left = "";
    dom.playerQualityMenu.style.right = "";
    dom.playerQualityMenu.style.minWidth = "";
    dom.playerQualityMenu.style.maxWidth = "";
    dom.playerQualityMenu.style.width = "";
}

function openPlayerQualityMenu(anchor) {
    if (!dom.playerQualityMenu) return;
    const targetAnchor = resolveQualityAnchor(anchor);
    if (!targetAnchor) {
        return;
    }
    if (qualityMenuAnchor && qualityMenuAnchor !== targetAnchor) {
        setQualityAnchorState(qualityMenuAnchor, false);
    }
    qualityMenuAnchor = targetAnchor;
    state.qualityMenuOpen = true;
    ensureFloatingMenuListeners();
    const menu = dom.playerQualityMenu;
    setQualityAnchorState(qualityMenuAnchor, true);
    menu.classList.add("floating");
    menu.classList.remove("show");

    runWithoutTransition(menu, () => {
        updatePlayerQualityMenuPosition();
    });

    requestAnimationFrame(() => {
        if (!state.qualityMenuOpen) return;
        menu.classList.add("show");
    });

    schedulePlayerQualityMenuPositionUpdate();
}

function closePlayerQualityMenu() {
    if (!dom.playerQualityMenu) return;
    const menu = dom.playerQualityMenu;
    const wasOpen = state.qualityMenuOpen || menu.classList.contains("show");

    if (!wasOpen) {
        resetPlayerQualityMenuPosition();
        setQualityAnchorState(qualityMenuAnchor, false);
        qualityMenuAnchor = null;
        releaseFloatingMenuListenersIfIdle();
        return;
    }

    const finalizeClose = () => {
        if (finalizeClose._timeout) {
            window.clearTimeout(finalizeClose._timeout);
            finalizeClose._timeout = null;
        }
        menu.removeEventListener("transitionend", handleTransitionEnd);
        if (state.qualityMenuOpen || menu.classList.contains("show")) {
            return;
        }
        resetPlayerQualityMenuPosition();
        releaseFloatingMenuListenersIfIdle();
    };

    const handleTransitionEnd = (event) => {
        if (event.target !== menu) {
            return;
        }
        if (event.propertyName && !["opacity", "transform"].includes(event.propertyName)) {
            return;
        }
        finalizeClose();
    };

    menu.addEventListener("transitionend", handleTransitionEnd);
    finalizeClose._timeout = window.setTimeout(finalizeClose, 250);

    menu.classList.remove("show");
    state.qualityMenuOpen = false;
    cancelPlayerQualityMenuPositionUpdate();
    setQualityAnchorState(qualityMenuAnchor, false);
    qualityMenuAnchor = null;
}

function handlePlayerQualitySelection(event) {
    const option = event.target.closest(".player-quality-option");
    if (!option) return;
    event.preventDefault();
    event.stopPropagation();
    const { quality } = option.dataset;
    if (quality) {
        selectPlaybackQuality(quality);
    }
}

async function selectPlaybackQuality(quality) {
    const normalized = normalizeQuality(quality);
    if (normalized === state.playbackQuality) {
        closePlayerQualityMenu();
        return;
    }

    state.playbackQuality = normalized;
    updateQualityLabel();
    buildQualityMenu();
    savePlayerState();
    closePlayerQualityMenu();

    const option = QUALITY_OPTIONS.find(item => item.value === normalized);
    if (option) {
        showNotification(`音质已切换为 ${option.label} (${option.description})`);
    }

    if (state.currentSong) {
        const success = await reloadCurrentSong();
        if (!success) {
            showNotification("切换音质失败，请稍后重试", "error");
        }
    }
}

async function reloadCurrentSong() {
    if (!state.currentSong) return true;
    const wasPlaying = !dom.audioPlayer.paused;
    const targetTime = dom.audioPlayer.currentTime || state.currentPlaybackTime || 0;
    try {
        await playSong(state.currentSong, {
            autoplay: wasPlaying,
            startTime: targetTime,
            preserveProgress: true,
        });
        if (!wasPlaying) {
            dom.audioPlayer.pause();
            updatePlayPauseButton();
        }
        return true;
    } catch (error) {
        console.error("切换音质失败:", error);
        return false;
    }
}

async function restoreCurrentSongState() {
    if (!state.currentSong) return;
    try {
        await playSong(state.currentSong, {
            autoplay: false,
            startTime: state.currentPlaybackTime,
            preserveProgress: true,
        });
        dom.audioPlayer.pause();
        updatePlayPauseButton();
    } catch (error) {
        console.warn("恢复音频失败:", error);
    }
}

window.addEventListener("load", setupInteractions);
// 仅在浏览器不支持 Media Session API 时监听 ended 事件，
// 避免与媒体会话的结束回调重复触发自动播放。
if (!("mediaSession" in navigator)) {
    dom.audioPlayer.addEventListener("ended", autoPlayNext);
}

function setupInteractions() {
    function ensureQualityMenuPortal() {
        if (!dom.playerQualityMenu || !document.body || !isMobileView) {
            return;
        }
        const currentParent = dom.playerQualityMenu.parentElement;
        if (!currentParent || currentParent === document.body) {
            return;
        }
        currentParent.removeChild(dom.playerQualityMenu);
        document.body.appendChild(dom.playerQualityMenu);
    }

    function initializePlaylistEventHandlers() {
        if (!dom.playlistItems) {
            return;
        }

        const activatePlaylistItem = (index) => {
            if (typeof index !== "number" || Number.isNaN(index)) {
                return;
            }
            playPlaylistSong(index);
        };

        const handlePlaylistAction = (event, actionButton) => {
            const index = Number(actionButton.dataset.index);
            if (Number.isNaN(index)) {
                return;
            }

            const action = actionButton.dataset.playlistAction;
            if (action === "remove") {
                event.preventDefault();
                event.stopPropagation();
                removeFromPlaylist(index);
            } else if (action === "favorite") {
                event.preventDefault();
                event.stopPropagation();
                const song = state.playlistSongs[index];
                if (song) {
                    toggleFavorite(song);
                }
            } else if (action === "download") {
                event.preventDefault();
                event.stopPropagation();
                showQualityMenu(event, index, "playlist");
            }
        };

        const handleClick = (event) => {
            const actionButton = event.target.closest("[data-playlist-action]");
            if (actionButton) {
                handlePlaylistAction(event, actionButton);
                return;
            }
            const item = event.target.closest(".playlist-item");
            if (!item || !dom.playlistItems.contains(item)) {
                return;
            }

            const index = Number(item.dataset.index);
            if (Number.isNaN(index)) {
                return;
            }

            activatePlaylistItem(index);

            if (event.detail !== 0 && typeof item.blur === "function") {
                item.blur();
            }
        };

        const handleKeydown = (event) => {
            if (event.key !== "Enter" && event.key !== " ") {
                return;
            }
            if (event.target.closest("[data-playlist-action]")) {
                return;
            }
            const item = event.target.closest(".playlist-item");
            if (!item || !dom.playlistItems.contains(item)) {
                return;
            }
            const index = Number(item.dataset.index);
            if (Number.isNaN(index)) {
                return;
            }
            event.preventDefault();
            activatePlaylistItem(index);
        };

        dom.playlistItems.addEventListener("click", handleClick);
        dom.playlistItems.addEventListener("keydown", handleKeydown);
    }

    function initializeFavoritesEventHandlers() {
        if (!dom.favoriteItems) {
            return;
        }

        const activateFavoriteItem = (index) => {
            if (typeof index !== "number" || Number.isNaN(index)) {
                return;
            }
            playFavoriteSong(index);
        };

        const handleFavoriteAction = (event, actionButton) => {
            const index = Number(actionButton.dataset.index);
            if (Number.isNaN(index)) {
                return;
            }

            const action = actionButton.dataset.favoriteAction;
            if (action === "add") {
                event.preventDefault();
                event.stopPropagation();
                const song = state.favoriteSongs[index];
                if (!song) {
                    return;
                }
                const added = addSongToPlaylist(song);
                if (added) {
                    renderPlaylist();
                    showNotification("已添加到播放列表", "success");
                } else {
                    showNotification("播放列表已包含该歌曲", "warning");
                }
            } else if (action === "download") {
                event.preventDefault();
                event.stopPropagation();
                showQualityMenu(event, index, "favorites");
            } else if (action === "remove") {
                event.preventDefault();
                event.stopPropagation();
                const removed = removeFavoriteAtIndex(index);
                if (removed) {
                    showNotification("已从收藏列表移除", "success");
                }
            }
        };

        const handleClick = (event) => {
            const actionButton = event.target.closest("[data-favorite-action]");
            if (actionButton) {
                handleFavoriteAction(event, actionButton);
                return;
            }
            const item = event.target.closest(".playlist-item");
            if (!item || !dom.favoriteItems.contains(item)) {
                return;
            }

            const index = Number(item.dataset.index);
            if (Number.isNaN(index)) {
                return;
            }

            event.preventDefault();
            activateFavoriteItem(index);
        };

        const handleKeydown = (event) => {
            const actionButton = event.target.closest("[data-favorite-action]");
            if (actionButton) {
                if (event.key === "Enter" || event.key === " ") {
                    handleFavoriteAction(event, actionButton);
                }
                return;
            }
            if (event.key !== "Enter" && event.key !== " ") {
                return;
            }
            const item = event.target.closest(".playlist-item");
            if (!item || !dom.favoriteItems.contains(item)) {
                return;
            }
            const index = Number(item.dataset.index);
            if (Number.isNaN(index)) {
                return;
            }
            event.preventDefault();
            activateFavoriteItem(index);
        };

        dom.favoriteItems.addEventListener("click", handleClick);
        dom.favoriteItems.addEventListener("keydown", handleKeydown);
    }

    function applyTheme(isDark) {
        if (!state.themeDefaultsCaptured) {
            captureThemeDefaults();
        }
        document.body.classList.toggle("dark-mode", isDark);
        dom.themeToggleButton.classList.toggle("is-dark", isDark);
        const label = isDark ? "切换为浅色模式" : "切换为深色模式";
        dom.themeToggleButton.setAttribute("aria-label", label);
        dom.themeToggleButton.setAttribute("title", label);
        applyDynamicGradient();
    }

    captureThemeDefaults();
    const savedTheme = safeGetLocalStorage("theme");
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialIsDark = savedTheme ? savedTheme === "dark" : prefersDark;
    applyTheme(initialIsDark);

    dom.themeToggleButton.addEventListener("click", () => {
        const isDark = !document.body.classList.contains("dark-mode");
        applyTheme(isDark);
        safeSetLocalStorage("theme", isDark ? "dark" : "light");
    });

    dom.audioPlayer.volume = state.volume;
    dom.volumeSlider.value = state.volume;
    updateVolumeSliderBackground(state.volume);
    updateVolumeIcon(state.volume);

    buildSourceMenu();
    updateSourceLabel();
    buildQualityMenu();
    ensureQualityMenuPortal();
    initializePlaylistEventHandlers();
    initializeFavoritesEventHandlers();
    updateQualityLabel();
    updatePlayPauseButton();
    const initialTime = state.currentList === "favorite"
        ? state.favoritePlaybackTime
        : state.currentPlaybackTime;
    dom.progressBar.value = initialTime;
    dom.currentTimeDisplay.textContent = formatTime(initialTime);
    updateProgressBarBackground(initialTime, Number(dom.progressBar.max));
    renderFavorites();
    switchLibraryTab(state.currentList === "favorite" ? "favorites" : "playlist");
    updatePlayModeUI();

    dom.playPauseBtn.addEventListener("click", togglePlayPause);
    dom.audioPlayer.addEventListener("timeupdate", handleTimeUpdate);
    dom.audioPlayer.addEventListener("loadedmetadata", handleLoadedMetadata);
    dom.audioPlayer.addEventListener("play", updatePlayPauseButton);
    dom.audioPlayer.addEventListener("pause", updatePlayPauseButton);
    dom.audioPlayer.addEventListener("volumechange", onAudioVolumeChange);

    dom.progressBar.addEventListener("input", handleProgressInput);
    dom.progressBar.addEventListener("change", handleProgressChange);
    dom.progressBar.addEventListener("pointerup", handleProgressChange);

    dom.volumeSlider.addEventListener("input", handleVolumeChange);

    if (dom.sourceSelectButton && dom.sourceMenu) {
        dom.sourceSelectButton.addEventListener("click", toggleSourceMenu);
        dom.sourceMenu.addEventListener("click", handleSourceSelection);
    }
    dom.qualityToggle.addEventListener("click", togglePlayerQualityMenu);
    if (dom.mobileQualityToggle) {
        dom.mobileQualityToggle.addEventListener("click", togglePlayerQualityMenu);
    }
    setQualityAnchorState(dom.qualityToggle, false);
    if (dom.mobileQualityToggle) {
        setQualityAnchorState(dom.mobileQualityToggle, false);
    }
    dom.playerQualityMenu.addEventListener("click", handlePlayerQualitySelection);

    if (isMobileView && dom.albumCover) {
        dom.albumCover.addEventListener("click", () => {
            toggleMobileInlineLyrics();
        });
    }

    if (isMobileView && dom.mobileInlineLyrics) {
        dom.mobileInlineLyrics.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (!state.isMobileInlineLyricsOpen) {
                return;
            }
            closeMobileInlineLyrics();
        });
    }

    dom.loadOnlineBtn.addEventListener("click", exploreOnlineMusic);
    if (dom.mobileExploreButton) {
        dom.mobileExploreButton.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            closeAllMobileOverlays();
            exploreOnlineMusic();
        });
    }

    if (dom.importPlaylistBtn && dom.importPlaylistInput) {
        dom.importPlaylistBtn.addEventListener("click", () => {
            dom.importPlaylistInput.value = "";
            dom.importPlaylistInput.click();
        });
        dom.importPlaylistInput.addEventListener("change", handleImportPlaylistChange);
    }

    if (dom.exportPlaylistBtn) {
        dom.exportPlaylistBtn.addEventListener("click", exportPlaylist);
    }

    if (dom.mobileImportPlaylistBtn && dom.importPlaylistInput) {
        dom.mobileImportPlaylistBtn.addEventListener("click", () => {
            dom.importPlaylistInput.value = "";
            dom.importPlaylistInput.click();
        });
    }

    if (dom.mobileExportPlaylistBtn) {
        dom.mobileExportPlaylistBtn.addEventListener("click", exportPlaylist);
    }

    if (dom.addAllFavoritesBtn) {
        dom.addAllFavoritesBtn.addEventListener("click", addAllFavoritesToPlaylist);
    }

    if (dom.importFavoritesBtn && dom.importFavoritesInput) {
        dom.importFavoritesBtn.addEventListener("click", () => {
            dom.importFavoritesInput.value = "";
            dom.importFavoritesInput.click();
        });
        dom.importFavoritesInput.addEventListener("change", handleImportFavoritesChange);
    }

    if (dom.exportFavoritesBtn) {
        dom.exportFavoritesBtn.addEventListener("click", exportFavorites);
    }

    if (dom.clearFavoritesBtn) {
        dom.clearFavoritesBtn.addEventListener("click", clearFavorites);
    }

    if (dom.mobileAddAllFavoritesBtn) {
        dom.mobileAddAllFavoritesBtn.addEventListener("click", addAllFavoritesToPlaylist);
    }

    if (dom.mobileImportFavoritesBtn && dom.importFavoritesInput) {
        dom.mobileImportFavoritesBtn.addEventListener("click", () => {
            dom.importFavoritesInput.value = "";
            dom.importFavoritesInput.click();
        });
    }

    if (dom.mobileExportFavoritesBtn) {
        dom.mobileExportFavoritesBtn.addEventListener("click", exportFavorites);
    }

    if (dom.mobileClearFavoritesBtn) {
        dom.mobileClearFavoritesBtn.addEventListener("click", clearFavorites);
    }

    if (dom.currentFavoriteToggle) {
        dom.currentFavoriteToggle.addEventListener("click", () => {
            if (!state.currentSong) {
                return;
            }
            toggleFavorite(state.currentSong);
        });
    }

    if (Array.isArray(dom.libraryTabs) && dom.libraryTabs.length > 0) {
        dom.libraryTabs.forEach((tab) => {
            if (!(tab instanceof HTMLElement)) {
                return;
            }
            tab.addEventListener("click", () => {
                const target = tab.dataset.target === "favorites" ? "favorites" : "playlist";
                switchLibraryTab(target);
            });
        });
    }

    if (dom.importSelectedBtn) {
        dom.importSelectedBtn.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (dom.importSelectedBtn.disabled) {
                return;
            }
            const isOpen = dom.importSelectedMenu && !dom.importSelectedMenu.hasAttribute("hidden");
            if (isOpen) {
                closeImportSelectedMenu();
            } else {
                openImportSelectedMenu();
            }
        });
    }

    if (dom.importToPlaylist) {
        dom.importToPlaylist.addEventListener("click", (event) => {
            event.preventDefault();
            closeImportSelectedMenu();
            importSelectedSearchResults("playlist");
        });
    }

    if (dom.importToFavorites) {
        dom.importToFavorites.addEventListener("click", (event) => {
            event.preventDefault();
            closeImportSelectedMenu();
            importSelectedSearchResults("favorites");
        });
    }

    if (dom.showPlaylistBtn) {
        dom.showPlaylistBtn.addEventListener("click", () => {
            if (isMobileView) {
                openMobilePanel("playlist");
            } else {
                switchMobileView("playlist");
            }
        });
    }
    if (dom.showLyricsBtn) {
        dom.showLyricsBtn.addEventListener("click", () => {
            if (isMobileView) {
                openMobilePanel("lyrics");
            } else {
                switchMobileView("lyrics");
            }
        });
    }

    // 播放模式按钮事件
    updatePlayModeUI();
    if (dom.playModeBtn) {
        dom.playModeBtn.addEventListener("click", togglePlayMode);
    }
    if (dom.shuffleToggleBtn) {
        dom.shuffleToggleBtn.addEventListener("click", toggleShuffleMode);
    }

    // 搜索相关事件 - 修复搜索下拉框显示问题
    dom.searchBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        debugLog("搜索按钮被点击");
        performSearch();
    });

    dom.searchInput.addEventListener("focus", () => {
        debugLog("搜索输入框获得焦点，尝试恢复上次搜索结果");
        handleSearchInputFocus();
    });

    dom.searchInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            debugLog("搜索输入框回车键被按下");
            performSearch();
        }
    });

    updateImportSelectedButton();

    // 修复：点击搜索区域外部时隐藏搜索结果
    document.addEventListener("click", (e) => {
        const searchArea = document.querySelector(".search-area");
        if (searchArea && !searchArea.contains(e.target) && state.isSearchMode) {
            debugLog("点击搜索区域外部，隐藏搜索结果");
            hideSearchResults();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && state.sourceMenuOpen) {
            closeSourceMenu();
        }
        if (isMobileView && e.key === "Escape") {
            closeAllMobileOverlays();
        }
    });

    // 搜索结果相关事件处理 - 修复加载更多按钮点击问题
    document.addEventListener("click", (e) => {
        const qualityMenus = document.querySelectorAll(".quality-menu");
        qualityMenus.forEach(menu => {
            if (!menu.contains(e.target) &&
                !e.target.closest(".playlist-item-download")) {
                menu.classList.remove("show");
                const parentItem = menu.closest(".search-result-item");
                if (parentItem) parentItem.classList.remove("menu-active");
            }
        });

        if (state.qualityMenuOpen &&
            dom.playerQualityMenu &&
            !dom.playerQualityMenu.contains(e.target)) {
            const anchor = isElementNode(qualityMenuAnchor) ? qualityMenuAnchor : resolveQualityAnchor();
            if (anchor && anchor.contains(e.target)) {
                return;
            }
            closePlayerQualityMenu();
        }

        if (state.sourceMenuOpen &&
            dom.sourceMenu &&
            dom.sourceSelectButton &&
            !dom.sourceMenu.contains(e.target) &&
            !dom.sourceSelectButton.contains(e.target)) {
            closeSourceMenu();
        }
    });

    // 修复：使用更强健的事件委托处理加载更多按钮点击
    dom.searchResults.addEventListener("click", (e) => {
        debugLog(`点击事件触发: ${e.target.tagName} ${e.target.className} ${e.target.id}`);

        // 检查多种可能的目标元素
        const loadMoreBtn = e.target.closest(".load-more-btn") || 
                           e.target.closest("#loadMoreBtn") ||
                           (e.target.id === "loadMoreBtn" ? e.target : null) ||
                           (e.target.classList.contains("load-more-btn") ? e.target : null);

        if (loadMoreBtn) {
            debugLog("检测到加载更多按钮点击");
            e.preventDefault();
            e.stopPropagation();
            loadMoreResults();
        }
    });

    // 额外的直接事件监听器作为备用
    document.addEventListener("click", (e) => {
        if (e.target.id === "loadMoreBtn" || e.target.closest("#loadMoreBtn")) {
            debugLog("备用事件监听器触发");
            e.preventDefault();
            e.stopPropagation();
            loadMoreResults();
        }
    });

    // 新增：歌词滚动监听
    const attachLyricScrollHandler = (scrollElement, getCurrentElement) => {
        if (!scrollElement) {
            return;
        }
        scrollElement.addEventListener("scroll", () => {
            state.userScrolledLyrics = true;
            clearTimeout(state.lyricsScrollTimeout);
            state.lyricsScrollTimeout = setTimeout(() => {
                state.userScrolledLyrics = false;
                const currentLyricElement = typeof getCurrentElement === "function"
                    ? getCurrentElement()
                    : dom.lyricsContent?.querySelector(".current");
                if (currentLyricElement) {
                    scrollToCurrentLyric(currentLyricElement, scrollElement);
                }
            }, 3000);
        }, { passive: true });
    };

    attachLyricScrollHandler(dom.lyricsScroll, () => dom.lyricsContent?.querySelector(".current"));
    attachLyricScrollHandler(dom.mobileInlineLyricsScroll, () => dom.mobileInlineLyricsContent?.querySelector(".current"));

    updatePlaylistActionStates();

    if (state.playlistSongs.length > 0) {
        let restoredIndex = state.currentTrackIndex;
        if (restoredIndex < 0 || restoredIndex >= state.playlistSongs.length) {
            restoredIndex = 0;
        }

        state.currentTrackIndex = restoredIndex;
        state.currentPlaylist = "playlist";
        renderPlaylist();

        const restoredSong = state.playlistSongs[restoredIndex];
        if (restoredSong) {
            state.currentSong = restoredSong;
            updatePlaylistHighlight();
            // 注意：不在这里调用 updateCurrentSongInfo，
            // restoreCurrentSongState() 会通过 playSong → scheduleDeferredSongAssets
            // 正确完成封面加载和动态背景应用，避免竞态条件重置 audioReadyForPalette
        }

        savePlayerState();
    } else {
        dom.playlist.classList.add("empty");
        if (dom.playlistItems) {
            dom.playlistItems.innerHTML = "";
        }
        updateMobileClearPlaylistVisibility();
    }

    if (state.currentSong) {
        restoreCurrentSongState();
    }

    if (isMobileView) {
        initializeMobileUI();
        updateMobileClearPlaylistVisibility();
    }
}

// 修复：更新当前歌曲信息和封面
function updateCurrentSongInfo(song, options = {}) {
    const { loadArtwork = true } = options;
    state.currentSong = song;
    dom.currentSongTitle.textContent = song.name;
    updateMobileToolbarTitle();
    updateFavoriteIcons();

    // 修复艺人名称显示问题 - 使用正确的字段名
    const artistText = Array.isArray(song.artist) ? song.artist.join(', ') : (song.artist || '未知艺术家');
    dom.currentSongArtist.textContent = artistText;

    cancelDeferredPaletteUpdate();

    if (!loadArtwork) {
        dom.albumCover.classList.add("loading");
        dom.albumCover.innerHTML = PLACEHOLDER_HTML;
        state.currentArtworkUrl = null;
        return Promise.resolve();
    }

    // 加载封面
    if (isYouTubeSong(song)) {
        const ytThumb = getYouTubeArtworkUrl(song);
        if (ytThumb) {
            cancelDeferredPaletteUpdate();
            dom.albumCover.classList.add("loading");
            const absoluteImageUrl = toAbsoluteUrl(ytThumb);
            if (state.currentSong === song) {
                state.currentArtworkUrl = absoluteImageUrl;
                if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA === 'function') {
                    window.__SOLARA_UPDATE_MEDIA_METADATA();
                }
            }
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
                if (state.currentSong !== song) return;
                setAlbumCoverImage(ytThumb);
                const shouldApplyImmediately = paletteCache.has(ytThumb) ||
                    (state.currentPaletteImage === ytThumb && state.dynamicPalette);
                scheduleDeferredPaletteUpdate(ytThumb, { immediate: shouldApplyImmediately });
            };
            img.onerror = () => {
                if (state.currentSong !== song) return;
                cancelDeferredPaletteUpdate();
                showAlbumCoverPlaceholder();
            };
            img.src = ytThumb;
            return Promise.resolve();
        }
    }

    if (song.pic_id) {
        cancelDeferredPaletteUpdate();
        dom.albumCover.classList.add("loading");
        const picUrl = API.getPicUrl(song);

        API.fetchJson(picUrl)
            .then(data => {
                if (!data || !data.url) {
                    throw new Error("封面地址缺失");
                }

                const img = new Image();
                const imageUrl = preferHttpsUrl(data.url);
                const absoluteImageUrl = toAbsoluteUrl(imageUrl);
                if (state.currentSong === song) {
                    state.currentArtworkUrl = absoluteImageUrl;
                    if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA === 'function') {
                        window.__SOLARA_UPDATE_MEDIA_METADATA();
                    }
                }
                img.crossOrigin = "anonymous";
                img.onload = () => {
                    if (state.currentSong !== song) {
                        return;
                    }
                    setAlbumCoverImage(imageUrl);
                    const shouldApplyImmediately = paletteCache.has(imageUrl) ||
                        (state.currentPaletteImage === imageUrl && state.dynamicPalette);
                    scheduleDeferredPaletteUpdate(imageUrl, { immediate: shouldApplyImmediately });
                };
                img.onerror = () => {
                    if (state.currentSong !== song) {
                        return;
                    }
                    cancelDeferredPaletteUpdate();
                    showAlbumCoverPlaceholder();
                };
                img.src = imageUrl;
            })
            .catch(error => {
                console.error("加载封面失败:", error);
                if (state.currentSong === song) {
                    cancelDeferredPaletteUpdate();
                    showAlbumCoverPlaceholder();
                }
            });
    } else {
        cancelDeferredPaletteUpdate();
        showAlbumCoverPlaceholder();
    }

    return Promise.resolve();
}

// 搜索功能 - 修复搜索下拉框显示问题
async function performSearch(isLiveSearch = false) {
    const query = dom.searchInput.value.trim();
    if (!query) {
        showNotification("请输入搜索关键词", "error");
        return;
    }

    if (state.sourceMenuOpen) {
        closeSourceMenu();
    }

    // 貼上 YouTube 影片或播放清單連結時，自動切換至 YouTube 音源
    const detectedYouTubeUrl = isYouTubeUrlInput(query);
    const source = detectedYouTubeUrl ? "youtube" : normalizeSource(state.searchSource);
    state.searchSource = source;
    safeSetLocalStorage("searchSource", source);
    updateSourceLabel();
    buildSourceMenu();

    // 重置搜索状态
    if (!isLiveSearch) {
        state.searchPage = 1;
        state.searchKeyword = query;
        state.searchSource = source;
        state.youtubeNextPageToken = null;
        state.lastYouTubeSearchType = "search";
        state.searchResults = [];
        state.hasMoreResults = true;
        state.renderedSearchCount = 0;
        resetSelectedSearchResults();
        const listContainer = dom.searchResultsList || dom.searchResults;
        if (listContainer) {
            listContainer.innerHTML = "";
        }
        debugLog(`开始新搜索: ${query}, 来源: ${source}`);
    } else {
        state.searchKeyword = query;
        state.searchSource = source;
    }

    try {
        // 禁用搜索按钮并显示加载状态
        dom.searchBtn.disabled = true;
        dom.searchBtn.innerHTML = '<span class="loader"></span><span>搜索中...</span>';

        // 立即显示搜索模式
        showSearchResults();
        debugLog("已切换到搜索模式");

        // 执行搜索
        const results = await API.search(query, source, 20, state.searchPage);
        debugLog(`API返回结果数量: ${results.length}`);

        if (state.searchPage === 1) {
            state.searchResults = results;
        } else {
            state.searchResults = [...state.searchResults, ...results];
        }

        if (source === "youtube") {
            state.hasMoreResults = Boolean(state.youtubeNextPageToken);
        } else if (source === "all") {
            state.hasMoreResults = results.length >= 6;
        } else {
            state.hasMoreResults = results.length === 20;
        }

        // 記錄非連結的搜尋關鍵字作為個人喜好畫像（跨裝置雲端同步）
        if (!isLiveSearch && !detectedYouTubeUrl && results.length > 0) {
            recordSearchPreference(query);
        }

        // 手機搜尋出結果時自動收合「為你推薦」，把完整可視高度留給搜尋結果
        if (isMobileView && state.searchResults.length > 0 && typeof setRecsCollapsed === "function") {
            setRecsCollapsed(true);
        }

        // 显示搜索结果
        displaySearchResults(results, {
            reset: state.searchPage === 1,
            totalCount: state.searchResults.length,
        });
        persistLastSearchState();
        debugLog(`搜索完成: 总共显示 ${state.searchResults.length} 个结果`);

        // 貼上 YouTube 播放清單時，自動全選所有曲目方便一鍵匯入
        if (source === "youtube" && state.lastYouTubeSearchType === "playlist" && state.searchResults.length > 0) {
            ensureSelectedSearchResultsSet();
            state.searchResults.forEach((_, idx) => {
                state.selectedSearchResults.add(idx);
                updateSearchResultSelectionUI(idx);
            });
            updateImportSelectedButton();
            showNotification(`已讀取播放清單共 ${state.searchResults.length} 首，已全選，點「導入已選」即可加入`, "success");
        } else if (state.searchResults.length === 0) {
            showNotification("未找到相关歌曲", "error");
        }

    } catch (error) {
        console.error("搜索失败:", error);
        showNotification("搜索失败，请稍后重试", "error");
        hideSearchResults();
        debugLog(`搜索失败: ${error.message}`);
    } finally {
        // 恢复搜索按钮状态
        dom.searchBtn.disabled = false;
        dom.searchBtn.innerHTML = '<i class="fas fa-search"></i><span>搜索</span>';
    }
}

// 加载更多搜索结果
async function loadMoreResults() {
    if (!state.hasMoreResults || !state.searchKeyword) {
        debugLog("没有更多结果或搜索关键词为空");
        return;
    }

    const loadMoreBtn = document.getElementById("loadMoreBtn");
    if (!loadMoreBtn) {
        debugLog("找不到加载更多按钮");
        return;
    }

    try {
        loadMoreBtn.disabled = true;
        loadMoreBtn.innerHTML = '<span class="loader"></span><span>加载中...</span>';

        state.searchPage++;
        debugLog(`加载第 ${state.searchPage} 页结果`);

        const source = normalizeSource(state.searchSource);
        state.searchSource = source;
        safeSetLocalStorage("searchSource", source);
        const results = await API.search(state.searchKeyword, source, 20, state.searchPage);

        if (results.length > 0) {
            const existingKeys = new Set(state.searchResults.map(getSongKey).filter(Boolean));
            const uniqueNew = results.filter((song) => {
                const key = getSongKey(song);
                if (key && existingKeys.has(key)) return false;
                if (key) existingKeys.add(key);
                return true;
            });
            if (uniqueNew.length > 0) {
                state.searchResults = [...state.searchResults, ...uniqueNew];
                state.hasMoreResults = source === "youtube"
                    ? Boolean(state.youtubeNextPageToken)
                    : source === "all"
                        ? uniqueNew.length >= 4
                        : results.length === 20;
                displaySearchResults(uniqueNew, {
                    totalCount: state.searchResults.length,
                });
                persistLastSearchState();
                debugLog(`加载完成: 新增 ${uniqueNew.length} 个结果`);
            } else {
                state.hasMoreResults = false;
                showNotification("没有更多结果了");
            }
        } else {
            state.hasMoreResults = false;
            showNotification("没有更多结果了");
            debugLog("没有更多结果");
        }
    } catch (error) {
        console.error("加载更多失败:", error);
        showNotification("加载失败，请稍后重试", "error");
        state.searchPage--; // 回退页码
    } finally {
        if (loadMoreBtn) {
            loadMoreBtn.disabled = false;
            loadMoreBtn.innerHTML = "<i class=\"fas fa-plus\"></i><span>加载更多</span>";
        }
    }
}

function createSearchResultItem(song, index) {
    const item = document.createElement("div");
    item.className = "search-result-item";
    item.dataset.index = String(index);

    // 选择圆圈 (替代封面位置)
    const selectionToggle = document.createElement("button");
    selectionToggle.className = "search-result-select";
    selectionToggle.type = "button";
    selectionToggle.innerHTML = '<i class="fas fa-check"></i>';
    selectionToggle.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleSearchResultSelection(index);
    });

    const info = document.createElement("div");
    info.className = "search-result-info";

    const title = document.createElement("div");
    title.className = "search-result-title";
    title.textContent = song.name || "未知歌曲";
    title.title = song.name || "";

    const metaRow = document.createElement("div");
    metaRow.className = "search-result-meta-row";

    const badgeMeta = getSourceBadgeMeta(song.source);
    const sourceBadge = document.createElement("span");
    sourceBadge.className = `search-source-badge search-source-badge--${badgeMeta.key}`;
    sourceBadge.textContent = badgeMeta.label;

    const artist = document.createElement("div");
    artist.className = "search-result-artist";
    const artistName = Array.isArray(song.artist)
        ? song.artist.join(', ')
        : (song.artist || "未知艺术家");
    const albumText = song.album && song.album !== "YouTube" ? ` - ${song.album}` : "";
    artist.textContent = `${artistName}${albumText}`;

    metaRow.appendChild(sourceBadge);
    metaRow.appendChild(artist);

    info.appendChild(title);
    info.appendChild(metaRow);

    const actions = document.createElement("div");
    actions.className = "search-result-actions";

    const favoriteButton = document.createElement("button");
    favoriteButton.className = "action-btn favorite favorite-toggle";
    favoriteButton.type = "button";
    favoriteButton.title = "收藏";
    favoriteButton.dataset.favoriteKey = getSongKey(song) || `search-${index}`;
    favoriteButton.innerHTML = '<i class="far fa-heart"></i>';
    favoriteButton.addEventListener("click", (event) => {
        event.stopPropagation();
        toggleFavorite(song);
    });

    const playButton = document.createElement("button");
    playButton.className = "action-btn play";
    playButton.type = "button";
    playButton.title = "播放";
    playButton.innerHTML = '<i class="fas fa-play"></i>';
    playButton.addEventListener("click", (event) => {
        event.stopPropagation();
        playSearchResult(index);
    });

    const downloadButton = document.createElement("button");
    downloadButton.className = "action-btn download";
    downloadButton.type = "button";
    downloadButton.title = "下载";
    downloadButton.innerHTML = '<i class="fas fa-download"></i>';
    downloadButton.addEventListener("click", (event) => {
        event.stopPropagation();
        showQualityMenu(event, index, "search");
    });

    actions.appendChild(favoriteButton);
    actions.appendChild(playButton);
    actions.appendChild(downloadButton);

    item.appendChild(selectionToggle);
    item.appendChild(info);
    item.appendChild(actions);

    applySelectionStateToElement(item, state.selectedSearchResults.has(index));

    item.addEventListener("click", (event) => {
        if (event.target.closest(".search-result-actions") || event.target.closest(".search-result-select")) {
            return;
        }
        toggleSearchResultSelection(index);
    });

    return item;
}

function ensureSelectedSearchResultsSet() {
    if (!(state.selectedSearchResults instanceof Set)) {
        state.selectedSearchResults = new Set();
    }
}

function applySelectionStateToElement(item, isSelected) {
    if (!item) {
        return;
    }
    item.classList.toggle("selected", Boolean(isSelected));
    const toggle = item.querySelector(".search-result-select");
    if (toggle) {
        toggle.setAttribute("aria-pressed", isSelected ? "true" : "false");
        toggle.setAttribute("aria-label", isSelected ? "取消选择" : "选择歌曲");
    }
}

function updateSearchResultSelectionUI(index) {
    const container = dom.searchResultsList || dom.searchResults;
    if (!container) {
        return;
    }
    const numericIndex = Number(index);
    const item = container.querySelector(`.search-result-item[data-index="${numericIndex}"]`);
    ensureSelectedSearchResultsSet();
    applySelectionStateToElement(item, state.selectedSearchResults.has(numericIndex));
}

function updateImportSelectedButton() {
    const button = dom.importSelectedBtn;
    if (!button) {
        return;
    }
    ensureSelectedSearchResultsSet();
    const count = state.selectedSearchResults.size;
    button.disabled = count === 0;
    button.setAttribute("aria-disabled", count === 0 ? "true" : "false");
    if (count === 0) {
        closeImportSelectedMenu();
    }
    const countLabel = dom.importSelectedCount;
    if (countLabel) {
        countLabel.textContent = count > 0 ? `(${count})` : "";
    }
    const label = count > 0 ? `导入已选 (${count})` : "导入已选";
    button.title = label;
    button.setAttribute("aria-label", count > 0 ? `导入已选 ${count} 首歌曲` : "导入已选");
}

function toggleSearchResultSelection(index) {
    const numericIndex = Number(index);
    if (!Number.isInteger(numericIndex) || numericIndex < 0) {
        return;
    }
    ensureSelectedSearchResultsSet();
    if (state.selectedSearchResults.has(numericIndex)) {
        state.selectedSearchResults.delete(numericIndex);
    } else {
        state.selectedSearchResults.add(numericIndex);
    }
    updateSearchResultSelectionUI(numericIndex);
    updateImportSelectedButton();
}

function resetSelectedSearchResults() {
    ensureSelectedSearchResultsSet();
    if (state.selectedSearchResults.size === 0) {
        updateImportSelectedButton();
        return;
    }
    const indices = Array.from(state.selectedSearchResults);
    state.selectedSearchResults.clear();
    indices.forEach(updateSearchResultSelectionUI);
    updateImportSelectedButton();
}

function closeImportSelectedMenu() {
    if (!dom.importSelectedMenu || !dom.importSelectedBtn) {
        return;
    }
    if (!dom.importSelectedMenu.hasAttribute("hidden")) {
        dom.importSelectedMenu.setAttribute("hidden", "");
        dom.importSelectedBtn.setAttribute("aria-expanded", "false");
    }
    if (importSelectedMenuOutsideHandler) {
        document.removeEventListener("click", importSelectedMenuOutsideHandler);
        importSelectedMenuOutsideHandler = null;
    }
}

function openImportSelectedMenu() {
    if (!dom.importSelectedMenu || !dom.importSelectedBtn || dom.importSelectedBtn.disabled) {
        return;
    }
    dom.importSelectedMenu.removeAttribute("hidden");
    dom.importSelectedBtn.setAttribute("aria-expanded", "true");
    if (importSelectedMenuOutsideHandler) {
        document.removeEventListener("click", importSelectedMenuOutsideHandler);
    }
    importSelectedMenuOutsideHandler = (event) => {
        if (!dom.importSelectedMenu || !dom.importSelectedBtn) {
            return;
        }
        if (dom.importSelectedMenu.contains(event.target) || dom.importSelectedBtn.contains(event.target)) {
            return;
        }
        closeImportSelectedMenu();
    };
    window.requestAnimationFrame(() => {
        document.addEventListener("click", importSelectedMenuOutsideHandler);
    });
}

function importSelectedSearchResults(target = "playlist") {
    ensureSelectedSearchResultsSet();
    if (state.selectedSearchResults.size === 0) {
        return;
    }

    const indices = Array.from(state.selectedSearchResults).filter((value) => Number.isInteger(value) && value >= 0);
    if (indices.length === 0) {
        resetSelectedSearchResults();
        return;
    }

    const songsToAdd = indices
        .map((index) => state.searchResults[index])
        .filter((song) => song && typeof song === "object");

    if (songsToAdd.length === 0) {
        resetSelectedSearchResults();
        showNotification("未找到可导入的歌曲", "warning");
        return;
    }

    const processedIndices = [...indices];
    state.selectedSearchResults.clear();
    processedIndices.forEach(updateSearchResultSelectionUI);
    updateImportSelectedButton();

    if (target === "favorites") {
        const favorites = ensureFavoriteSongsArray();
        const existingKeys = new Set(
            favorites
                .map(getSongKey)
                .filter((key) => typeof key === "string" && key !== "")
        );

        let added = 0;
        let duplicates = 0;

        songsToAdd.forEach((song) => {
            const normalized = sanitizeImportedSong(song) || song;
            const key = getSongKey(normalized);
            if (key && existingKeys.has(key)) {
                duplicates++;
                return;
            }
            favorites.push(normalized);
            if (key) {
                existingKeys.add(key);
            }
            added++;
        });

        if (added > 0) {
            saveFavoriteState();
            renderFavorites();
            const duplicateHint = duplicates > 0 ? `，${duplicates} 首已存在` : "";
            showNotification(`成功导入 ${added} 首收藏歌曲${duplicateHint}`, "success");
        } else {
            updateFavoriteActionStates();
            showNotification("选中的歌曲已在收藏列表中", "warning");
        }
        updateFavoriteIcons();
        return;
    }

    if (!Array.isArray(state.playlistSongs)) {
        state.playlistSongs = [];
    }

    const existingKeys = new Set(
        state.playlistSongs
            .map(getSongKey)
            .filter((key) => typeof key === "string" && key !== "")
    );

    let added = 0;
    let duplicates = 0;

    songsToAdd.forEach((song) => {
        const key = getSongKey(song);
        if (key && existingKeys.has(key)) {
            duplicates++;
            return;
        }
        state.playlistSongs.push(song);
        if (key) {
            existingKeys.add(key);
        }
        added++;
    });

    if (added > 0) {
        renderPlaylist();
        const duplicateHint = duplicates > 0 ? `，${duplicates} 首已存在` : "";
        showNotification(`成功导入 ${added} 首歌曲${duplicateHint}`, "success");
    } else {
        updatePlaylistActionStates();
        showNotification("选中的歌曲已在播放列表中", "warning");
    }
    updateFavoriteIcons();
}

function createLoadMoreButton() {
    const button = document.createElement("button");
    button.id = "loadMoreBtn";
    button.className = "load-more-btn";
    button.type = "button";
    button.innerHTML = '<i class="fas fa-plus"></i><span>加载更多</span>';
    button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        loadMoreResults();
    });
    return button;
}

function displaySearchResults(newItems, options = {}) {
    dom.playlist.classList.remove("empty");
    const container = dom.searchResultsList || dom.searchResults;
    if (!container) {
        return;
    }

    const { reset = false, totalCount = state.searchResults.length } = options;

    if (reset) {
        container.innerHTML = "";
        state.renderedSearchCount = 0;
        resetSelectedSearchResults();
    }

    const existingLoadMore = container.querySelector("#loadMoreBtn");
    if (existingLoadMore) {
        existingLoadMore.remove();
    }

    const itemsToAppend = Array.isArray(newItems) ? newItems : [];

    if (itemsToAppend.length === 0 && state.renderedSearchCount === 0 && totalCount === 0) {
        container.innerHTML = "<div style=\"text-align: center; color: var(--text-secondary-color); padding: 20px;\">未找到相关歌曲</div>";
        state.renderedSearchCount = 0;
        debugLog("显示搜索结果: 0 个结果, 无可用数据");
        return;
    }

    if (itemsToAppend.length > 0) {
        const fragment = document.createDocumentFragment();
        const startIndex = state.renderedSearchCount;
        itemsToAppend.forEach((song, offset) => {
            fragment.appendChild(createSearchResultItem(song, startIndex + offset));
        });
        container.appendChild(fragment);
        state.renderedSearchCount += itemsToAppend.length;
    }

    if (state.hasMoreResults) {
        container.appendChild(createLoadMoreButton());
    }

    const appendedCount = itemsToAppend.length;
    const totalRendered = state.renderedSearchCount;
    debugLog(`显示搜索结果: 新增 ${appendedCount} 个结果, 总计 ${totalRendered} 个, 加载更多按钮: ${state.hasMoreResults ? "显示" : "隐藏"}`);
    updateFavoriteIcons();
}

// 显示质量选择菜单
function showQualityMenu(event, index, type) {
    event.stopPropagation();

    // 移除现有的质量菜单
    const existingMenu = document.querySelector(".dynamic-quality-menu");
    if (existingMenu) {
        existingMenu.remove();
    }

    // 创建新的质量菜单
    const menu = document.createElement("div");
    menu.className = "dynamic-quality-menu";
    menu.innerHTML = `
        <div class="quality-option" onclick="downloadWithQuality(event, ${index}, '${type}', '128')">标准音质 (128k)</div>
        <div class="quality-option" onclick="downloadWithQuality(event, ${index}, '${type}', '192')">高音质 (192k)</div>
        <div class="quality-option" onclick="downloadWithQuality(event, ${index}, '${type}', '320')">超高音质 (320k)</div>
        <div class="quality-option" onclick="downloadWithQuality(event, ${index}, '${type}', '999')">无损音质</div>
    `;

    // 设置菜单位置
    const button = event.target.closest("button");
    const rect = button.getBoundingClientRect();
    menu.style.position = "fixed";
    menu.style.top = (rect.bottom + 5) + "px";
    menu.style.left = (rect.left - 50) + "px";
    menu.style.zIndex = "10000";

    // 添加到body
    document.body.appendChild(menu);

    // 点击其他地方关闭菜单
    setTimeout(() => {
        document.addEventListener("click", function closeMenu(e) {
            if (!menu.contains(e.target)) {
                menu.remove();
                document.removeEventListener("click", closeMenu);
            }
        });
    }, 0);
}

// 根据质量下载 - 支持播放列表模式
async function downloadWithQuality(event, index, type, quality) {
    event.stopPropagation();
    let song;

    if (type === "search") {
        song = state.searchResults[index];
    } else if (type === "online") {
        song = state.onlineSongs[index];
    } else if (type === "playlist") {
        song = state.playlistSongs[index];
    } else if (type === "favorites") {
        song = state.favoriteSongs[index];
    }

    if (!song) return;

    // 关闭菜单并移除 menu-active 类
    document.querySelectorAll(".quality-menu").forEach(menu => {
        menu.classList.remove("show");
        const parentItem = menu.closest(".search-result-item");
        if (parentItem) parentItem.classList.remove("menu-active");
    });

    // 关闭动态质量菜单
    const dynamicMenu = document.querySelector(".dynamic-quality-menu");
    if (dynamicMenu) {
        dynamicMenu.remove();
    }

    try {
        await downloadSong(song, quality);
    } catch (error) {
        console.error("下载失败:", error);
        showNotification("下载失败，请稍后重试", "error");
    }
}

// 修复：播放搜索结果 - 添加到播放列表而不是清空
async function playSearchResult(index) {
    const song = state.searchResults[index];
    if (!song) return;

    try {
        // 立即隐藏搜索结果，显示播放界面
        hideSearchResults();
        dom.searchInput.value = "";
        if (isMobileView) {
            closeMobileSearch();
        }

        // 检查歌曲是否已在播放列表中
        const existingIndex = state.playlistSongs.findIndex(s => s.id === song.id && s.source === song.source);

        if (existingIndex !== -1) {
            // 如果歌曲已存在，直接播放
            state.currentTrackIndex = existingIndex;
            state.currentPlaylist = "playlist";
            state.currentList = "playlist";
        } else {
            // 如果歌曲不存在，添加到播放列表
            state.playlistSongs.push(song);
            state.currentTrackIndex = state.playlistSongs.length - 1;
            state.currentPlaylist = "playlist";
            state.currentList = "playlist";
        }

        // 更新播放列表显示
        renderPlaylist();

        // 播放歌曲
        await playSong(song);
        updatePlayModeUI();

        showNotification(`正在播放: ${song.name}`);

    } catch (error) {
        console.error("播放失败:", error);
        showNotification("播放失败，请稍后重试", "error");
    }
}

function resolveSongId(song) {
    if (!song || typeof song !== "object") {
        return null;
    }
    const candidates = [
        "id",
        "songId",
        "songid",
        "songmid",
        "mid",
        "hash",
        "sid",
        "rid",
        "trackId"
    ];
    for (const key of candidates) {
        if (Object.prototype.hasOwnProperty.call(song, key)) {
            const value = song[key];
            if (typeof value === "number" && Number.isFinite(value)) {
                return String(value);
            }
            if (typeof value === "string" && value.trim() !== "") {
                return value.trim();
            }
        }
    }
    return null;
}

function normalizeArtistValue(value) {
    if (Array.isArray(value)) {
        const names = value.map((item) => {
            if (typeof item === "string") {
                return item.trim();
            }
            if (item && typeof item === "object" && typeof item.name === "string") {
                return item.name.trim();
            }
            return "";
        }).filter(Boolean);
        if (names.length === 0) {
            return undefined;
        }
        if (names.length === 1) {
            return names[0];
        }
        return names;
    }
    if (value && typeof value === "object" && typeof value.name === "string") {
        const name = value.name.trim();
        return name || undefined;
    }
    if (typeof value === "string") {
        const trimmed = value.trim();
        return trimmed || undefined;
    }
    return undefined;
}

function getSongKey(song) {
    if (!song || typeof song !== "object") {
        return null;
    }
    const source = typeof song.source === "string" && song.source.trim() !== ""
        ? song.source.trim().toLowerCase()
        : (typeof song.platform === "string" && song.platform.trim() !== ""
            ? song.platform.trim().toLowerCase()
            : "netease");
    const id = resolveSongId(song);
    if (id) {
        return `${source}:${id}`;
    }
    const name = typeof song.name === "string" ? song.name.trim().toLowerCase() : "";
    if (!name) {
        return null;
    }
    const artistValue = song.artist ?? song.artists ?? song.singers ?? song.singer;
    let artistText = "";
    if (Array.isArray(artistValue)) {
        artistText = artistValue.map((item) => {
            if (typeof item === "string") {
                return item.trim().toLowerCase();
            }
            if (item && typeof item === "object" && typeof item.name === "string") {
                return item.name.trim().toLowerCase();
            }
            return "";
        }).filter(Boolean).join(",");
    } else if (artistValue && typeof artistValue === "object" && typeof artistValue.name === "string") {
        artistText = artistValue.name.trim().toLowerCase();
    } else if (typeof artistValue === "string") {
        artistText = artistValue.trim().toLowerCase();
    }
    return `${source}:${name}::${artistText}`;
}

function sanitizeImportedSong(rawSong) {
    if (!rawSong || typeof rawSong !== "object") {
        return null;
    }
    const name = typeof rawSong.name === "string" ? rawSong.name.trim() : "";
    if (!name) {
        return null;
    }

    const normalized = { ...rawSong, name };
    const sourceCandidate = rawSong.source || rawSong.platform || rawSong.provider || rawSong.vendor;
    normalized.source = typeof sourceCandidate === "string" && sourceCandidate.trim() !== ""
        ? sourceCandidate.trim()
        : "netease";

    const resolvedId = resolveSongId(rawSong);
    if (resolvedId) {
        normalized.id = resolvedId;
    }

    const artistValue = rawSong.artist ?? rawSong.artists ?? rawSong.singers ?? rawSong.singer;
    const normalizedArtist = normalizeArtistValue(artistValue);
    if (normalizedArtist !== undefined) {
        normalized.artist = normalizedArtist;
    }

    if (normalized.album && typeof normalized.album === "object" && typeof normalized.album.name === "string") {
        normalized.album = normalized.album.name.trim();
    }

    return normalized;
}

function extractPlaylistItems(payload) {
    if (Array.isArray(payload)) {
        // 相容 music-box 陣列式歌單備份：[{ name, tracks: [{ id, title, channel }] }]
        if (payload.length > 0 && payload[0] && Array.isArray(payload[0].tracks)) {
            return payload.flatMap((pl) =>
                (Array.isArray(pl.tracks) ? pl.tracks : []).map((t) => ({
                    id: t.id,
                    name: t.title || t.name || t.id,
                    artist: t.channel || t.artist || "YouTube",
                    album: pl.name || "YouTube",
                    source: "youtube",
                    pic_id: t.id,
                    url_id: t.id,
                    lyric_id: t.id,
                    thumbnail: getYouTubeArtworkUrl({ id: t.id }),
                }))
            );
        }
        return payload;
    }
    if (payload && typeof payload === "object") {
        // 相容 Coolkidlab-Yin/music-box 匯出格式：{ app: "music-box", playlists: [{ name, tracks }] }
        if (Array.isArray(payload.playlists)) {
            return payload.playlists.flatMap((pl) =>
                (Array.isArray(pl?.tracks) ? pl.tracks : []).map((t) => ({
                    id: t.id,
                    name: t.title || t.name || t.id,
                    artist: t.channel || t.artist || "YouTube",
                    album: pl.name || "YouTube",
                    source: "youtube",
                    pic_id: t.id,
                    url_id: t.id,
                    lyric_id: t.id,
                    thumbnail: getYouTubeArtworkUrl({ id: t.id }),
                }))
            );
        }
        const possibleKeys = ["items", "songs", "playlist", "tracks", "data"];
        for (const key of possibleKeys) {
            if (Array.isArray(payload[key])) {
                return payload[key];
            }
        }
    }
    return [];
}

function updatePlaylistActionStates() {
    const hasSongs = Array.isArray(state.playlistSongs) && state.playlistSongs.length > 0;
    if (dom.exportPlaylistBtn) {
        dom.exportPlaylistBtn.disabled = !hasSongs;
        dom.exportPlaylistBtn.setAttribute("aria-disabled", hasSongs ? "false" : "true");
    }
    if (dom.mobileExportPlaylistBtn) {
        dom.mobileExportPlaylistBtn.disabled = !hasSongs;
        dom.mobileExportPlaylistBtn.setAttribute("aria-disabled", hasSongs ? "false" : "true");
    }
    if (dom.clearPlaylistBtn) {
        dom.clearPlaylistBtn.disabled = !hasSongs;
        dom.clearPlaylistBtn.setAttribute("aria-disabled", hasSongs ? "false" : "true");
    }
    if (dom.mobileClearPlaylistBtn) {
        dom.mobileClearPlaylistBtn.disabled = !hasSongs;
        dom.mobileClearPlaylistBtn.setAttribute("aria-disabled", hasSongs ? "false" : "true");
    }
}

function exportPlaylist() {
    if (!Array.isArray(state.playlistSongs) || state.playlistSongs.length === 0) {
        showNotification("播放列表为空，无法导出", "warning");
        return;
    }

    try {
        const payload = {
            meta: {
                app: "Solara",
                version: PLAYLIST_EXPORT_VERSION,
                exportedAt: new Date().toISOString(),
                itemCount: state.playlistSongs.length
            },
            items: state.playlistSongs
        };

        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const now = new Date();
        const formattedTimestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `solara-playlist-${formattedTimestamp}.json`;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
        showNotification(`已导出 ${state.playlistSongs.length} 首歌曲`, "success");
    } catch (error) {
        console.error("导出播放列表失败:", error);
        showNotification("导出失败，请稍后重试", "error");
    }
}

function handleImportedPlaylistItems(rawItems) {
    if (!Array.isArray(state.playlistSongs)) {
        state.playlistSongs = [];
    }

    const sanitizedSongs = rawItems
        .map(sanitizeImportedSong)
        .filter((song) => song && typeof song === "object");

    if (sanitizedSongs.length === 0) {
        throw new Error("NO_VALID_SONGS");
    }

    const existingKeys = new Set(
        state.playlistSongs
            .map(getSongKey)
            .filter((key) => typeof key === "string" && key !== "")
    );

    let added = 0;
    let duplicates = 0;

    sanitizedSongs.forEach((song) => {
        const key = getSongKey(song);
        if (key && existingKeys.has(key)) {
            duplicates++;
            return;
        }
        state.playlistSongs.push(song);
        if (key) {
            existingKeys.add(key);
        }
        added++;
    });

    if (added > 0) {
        renderPlaylist();
    } else {
        updatePlaylistActionStates();
    }

    return { added, duplicates };
}

function handleImportPlaylistChange(event) {
    const input = event?.target;
    const file = input?.files?.[0];
    if (!file) {
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        try {
            const text = typeof reader.result === "string" ? reader.result : "";
            if (!text) {
                throw new Error("EMPTY_FILE");
            }

            const payload = parseJSON(text, null);
            if (!payload) {
                throw new Error("INVALID_JSON");
            }

            const items = extractPlaylistItems(payload);
            if (!Array.isArray(items) || items.length === 0) {
                throw new Error("NO_SONGS");
            }

            const { added, duplicates } = handleImportedPlaylistItems(items);
            if (added > 0) {
                const duplicateHint = duplicates > 0 ? `，${duplicates} 首已存在` : "";
                showNotification(`成功导入 ${added} 首歌曲${duplicateHint}`, "success");
            } else {
                showNotification("文件中的歌曲已在播放列表中", "warning");
            }
        } catch (error) {
            console.error("导入播放列表失败:", error);
            showNotification("导入失败，请确认文件格式", "error");
        } finally {
            if (input) {
                input.value = "";
            }
        }
    };

    reader.onerror = () => {
        console.error("读取播放列表文件失败:", reader.error);
        showNotification("无法读取播放列表文件", "error");
        if (input) {
            input.value = "";
        }
    };

    reader.readAsText(file, "utf-8");
}

// 新增：渲染统一播放列表
function renderPlaylist() {
    if (!dom.playlistItems) return;

    if (state.playlistSongs.length === 0) {
        dom.playlist.classList.add("empty");
        dom.playlistItems.innerHTML = "";
        savePlayerState();
        updateFavoriteIcons();
        updatePlaylistHighlight();
        updateMobileClearPlaylistVisibility();
        updatePlaylistActionStates();
        return;
    }

    dom.playlist.classList.remove("empty");
    const playlistHtml = state.playlistSongs.map((song, index) => {
        const artistValue = Array.isArray(song.artist)
            ? song.artist.join(", ")
            : (song.artist || "未知艺术家");
        const songKey = getSongKey(song) || `playlist-${index}`;
        return `
        <div class="playlist-item" data-index="${index}" role="button" tabindex="0" aria-label="播放 ${song.name}" data-favorite-key="${songKey}">
            ${song.name} - ${artistValue}
            <button class="playlist-item-favorite favorite-toggle" type="button" data-playlist-action="favorite" data-index="${index}" data-favorite-key="${songKey}" title="收藏" aria-label="收藏">
                <i class="fa-regular fa-heart"></i>
            </button>
            <button class="playlist-item-download" type="button" data-playlist-action="download" data-index="${index}" title="下载">
                <i class="fas fa-download"></i>
            </button>
            <button class="playlist-item-remove" type="button" data-playlist-action="remove" data-index="${index}" title="从播放列表移除">
                <i class="fas fa-times"></i>
            </button>
        </div>`;
    }).join("");

    dom.playlistItems.innerHTML = playlistHtml;
    savePlayerState();
    updateFavoriteIcons();
    updatePlaylistHighlight();
    updateMobileClearPlaylistVisibility();
    updatePlaylistActionStates();
}

function ensureFavoriteSongsArray() {
    if (!Array.isArray(state.favoriteSongs)) {
        state.favoriteSongs = [];
    }
    return state.favoriteSongs;
}

function isSongFavorited(song) {
    const key = getSongKey(song);
    if (!key) {
        return false;
    }
    return ensureFavoriteSongsArray().some((item) => getSongKey(item) === key);
}

function updateFavoriteIcons() {
    const favorites = ensureFavoriteSongsArray();
    const favoriteKeys = new Set(
        favorites
            .map(getSongKey)
            .filter((key) => typeof key === "string" && key !== "")
    );

    const toggleButtons = document.querySelectorAll('.favorite-toggle[data-favorite-key]');
    toggleButtons.forEach((button) => {
        const key = button.dataset.favoriteKey;
        const isActive = key && favoriteKeys.has(key);
        button.classList.toggle('is-active', Boolean(isActive));
        button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        const icon = button.querySelector('i');
        if (icon) {
            icon.classList.toggle('fas', Boolean(isActive));
            icon.classList.toggle('far', !isActive);
            icon.classList.toggle('fa-solid', Boolean(isActive));
            icon.classList.toggle('fa-regular', !isActive);
        }
        if (isActive) {
            button.setAttribute('title', '取消收藏');
            button.setAttribute('aria-label', '取消收藏');
        } else {
            button.setAttribute('title', '收藏');
            button.setAttribute('aria-label', '收藏');
        }
    });

    if (dom.currentFavoriteToggle) {
        const currentSong = state.currentSong;
        const key = currentSong ? getSongKey(currentSong) : null;
        const isActive = key && favoriteKeys.has(key);
        dom.currentFavoriteToggle.disabled = !currentSong;
        dom.currentFavoriteToggle.setAttribute('aria-disabled', currentSong ? 'false' : 'true');
        dom.currentFavoriteToggle.classList.toggle('is-active', Boolean(isActive));
        dom.currentFavoriteToggle.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        const label = isActive ? '取消收藏当前歌曲' : '收藏当前歌曲';
        dom.currentFavoriteToggle.setAttribute('aria-label', label);
        dom.currentFavoriteToggle.setAttribute('title', label);
        const icon = dom.currentFavoriteToggle.querySelector('i');
        if (icon) {
            icon.classList.toggle('fas', Boolean(isActive));
            icon.classList.toggle('far', !isActive);
            icon.classList.toggle('fa-solid', Boolean(isActive));
            icon.classList.toggle('fa-regular', !isActive);
        }
    }
}

function switchLibraryTab(target) {
    const showFavorites = target === "favorites";

    if (Array.isArray(dom.libraryTabs) && dom.libraryTabs.length > 0) {
        dom.libraryTabs.forEach((tab) => {
            if (!(tab instanceof HTMLElement)) {
                return;
            }
            const target = tab.dataset.target === "favorites" ? "favorites" : "playlist";
            const isActive = showFavorites ? target === "favorites" : target === "playlist";
            tab.classList.toggle("active", isActive);
            tab.setAttribute("aria-selected", isActive ? "true" : "false");
        });
    }

    if (dom.playlist) {
        if (showFavorites) {
            dom.playlist.classList.remove("active");
            dom.playlist.setAttribute("hidden", "");
        } else {
            dom.playlist.classList.add("active");
            dom.playlist.removeAttribute("hidden");
        }
    }

    if (dom.favorites) {
        if (showFavorites) {
            dom.favorites.classList.add("active");
            dom.favorites.removeAttribute("hidden");
        } else {
            dom.favorites.classList.remove("active");
            dom.favorites.setAttribute("hidden", "");
        }
    }

    updateMobileLibraryActionVisibility(showFavorites);
    updateMobileClearPlaylistVisibility();
    closeImportSelectedMenu();
}

// 新增：从播放列表移除歌曲
function removeFromPlaylist(index) {
    if (index < 0 || index >= state.playlistSongs.length) return;

    const removingCurrent = state.currentPlaylist === "playlist" && state.currentTrackIndex === index;

    if (removingCurrent) {
        if (state.playlistSongs.length === 1) {
            dom.audioPlayer.pause();
            dom.audioPlayer.src = "";
            state.currentTrackIndex = -1;
            state.currentSong = null;
            state.currentAudioUrl = null;
            state.currentPlaybackTime = 0;
            state.lastSavedPlaybackTime = 0;
            dom.progressBar.value = 0;
            dom.progressBar.max = 0;
            dom.currentTimeDisplay.textContent = "00:00";
            dom.durationDisplay.textContent = "00:00";
            updateProgressBarBackground(0, 1);
            dom.currentSongTitle.textContent = "选择一首歌曲开始播放";
            updateMobileToolbarTitle();
            dom.currentSongArtist.textContent = "未知艺术家";
            showAlbumCoverPlaceholder();
            clearLyricsContent();
            if (dom.lyrics) {
                dom.lyrics.dataset.placeholder = "default";
            }
            dom.lyrics.classList.add("empty");
            updatePlayPauseButton();
        } else if (index === state.playlistSongs.length - 1) {
            state.currentTrackIndex = index - 1;
        }
    } else if (state.currentPlaylist === "playlist" && state.currentTrackIndex > index) {
        state.currentTrackIndex--;
    }

    state.playlistSongs.splice(index, 1);

    if (state.playlistSongs.length === 0) {
        dom.playlist.classList.add("empty");
        if (dom.playlistItems) {
            dom.playlistItems.innerHTML = "";
        }
        state.currentPlaylist = "playlist";
        updateMobileClearPlaylistVisibility();
    } else {
        if (state.currentPlaylist === "playlist" && state.currentTrackIndex < 0) {
            state.currentTrackIndex = 0;
        }

        renderPlaylist();

        if (removingCurrent && state.currentPlaylist === "playlist" && state.currentTrackIndex >= 0) {
            const targetIndex = Math.min(state.currentTrackIndex, state.playlistSongs.length - 1);
            state.currentTrackIndex = targetIndex;
            playPlaylistSong(targetIndex);
        } else {
            updatePlaylistHighlight();
        }
    }

    updatePlaylistActionStates();
    savePlayerState();
    showNotification("已从播放列表移除", "success");
    clearLyricsIfLibraryEmpty();
}

function addSongToPlaylist(song) {
    if (!song || typeof song !== "object") {
        return false;
    }
    if (!Array.isArray(state.playlistSongs)) {
        state.playlistSongs = [];
    }
    const key = getSongKey(song);
    const exists = state.playlistSongs.some((item) => getSongKey(item) === key);
    if (exists) {
        return false;
    }
    state.playlistSongs.push(song);
    return true;
}

function updateFavoriteActionStates() {
    const hasFavorites = Array.isArray(state.favoriteSongs) && state.favoriteSongs.length > 0;
    if (dom.exportFavoritesBtn) {
        dom.exportFavoritesBtn.disabled = !hasFavorites;
        dom.exportFavoritesBtn.setAttribute("aria-disabled", hasFavorites ? "false" : "true");
    }
    if (dom.mobileExportFavoritesBtn) {
        dom.mobileExportFavoritesBtn.disabled = !hasFavorites;
        dom.mobileExportFavoritesBtn.setAttribute("aria-disabled", hasFavorites ? "false" : "true");
    }
    if (dom.clearFavoritesBtn) {
        dom.clearFavoritesBtn.disabled = !hasFavorites;
        dom.clearFavoritesBtn.setAttribute("aria-disabled", hasFavorites ? "false" : "true");
    }
    if (dom.mobileClearFavoritesBtn) {
        dom.mobileClearFavoritesBtn.disabled = !hasFavorites;
        dom.mobileClearFavoritesBtn.setAttribute("aria-disabled", hasFavorites ? "false" : "true");
    }
    if (dom.addAllFavoritesBtn) {
        dom.addAllFavoritesBtn.disabled = !hasFavorites;
        dom.addAllFavoritesBtn.setAttribute("aria-disabled", hasFavorites ? "false" : "true");
    }
    if (dom.mobileAddAllFavoritesBtn) {
        dom.mobileAddAllFavoritesBtn.disabled = !hasFavorites;
        dom.mobileAddAllFavoritesBtn.setAttribute("aria-disabled", hasFavorites ? "false" : "true");
    }
}

function renderFavorites() {
    if (!dom.favoriteItems || !dom.favorites) {
        return;
    }

    const favorites = ensureFavoriteSongsArray();

    if (favorites.length === 0) {
        dom.favorites.classList.add("empty");
        dom.favoriteItems.innerHTML = "";
        updateFavoriteIcons();
        updateFavoriteActionStates();
        return;
    }

    dom.favorites.classList.remove("empty");
    const favoritesHtml = favorites.map((song, index) => {
        const artistValue = Array.isArray(song.artist)
            ? song.artist.join(", ")
            : (song.artist || "未知艺术家");
        const isCurrent = state.currentList === "favorite" && index === state.currentFavoriteIndex;
        const songKey = getSongKey(song) || `favorite-${index}`;
        return `
        <div class="playlist-item${isCurrent ? " current" : ""}" data-index="${index}" role="button" tabindex="0" aria-label="播放 ${song.name}" data-favorite-key="${songKey}">
            ${song.name} - ${artistValue}
            <button class="favorite-item-action favorite-item-action--add" type="button" data-favorite-action="add" data-index="${index}" title="添加到播放列表" aria-label="添加到播放列表">
                <i class="fas fa-plus"></i>
            </button>
            <button class="favorite-item-action favorite-item-action--download" type="button" data-favorite-action="download" data-index="${index}" title="下载" aria-label="下载">
                <i class="fas fa-download"></i>
            </button>
            <button class="favorite-item-action favorite-item-action--remove" type="button" data-favorite-action="remove" data-index="${index}" title="从收藏列表移除" aria-label="从收藏列表移除">
                <i class="fas fa-trash"></i>
            </button>
        </div>`;
    }).join("");

    dom.favoriteItems.innerHTML = favoritesHtml;
    updateFavoriteHighlight();
    updateFavoriteIcons();
    updateFavoriteActionStates();
}

function updateFavoriteHighlight() {
    if (!dom.favoriteItems) {
        return;
    }
    const items = dom.favoriteItems.querySelectorAll(".playlist-item");
    items.forEach((item, index) => {
        const isCurrent = state.currentList === "favorite" && index === state.currentFavoriteIndex;
        item.classList.toggle("current", isCurrent);
        item.setAttribute("aria-current", isCurrent ? "true" : "false");
        item.setAttribute("aria-pressed", isCurrent ? "true" : "false");
    });
}

function removeFavoriteAtIndex(index) {
    const favorites = ensureFavoriteSongsArray();
    if (index < 0 || index >= favorites.length) {
        return null;
    }
    const [removed] = favorites.splice(index, 1);

    if (state.currentList === "favorite") {
        if (state.currentFavoriteIndex === index) {
            if (favorites.length === 0) {
                state.currentFavoriteIndex = 0;
                state.favoritePlaybackTime = 0;
                state.favoriteLastSavedPlaybackTime = 0;
                state.currentList = "playlist";
                state.currentPlaylist = "playlist";
                savePlayerState();
            } else if (state.currentFavoriteIndex >= favorites.length) {
                state.currentFavoriteIndex = favorites.length - 1;
            }
        } else if (state.currentFavoriteIndex > index) {
            state.currentFavoriteIndex--;
        }
    }

    saveFavoriteState();
    renderFavorites();
    updatePlayModeUI();
    clearLyricsIfLibraryEmpty();
    return removed;
}

function toggleFavorite(song) {
    if (!song || typeof song !== "object") {
        return;
    }

    const normalizedSong = sanitizeImportedSong(song) || { ...song };
    const key = getSongKey(normalizedSong);
    if (!key) {
        showNotification("无法收藏该歌曲", "error");
        return;
    }

    const favorites = ensureFavoriteSongsArray();
    const existingIndex = favorites.findIndex((item) => getSongKey(item) === key);

    if (existingIndex >= 0) {
        removeFavoriteAtIndex(existingIndex);
        showNotification("已从收藏列表移除", "success");
    } else {
        favorites.push(normalizedSong);
        saveFavoriteState();
        renderFavorites();
        showNotification("已添加到收藏列表", "success");
    }
}

async function playFavoriteSong(index) {
    const favorites = ensureFavoriteSongsArray();
    if (index < 0 || index >= favorites.length) {
        return;
    }

    const song = favorites[index];
    state.currentFavoriteIndex = index;
    state.currentList = "favorite";
    state.currentPlaylist = "favorites";

    try {
        await playSong(song);
        updateFavoriteHighlight();
        updatePlayModeUI();
        saveFavoriteState();
        if (isMobileView) {
            closeMobilePanel();
        }
    } catch (error) {
        console.error("播放收藏歌曲失败:", error);
        showNotification("播放收藏歌曲失败", "error");
    }
}

function addAllFavoritesToPlaylist() {
    const favorites = ensureFavoriteSongsArray();
    if (favorites.length === 0) {
        showNotification("收藏列表为空", "warning");
        return;
    }

    if (!Array.isArray(state.playlistSongs)) {
        state.playlistSongs = [];
    }

    const existingKeys = new Set(
        state.playlistSongs
            .map(getSongKey)
            .filter((key) => typeof key === "string" && key !== "")
    );

    let added = 0;
    let duplicates = 0;

    favorites.forEach((song) => {
        const key = getSongKey(song);
        if (key && existingKeys.has(key)) {
            duplicates++;
            return;
        }
        state.playlistSongs.push(song);
        if (key) {
            existingKeys.add(key);
        }
        added++;
    });

    if (added > 0) {
        renderPlaylist();
        const duplicateHint = duplicates > 0 ? `，${duplicates} 首已存在` : "";
        showNotification(`已添加 ${added} 首收藏歌曲到播放列表${duplicateHint}`, "success");
    } else {
        updatePlaylistActionStates();
        showNotification("收藏歌曲均已在播放列表中", "warning");
    }
}

function clearFavorites() {
    const favorites = ensureFavoriteSongsArray();
    if (favorites.length === 0) {
        showNotification("收藏列表为空", "warning");
        return;
    }

    if (!window.confirm("确定清空收藏列表吗？")) {
        return;
    }

    state.favoriteSongs = [];
    state.currentFavoriteIndex = 0;
    state.favoritePlaybackTime = 0;
    state.favoriteLastSavedPlaybackTime = 0;
    if (state.currentList === "favorite") {
        state.currentList = "playlist";
        state.currentPlaylist = "playlist";
        // 如果清空时正在播放收藏列表的歌，停止播放
        dom.audioPlayer.pause();
        dom.audioPlayer.src = "";
        state.currentTrackIndex = -1;
        state.currentSong = null;
        state.currentAudioUrl = null;
        state.currentPlaybackTime = 0;
        state.lastSavedPlaybackTime = 0;
        dom.progressBar.value = 0;
        dom.progressBar.max = 0;
        dom.currentTimeDisplay.textContent = "00:00";
        dom.durationDisplay.textContent = "00:00";
        updateProgressBarBackground(0, 1);
        dom.currentSongTitle.textContent = "选择一首歌曲开始播放";
        updateMobileToolbarTitle();
        dom.currentSongArtist.textContent = "未知艺术家";
        showAlbumCoverPlaceholder();
        clearLyricsContent();
        if (dom.lyrics) {
            dom.lyrics.dataset.placeholder = "default";
        }
        dom.lyrics.classList.add("empty");
        updatePlayPauseButton();
    }
    saveFavoriteState();
    savePlayerState();
    renderFavorites();
    updateFavoriteIcons();
    updatePlayModeUI();
    showNotification("收藏列表已清空", "success");
    clearLyricsIfLibraryEmpty();
}

function exportFavorites() {
    const favorites = ensureFavoriteSongsArray();
    if (favorites.length === 0) {
        showNotification("收藏列表为空，无法导出", "warning");
        return;
    }

    try {
        const payload = {
            meta: {
                app: "Solara",
                version: FAVORITE_EXPORT_VERSION,
                exportedAt: new Date().toISOString(),
                itemCount: favorites.length,
                type: "favorites"
            },
            items: favorites
        };

        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const now = new Date();
        const formattedTimestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `solara-favorites-${formattedTimestamp}.json`;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
        showNotification(`已导出 ${favorites.length} 首收藏歌曲`, "success");
    } catch (error) {
        console.error("导出收藏列表失败:", error);
        showNotification("导出收藏列表失败", "error");
    }
}

function handleImportedFavoriteItems(rawItems) {
    const favorites = ensureFavoriteSongsArray();

    const sanitizedSongs = rawItems
        .map(sanitizeImportedSong)
        .filter((song) => song && typeof song === "object");

    if (sanitizedSongs.length === 0) {
        throw new Error("NO_VALID_SONGS");
    }

    const existingKeys = new Set(
        favorites
            .map(getSongKey)
            .filter((key) => typeof key === "string" && key !== "")
    );

    let added = 0;
    let duplicates = 0;

    sanitizedSongs.forEach((song) => {
        const key = getSongKey(song);
        if (key && existingKeys.has(key)) {
            duplicates++;
            return;
        }
        favorites.push(song);
        if (key) {
            existingKeys.add(key);
        }
        added++;
    });

    if (added > 0) {
        saveFavoriteState();
        renderFavorites();
    } else {
        updateFavoriteActionStates();
        updateFavoriteIcons();
    }

    return { added, duplicates };
}

function handleImportFavoritesChange(event) {
    const input = event?.target;
    const file = input?.files?.[0];
    if (!file) {
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        try {
            const text = typeof reader.result === "string" ? reader.result : "";
            if (!text) {
                throw new Error("EMPTY_FILE");
            }

            const payload = parseJSON(text, null);
            if (!payload) {
                throw new Error("INVALID_JSON");
            }

            const meta = payload.meta || {};
            if (meta.version && Number(meta.version) > FAVORITE_EXPORT_VERSION) {
                console.warn("收藏列表文件版本较新，尝试兼容导入");
            }

            const items = Array.isArray(payload.items)
                ? payload.items
                : extractPlaylistItems(payload);

            if (!Array.isArray(items) || items.length === 0) {
                throw new Error("NO_SONGS");
            }

            const { added, duplicates } = handleImportedFavoriteItems(items);
            if (added > 0) {
                const duplicateHint = duplicates > 0 ? `，${duplicates} 首已存在` : "";
                showNotification(`成功导入 ${added} 首收藏歌曲${duplicateHint}`, "success");
            } else {
                showNotification("文件中的歌曲已在收藏列表中", "warning");
            }
        } catch (error) {
            console.error("导入收藏列表失败:", error);
            showNotification("导入收藏列表失败，请确认文件格式", "error");
        } finally {
            if (input) {
                input.value = "";
            }
        }
    };

    reader.onerror = () => {
        console.error("读取收藏列表文件失败:", reader.error);
        showNotification("无法读取收藏列表文件", "error");
        if (input) {
            input.value = "";
        }
    };

    reader.readAsText(file, "utf-8");
}

// 新增：清空播放列表
function clearPlaylist() {
    if (state.playlistSongs.length === 0) return;

    // 无论当前是从哪个列表播放，只要播放列表清空，
    // 都需要重置播放器 UI 到空态
    const wasPlayingFromPlaylist = state.currentPlaylist === "playlist";

    dom.audioPlayer.pause();
    dom.audioPlayer.src = "";
    state.currentTrackIndex = -1;
    state.currentSong = null;
    state.currentAudioUrl = null;
    state.currentPlaybackTime = 0;
    state.lastSavedPlaybackTime = 0;
    dom.progressBar.value = 0;
    dom.progressBar.max = 0;
    dom.currentTimeDisplay.textContent = "00:00";
    dom.durationDisplay.textContent = "00:00";
    updateProgressBarBackground(0, 1);
    dom.currentSongTitle.textContent = "选择一首歌曲开始播放";
    updateMobileToolbarTitle();
    dom.currentSongArtist.textContent = "未知艺术家";
    showAlbumCoverPlaceholder();
    clearLyricsContent();
    if (dom.lyrics) {
        dom.lyrics.dataset.placeholder = "default";
    }
    dom.lyrics.classList.add("empty");
    updatePlayPauseButton();
    updateFavoriteIcons();

    state.playlistSongs = [];
    dom.playlist.classList.add("empty");
    if (dom.playlistItems) {
        dom.playlistItems.innerHTML = "";
    }
    state.currentPlaylist = "playlist";
    updateMobileClearPlaylistVisibility();
    updatePlaylistActionStates();

    savePlayerState();
    showNotification("播放列表已清空", "success");
    clearLyricsIfLibraryEmpty();
}

// 新增：播放播放列表中的歌曲
async function playPlaylistSong(index) {
    if (index < 0 || index >= state.playlistSongs.length) return;

    const song = state.playlistSongs[index];
    state.currentTrackIndex = index;
    state.currentPlaylist = "playlist";
    state.currentList = "playlist";

    try {
        await playSong(song);
        updatePlaylistHighlight();
        updatePlayModeUI();
        if (isMobileView) {
            closeMobilePanel();
        }
    } catch (error) {
        console.error("播放失败:", error);
        showNotification("播放失败，请稍后重试", "error");
    }
}

// 新增：更新播放列表高亮
function updatePlaylistHighlight() {
    if (!dom.playlistItems) return;
    const playlistItems = dom.playlistItems.querySelectorAll(".playlist-item");
    playlistItems.forEach((item, index) => {
        const isCurrent = state.currentPlaylist === "playlist" && index === state.currentTrackIndex;
        item.classList.toggle("current", isCurrent);
        item.setAttribute("aria-current", isCurrent ? "true" : "false");
        item.setAttribute("aria-pressed", isCurrent ? "true" : "false");
    });
}

// 修复：播放歌曲函数 - 支持统一播放列表
function waitForAudioReady(player) {
    if (!player) return Promise.resolve();
    if (player.readyState >= 1) {
        return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
        const cleanup = () => {
            player.removeEventListener('loadedmetadata', onLoaded);
            player.removeEventListener('error', onError);
        };
        const onLoaded = () => {
            cleanup();
            resolve();
        };
        const onError = () => {
            cleanup();
            reject(new Error('音频加载失败'));
        };
        player.addEventListener('loadedmetadata', onLoaded, { once: true });
        player.addEventListener('error', onError, { once: true });
    });
}

/* ── YouTube 三層容錯引擎（純音訊串流 -> Netease 跨音源純音訊 -> YouTube IFrame + WakeLock）── */
const ytFallback = (() => {
    let apiPromise = null;
    let player = null;
    let ready = false;
    let active = false;
    let isPlaying = false;
    let tickTimer = null;
    let pendingLoad = null;
    let wakeLockSentinel = null;

    function loadYouTubeIframeApi() {
        if (window.YT && typeof window.YT.Player === "function") {
            return Promise.resolve();
        }
        if (apiPromise) return apiPromise;
        apiPromise = new Promise((resolve, reject) => {
            const prevReady = window.onYouTubeIframeAPIReady;
            window.onYouTubeIframeAPIReady = () => {
                if (typeof prevReady === "function") {
                    try { prevReady(); } catch (_) {}
                }
                resolve();
            };
            const script = document.createElement("script");
            script.src = "https://www.youtube.com/iframe_api";
            script.async = true;
            script.onerror = () => reject(new Error("無法載入 YouTube IFrame API"));
            document.head.appendChild(script);
        });
        return apiPromise;
    }

    async function requestScreenWakeLock() {
        if (!("wakeLock" in navigator) || document.hidden || wakeLockSentinel) return;
        try {
            wakeLockSentinel = await navigator.wakeLock.request("screen");
            wakeLockSentinel.addEventListener("release", () => {
                wakeLockSentinel = null;
            });
        } catch (_) {
            wakeLockSentinel = null;
        }
    }

    function releaseScreenWakeLock() {
        if (wakeLockSentinel) {
            const s = wakeLockSentinel;
            wakeLockSentinel = null;
            s.release().catch(() => {});
        }
    }

    document.addEventListener("visibilitychange", () => {
        if (!document.hidden && active && isPlaying) {
            requestScreenWakeLock();
        } else if (document.hidden) {
            releaseScreenWakeLock();
        }
    });

    function startTick() {
        stopTick();
        tickTimer = window.setInterval(() => {
            if (!active || !ready || !player) return;
            const currentTime = getCurrentTime();
            const duration = getDuration();
            if (duration > 0) {
                dom.progressBar.max = duration;
                dom.durationDisplay.textContent = formatTime(duration);
            }
            if (!state.isSeeking) {
                dom.progressBar.value = currentTime;
                dom.currentTimeDisplay.textContent = formatTime(currentTime);
                updateProgressBarBackground(currentTime, duration);
            }
            syncLyrics();
        }, 250);
    }

    function stopTick() {
        if (tickTimer) {
            window.clearInterval(tickTimer);
            tickTimer = null;
        }
    }

    function getCurrentTime() {
        try {
            return (ready && player && typeof player.getCurrentTime === "function") ? (player.getCurrentTime() || 0) : 0;
        } catch (_) {
            return 0;
        }
    }

    function getDuration() {
        try {
            return (ready && player && typeof player.getDuration === "function") ? (player.getDuration() || 0) : 0;
        } catch (_) {
            return 0;
        }
    }

    function seekTo(seconds) {
        if (ready && player && typeof player.seekTo === "function") {
            player.seekTo(Math.max(0, seconds), true);
        }
    }

    function togglePlayPause() {
        if (!active || !ready || !player) return;
        const st = player.getPlayerState();
        if (st === window.YT?.PlayerState?.PLAYING || st === window.YT?.PlayerState?.BUFFERING) {
            player.pauseVideo();
        } else {
            player.playVideo();
        }
    }

    function stop() {
        active = false;
        isPlaying = false;
        pendingLoad = null;
        stopTick();
        releaseScreenWakeLock();
        if (ready && player && typeof player.stopVideo === "function") {
            try { player.stopVideo(); } catch (_) {}
        }
        if (dom.ytFallbackOverlay) {
            dom.ytFallbackOverlay.hidden = true;
        }
    }

    async function play(song, options = {}) {
        const { autoplay = true, startTime = 0 } = options;
        if (!song || !song.id) return false;

        // 停止 <audio> 防止重疊發聲
        try {
            dom.audioPlayer.pause();
            dom.audioPlayer.removeAttribute("src");
            dom.audioPlayer.load();
        } catch (_) {}

        active = true;
        state.currentSong = song;
        if (dom.ytFallbackOverlay) {
            dom.ytFallbackOverlay.hidden = false;
        }

        await loadYouTubeIframeApi();
        if (state.currentSong !== song || !active) return false;

        const applyLoad = () => {
            if (!player || !ready || state.currentSong !== song || !active) return;
            try {
                player.setVolume(Math.round((Number.isFinite(state.volume) ? state.volume : 0.8) * 100));
                if (autoplay) {
                    player.loadVideoById({ videoId: song.id, startSeconds: startTime || 0 });
                } else {
                    player.cueVideoById({ videoId: song.id, startSeconds: startTime || 0 });
                }
                startTick();
            } catch (err) {
                console.warn("YouTube IFrame 載入失敗", err);
            }
        };

        if (!player) {
            pendingLoad = applyLoad;
            if (dom.ytFallbackMount) {
                dom.ytFallbackMount.innerHTML = "";
                const targetDiv = document.createElement("div");
                targetDiv.id = "ytFallbackPlayerInner";
                dom.ytFallbackMount.appendChild(targetDiv);
            }
            player = new window.YT.Player("ytFallbackPlayerInner", {
                width: "100%",
                height: "100%",
                videoId: song.id,
                playerVars: {
                    playsinline: 1,
                    rel: 0,
                    autoplay: autoplay ? 1 : 0,
                    start: Math.floor(startTime || 0),
                },
                events: {
                    onReady: () => {
                        ready = true;
                        const fn = pendingLoad;
                        pendingLoad = null;
                        if (typeof fn === "function") fn();
                    },
                    onStateChange: (ev) => {
                        if (!active) return;
                        const S = window.YT?.PlayerState || {};
                        isPlaying = ev.data === S.PLAYING || ev.data === S.BUFFERING;
                        updatePlayPauseButton();
                        if (isPlaying) {
                            requestScreenWakeLock();
                        } else {
                            releaseScreenWakeLock();
                        }
                        if (ev.data === S.ENDED) {
                            const mode = getActivePlayMode();
                            if (mode === "single") {
                                player.seekTo(0, true);
                                player.playVideo();
                            } else {
                                autoPlayNext();
                            }
                        }
                    },
                    onError: () => {
                        if (!active) return;
                        showNotification("此 YouTube 影片不開放嵌入或已下架，自動跳下一首", "warning");
                        autoPlayNext();
                    },
                },
            });
        } else if (ready) {
            applyLoad();
        } else {
            pendingLoad = applyLoad;
        }

        scheduleDeferredSongAssets(song, null);
        return true;
    }

    return {
        get active() { return active; },
        get isPlaying() { return isPlaying; },
        get player() { return player; },
        getCurrentTime,
        getDuration,
        seekTo,
        togglePlayPause,
        play,
        stop,
    };
})();

function buildCrossSourceFallbackQuery(song) {
    const rawTitle = String(song?.name || "").trim();
    const rawArtist = Array.isArray(song?.artist) ? song.artist.join(" ") : String(song?.artist || "");
    const cleanArtist = rawArtist
        .replace(/\s*-\s*Topic$/i, "")
        .replace(/\s*VEVO$/i, "")
        .replace(/\s*Official$/i, "")
        .trim();

    // 處理華語 MV：周杰倫 Jay Chou【晴天 Sunny Day】Official MV
    const bracketMatch = rawTitle.match(/^([^【《「]*)[【《「]([^】》」]+)[】》」]/);
    if (bracketMatch) {
        const artistPart = bracketMatch[1].replace(/[A-Za-z0-9\-–—|｜]+/g, " ").trim() || bracketMatch[1].trim();
        const titlePart = bracketMatch[2].replace(/[A-Za-z0-9\-–—]+/g, " ").trim() || bracketMatch[2].trim();
        return `${titlePart} ${artistPart}`.trim();
    }

    const cleanedTitle = rawTitle
        .replace(/\s*[([（【［][^)\]）】］]*[)\]）】］]/g, " ")
        .replace(/\s*[|｜].*$/, "")
        .replace(/\b(official\s*(music\s*)?video|official\s*mv|official\s*audio|lyric\s*video|lyrics?|mv|hd|4k)\b/gi, "")
        .replace(/歌詞版|歌词版|完整版/g, "")
        .replace(/\s{2,}/g, " ")
        .trim();

    if (cleanedTitle.includes(" - ")) {
        return cleanedTitle.replace(" - ", " ").trim();
    }
    return `${cleanedTitle} ${cleanArtist}`.trim();
}

async function tryCrossSourcePureAudioFallback(song, quality, options = {}) {
    const { autoplay = true, startTime = 0 } = options;
    const query = buildCrossSourceFallbackQuery(song);
    if (!query || query.length < 2) return false;

    try {
        debugLog(`YouTube 串流受限，嘗試跨音源純音訊備援搜尋: ${query}`);
        const matches = await API.search(query, "netease", 5, 1);
        if (!Array.isArray(matches) || matches.length === 0) return false;

        // 依序嘗試前 2 筆結果取得可用音訊直鏈
        for (const candidate of matches.slice(0, 2)) {
            if (state.currentSong !== song) return false;
            try {
                const urlEndpoint = API.getSongUrl(candidate, quality);
                const audioData = await API.fetchJson(urlEndpoint);
                if (!audioData || !audioData.url) continue;

                const finalUrl = buildAudioProxyUrl(audioData.url) || preferHttpsUrl(audioData.url) || audioData.url;
                dom.audioPlayer.src = finalUrl;
                dom.audioPlayer.load();
                await waitForAudioReady(dom.audioPlayer);
                if (state.currentSong !== song) return false;

                state.currentAudioUrl = finalUrl;
                if (startTime > 0) setAudioCurrentTime(startTime);
                if (autoplay) {
                    await dom.audioPlayer.play();
                }
                scheduleDeferredSongAssets(song, null);
                if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA === "function") {
                    window.__SOLARA_UPDATE_MEDIA_METADATA();
                }
                showNotification("YouTube 串流節點受限，已自動切換備援純音訊播放（支援鎖屏）", "success");
                debugLog(`跨音源純音訊備援成功: ${candidate.name} (${candidate.source})`);
                return true;
            } catch (_) {
                // try next candidate
            }
        }
    } catch (err) {
        debugLog(`跨音源備援搜尋失敗: ${err.message}`);
    }
    return false;
}

async function playSong(song, options = {}) {
    const { autoplay = true, startTime = 0, preserveProgress = false, isRetry = false } = options;

    // 每次切歌先停掉前一個 YouTube IFrame 保底播放器，避免雙重發聲
    ytFallback.stop();

    window.clearTimeout(pendingPaletteTimer);
    state.audioReadyForPalette = false;
    state.pendingPaletteData = null;
    state.pendingPaletteImage = null;
    state.pendingPaletteImmediate = false;
    state.pendingPaletteReady = false;

    try {
        updateCurrentSongInfo(song, { loadArtwork: false });

        const quality = state.playbackQuality || '320';

        // ── YouTube 快速同步串流路徑 + 三層自動容錯 ──────────
        if (isYouTubeSong(song)) {
            const streamUrl = buildYouTubeStreamUrl(song.id, quality, { nocache: isRetry });
            debugLog(`YouTube 音訊串流 URL: ${streamUrl}`);

            state.currentSong = song;
            state.currentAudioUrl = streamUrl;
            const ytThumb = getYouTubeArtworkUrl(song);
            if (ytThumb) {
                state.currentArtworkUrl = toAbsoluteUrl(ytThumb);
            }

            if (state.currentList === "favorite") {
                if (!preserveProgress) {
                    state.favoritePlaybackTime = 0;
                    state.favoriteLastSavedPlaybackTime = 0;
                    safeSetLocalStorage('favoritePlaybackTime', '0');
                } else if (startTime > 0) {
                    state.favoritePlaybackTime = startTime;
                    state.favoriteLastSavedPlaybackTime = startTime;
                }
            } else {
                if (!preserveProgress) {
                    state.currentPlaybackTime = 0;
                    state.lastSavedPlaybackTime = 0;
                    safeSetLocalStorage('currentPlaybackTime', '0');
                } else if (startTime > 0) {
                    state.currentPlaybackTime = startTime;
                    state.lastSavedPlaybackTime = startTime;
                }
            }

            state.pendingSeekTime = startTime > 0 ? startTime : null;

            let fallbackTriggered = false;
            const triggerYouTubeFallback = async (reason) => {
                if (fallbackTriggered || state.currentSong !== song) return;
                fallbackTriggered = true;
                debugLog(`YouTube 第一層串流失敗 (${reason})，啟動自動容錯...`);

                // 若有自訂中繼且尚未重試，先刷新快取重試一次
                if (!isRetry && getYouTubeCustomInstances()) {
                    try {
                        await playSong(song, { ...options, isRetry: true });
                        return;
                    } catch (_) {}
                }

                // 第二層：自動匹配網易雲純音訊（仍支援手機鎖屏播放！）
                const pureAudioOk = await tryCrossSourcePureAudioFallback(song, quality, options);
                if (pureAudioOk || state.currentSong !== song) return;

                // 第三層：YouTube 官方 IFrame 內嵌播放 + WakeLock 保底（100% 可播）
                try {
                    const iframeOk = await ytFallback.play(song, options);
                    if (iframeOk && state.currentSong === song) {
                        showNotification("已切換至 YouTube 內嵌模式播放（若需鎖屏播放請在設置填入自建中繼）", "warning");
                    }
                } catch (iframeErr) {
                    console.error("YouTube 內嵌備援亦失敗:", iframeErr);
                    showNotification("目前無法播放此 YouTube 曲目，請稍後再試", "error");
                }
            };

            const onStreamError = () => {
                dom.audioPlayer.removeEventListener("canplay", cleanupStreamListeners);
                triggerYouTubeFallback("audio-error-event");
            };
            const cleanupStreamListeners = () => {
                dom.audioPlayer.removeEventListener("error", onStreamError);
                dom.audioPlayer.removeEventListener("canplay", cleanupStreamListeners);
            };
            dom.audioPlayer.addEventListener("error", onStreamError, { once: true });
            dom.audioPlayer.addEventListener("canplay", cleanupStreamListeners, { once: true });

            dom.audioPlayer.src = streamUrl;
            if (state.pendingSeekTime != null) {
                const seekTarget = state.pendingSeekTime;
                dom.audioPlayer.addEventListener('loadedmetadata', () => {
                    if (state.currentSong === song && state.pendingSeekTime != null) {
                        setAudioCurrentTime(seekTarget);
                        state.pendingSeekTime = null;
                    }
                }, { once: true });
            }

            if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA === 'function') {
                window.__SOLARA_UPDATE_MEDIA_METADATA();
            }

            let playPromise = null;
            if (autoplay) {
                playPromise = dom.audioPlayer.play();
                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch((error) => {
                        if (error && error.name === 'AbortError') {
                            cleanupStreamListeners();
                            return;
                        }
                        cleanupStreamListeners();
                        triggerYouTubeFallback(error?.message || "play-rejected");
                    });
                }
            } else {
                dom.audioPlayer.load();
                dom.audioPlayer.pause();
                updatePlayPauseButton();
            }

            scheduleDeferredSongAssets(song, playPromise);
            if (autoplay) {
                sendMusicHeartbeat("play", song);
            }
            debugLog(`開始播放 YouTube: ${song.name} @${quality}`);
            return;
        }

        let audioUrl = API.getSongUrl(song, quality);
        if (isRetry) {
            audioUrl += '&nocache=true';
        }
        debugLog(`获取音频URL: ${audioUrl}`);

        const audioData = await API.fetchJson(audioUrl);

        if (!audioData || !audioData.url) {
            throw new Error('无法获取音频播放地址');
        }

        const originalAudioUrl = audioData.url;
        const proxiedAudioUrl = buildAudioProxyUrl(originalAudioUrl);
        const preferredAudioUrl = preferHttpsUrl(originalAudioUrl);
        const candidateAudioUrls = Array.from(
            new Set([proxiedAudioUrl, preferredAudioUrl, originalAudioUrl].filter(Boolean))
        );

        const primaryAudioUrl = candidateAudioUrls[0] || originalAudioUrl;

        if (proxiedAudioUrl && proxiedAudioUrl !== originalAudioUrl) {
            debugLog(`音频地址已通过代理转换为 HTTPS: ${proxiedAudioUrl}`);
        } else if (preferredAudioUrl && preferredAudioUrl !== originalAudioUrl) {
            debugLog(`音频地址由 HTTP 升级为 HTTPS: ${preferredAudioUrl}`);
        }

        state.currentSong = song;
        state.currentAudioUrl = null;

        dom.audioPlayer.pause();

        if (state.currentList === "favorite") {
            if (!preserveProgress) {
                state.favoritePlaybackTime = 0;
                state.favoriteLastSavedPlaybackTime = 0;
                safeSetLocalStorage('favoritePlaybackTime', '0');
            } else if (startTime > 0) {
                state.favoritePlaybackTime = startTime;
                state.favoriteLastSavedPlaybackTime = startTime;
            }
        } else {
            if (!preserveProgress) {
                state.currentPlaybackTime = 0;
                state.lastSavedPlaybackTime = 0;
                safeSetLocalStorage('currentPlaybackTime', '0');
            } else if (startTime > 0) {
                state.currentPlaybackTime = startTime;
                state.lastSavedPlaybackTime = startTime;
            }
        }

        state.pendingSeekTime = startTime > 0 ? startTime : null;

        let selectedAudioUrl = null;
        let lastAudioError = null;
        let usedFallbackAudio = false;

        for (const candidateUrl of candidateAudioUrls) {
            dom.audioPlayer.src = candidateUrl;
            dom.audioPlayer.load();

            try {
                await waitForAudioReady(dom.audioPlayer);
                selectedAudioUrl = candidateUrl;
                usedFallbackAudio = candidateUrl !== primaryAudioUrl && candidateAudioUrls.length > 1;
                break;
            } catch (error) {
                lastAudioError = error;
                console.warn('音频元数据加载异常', error);

                if (candidateUrl === primaryAudioUrl && candidateAudioUrls.length > 1) {
                    debugLog('主音频地址加载失败，尝试使用备用地址');
                }
            }
        }

        if (!selectedAudioUrl) {
            throw lastAudioError || new Error('音频加载失败');
        }

        if (usedFallbackAudio) {
            debugLog(`已回退至备用音频地址: ${selectedAudioUrl}`);
            showNotification('主音频加载失败，已切换到备用音源', 'warning');
        }

        state.currentAudioUrl = selectedAudioUrl;

        if (state.pendingSeekTime != null) {
            setAudioCurrentTime(state.pendingSeekTime);
            state.pendingSeekTime = null;
        } else {
            setAudioCurrentTime(dom.audioPlayer.currentTime || 0);
        }

        state.lastSavedPlaybackTime = state.currentPlaybackTime;

        let playPromise = null;

        if (autoplay) {
            playPromise = dom.audioPlayer.play();
            if (playPromise !== undefined) {
                playPromise.catch(async error => {
                    console.error('播放失败:', error);
                    if (!isRetry) {
                        debugLog('音频播放遇到错误，尝试刷新缓存重试...');
                        try {
                            await playSong(song, { ...options, isRetry: true });
                        } catch (retryError) {
                            showNotification('播放失败，请检查网络连接', 'error');
                        }
                    } else {
                        showNotification('播放失败，请检查网络连接', 'error');
                    }
                });
            } else {
                playPromise = null;
            }
        } else {
            dom.audioPlayer.pause();
            updatePlayPauseButton();
        }

        scheduleDeferredSongAssets(song, playPromise);
        if (autoplay) {
            sendMusicHeartbeat("play", song);
        }

        debugLog(`开始播放: ${song.name} @${quality}`);

        if (typeof window.__SOLARA_UPDATE_MEDIA_METADATA === 'function') {
            window.__SOLARA_UPDATE_MEDIA_METADATA();
        }
    } catch (error) {
        console.error('播放歌曲失败:', error);
        if (!isRetry) {
            debugLog('播放歌曲失败，尝试刷新缓存重试...', error);
            return playSong(song, { ...options, isRetry: true });
        }
        throw error;
    } finally {
        savePlayerState();
    }
}

function scheduleDeferredSongAssets(song, playPromise) {
    const run = () => {
        if (state.currentSong !== song) {
            return;
        }

        updateCurrentSongInfo(song, { loadArtwork: true });
        loadLyrics(song);
        state.audioReadyForPalette = true;
        attemptPaletteApplication();
    };

    const kickoff = () => {
        if (state.currentSong !== song) {
            return;
        }

        if (typeof window.requestAnimationFrame === "function") {
            window.requestAnimationFrame(() => {
                if (state.currentSong !== song) {
                    return;
                }

                if (typeof window.requestIdleCallback === "function") {
                    window.requestIdleCallback(() => {
                        if (state.currentSong !== song) {
                            return;
                        }
                        run();
                    }, { timeout: 600 });
                } else {
                    run();
                }
            });
        } else {
            window.setTimeout(run, 0);
        }
    };

    if (playPromise && typeof playPromise.finally === "function") {
        playPromise.finally(kickoff);
    } else {
        kickoff();
    }
}

// 修复：自动播放下一首 - 支持播放模式
function autoPlayNext() {
    if (dom.audioPlayer && dom.audioPlayer.__solaraMediaSessionHandledEnded === 'skip') {
        dom.audioPlayer.__solaraMediaSessionHandledEnded = false;
        return;
    }
    const mode = getActivePlayMode();
    if (mode === "single") {
        // 单曲循环
        dom.audioPlayer.currentTime = 0;
        dom.audioPlayer.play();
        return;
    }

    playNext();
    updatePlayPauseButton();
}

// 修复：播放下一首 - 支持播放模式和统一播放列表
function playNext() {
    if (state.currentList === "favorite") {
        const favorites = ensureFavoriteSongsArray();
        if (favorites.length === 0) {
            clearLyricsIfLibraryEmpty();
            return;
        }
        const mode = state.favoritePlayMode || "list";
        let nextIndex = state.currentFavoriteIndex;
        if (mode === "random") {
            nextIndex = Math.floor(Math.random() * favorites.length);
        } else if (mode === "list") {
            nextIndex = (state.currentFavoriteIndex + 1) % favorites.length;
        }
        if (mode !== "single") {
            state.currentFavoriteIndex = nextIndex;
        }
        playFavoriteSong(state.currentFavoriteIndex);
        return;
    }

    let nextIndex = -1;
    let playlist = [];

    if (state.currentPlaylist === "playlist") {
        playlist = state.playlistSongs;
    } else if (state.currentPlaylist === "online") {
        playlist = state.onlineSongs;
    } else if (state.currentPlaylist === "search") {
        playlist = state.searchResults;
    }

    if (playlist.length === 0) {
        clearLyricsIfLibraryEmpty();
        return;
    }

    const mode = state.playMode || "list";
    if (mode === "random") {
        // 随机播放
        nextIndex = Math.floor(Math.random() * playlist.length);
    } else if (mode === "list") {
        // 列表循环
        nextIndex = (state.currentTrackIndex + 1) % playlist.length;
    } else if (mode === "single") {
        nextIndex = state.currentTrackIndex >= 0 ? state.currentTrackIndex : 0;
    }

    if (mode !== "single") {
        state.currentTrackIndex = nextIndex;
    }

    const targetIndex = mode === "single" ? state.currentTrackIndex : nextIndex;

    if (state.currentPlaylist === "playlist") {
        playPlaylistSong(targetIndex);
    } else if (state.currentPlaylist === "online") {
        playOnlineSong(targetIndex);
    } else if (state.currentPlaylist === "search") {
        playSearchResult(targetIndex);
    }
}

// 修复：播放上一首 - 支持播放模式和统一播放列表
function playPrevious() {
    if (state.currentList === "favorite") {
        const favorites = ensureFavoriteSongsArray();
        if (favorites.length === 0) {
            return;
        }
        const mode = state.favoritePlayMode || "list";
        let prevIndex = state.currentFavoriteIndex;
        if (mode === "random") {
            prevIndex = Math.floor(Math.random() * favorites.length);
        } else if (mode === "list") {
            prevIndex = state.currentFavoriteIndex - 1;
            if (prevIndex < 0) {
                prevIndex = favorites.length - 1;
            }
        }
        if (mode !== "single") {
            state.currentFavoriteIndex = prevIndex;
        }
        playFavoriteSong(state.currentFavoriteIndex);
        return;
    }

    let prevIndex = -1;
    let playlist = [];

    if (state.currentPlaylist === "playlist") {
        playlist = state.playlistSongs;
    } else if (state.currentPlaylist === "online") {
        playlist = state.onlineSongs;
    } else if (state.currentPlaylist === "search") {
        playlist = state.searchResults;
    }

    if (playlist.length === 0) return;

    const mode = state.playMode || "list";
    if (mode === "random") {
        // 随机播放
        prevIndex = Math.floor(Math.random() * playlist.length);
    } else if (mode === "list") {
        // 列表循环
        prevIndex = state.currentTrackIndex - 1;
        if (prevIndex < 0) prevIndex = playlist.length - 1;
    } else if (mode === "single") {
        prevIndex = state.currentTrackIndex >= 0 ? state.currentTrackIndex : 0;
    }

    if (mode !== "single") {
        state.currentTrackIndex = prevIndex;
    }

    const targetIndex = mode === "single" ? state.currentTrackIndex : prevIndex;

    if (state.currentPlaylist === "playlist") {
        playPlaylistSong(targetIndex);
    } else if (state.currentPlaylist === "online") {
        playOnlineSong(targetIndex);
    } else if (state.currentPlaylist === "search") {
        playSearchResult(targetIndex);
    }
}

// 修复：在线音乐播放函数
async function playOnlineSong(index) {
    const song = state.onlineSongs[index];
    if (!song) return;

    // 检查歌曲是否已在播放列表中
    const existingIndex = state.playlistSongs.findIndex(s => getSongKey(s) === getSongKey(song));

    if (existingIndex !== -1) {
        state.currentTrackIndex = existingIndex;
        state.currentPlaylist = "playlist";
        state.currentList = "playlist";
    } else {
        state.playlistSongs.push(song);
        state.currentTrackIndex = state.playlistSongs.length - 1;
        state.currentPlaylist = "playlist";
        state.currentList = "playlist";
    }

    try {
        await playSong(song);
        updatePlaylistHighlight();
        updatePlayModeUI();
        renderPlaylist();
        updatePlaylistActionStates();
        
        // 可选：如果希望继续高亮“探索雷达”中的项，保留对 updateOnlineHighlight 的调用
        // updateOnlineHighlight();
    } catch (error) {
        console.error("播放失败:", error);
        showNotification("播放失败，请稍后重试", "error");
    }
}

// 修复：更新在线音乐高亮
function updateOnlineHighlight() {
    if (!dom.playlistItems) return;
    const playlistItems = dom.playlistItems.querySelectorAll(".playlist-item");
    playlistItems.forEach((item, index) => {
        if (state.currentPlaylist === "online" && index === state.currentTrackIndex) {
            item.classList.add("current");
        } else {
            item.classList.remove("current");
        }
    });
}

const EXPLORE_RADAR_GENRES = [
    "流行",
    "摇滚",
    "古典音乐",
    "民谣",
    "电子",
    "爵士",
    "说唱",
    "乡村",
    "蓝调",
    "R&B",
    "金属",
    "嘻哈",
    "轻音乐",
];

function pickRandomExploreGenre() {
    const genres = (state.radarSettings && state.radarSettings.genres && state.radarSettings.genres.length > 0)
        ? state.radarSettings.genres
        : EXPLORE_RADAR_GENRES;
    
    const index = Math.floor(Math.random() * genres.length);
    return genres[index];
}

const EXPLORE_RADAR_SOURCES = ["netease", "kuwo"];

function pickRandomExploreSource() {
    if (!Array.isArray(EXPLORE_RADAR_SOURCES) || EXPLORE_RADAR_SOURCES.length === 0) {
        return "netease";
    }
    const index = Math.floor(Math.random() * EXPLORE_RADAR_SOURCES.length);
    return EXPLORE_RADAR_SOURCES[index];
}

/* ============================================================================
 * 個人搜尋喜好畫像與「為你推薦」引擎（跨裝置雲端同步）
 * ========================================================================== */

const IGNORED_TASTE_TERMS = new Set([
    "youtube", "未知艺术家", "未知藝術家", "unknown", "unknown artist",
    "official", "music", "mv", "lyrics", "audio", "topic",
]);

function normalizeTasteTerm(raw) {
    if (typeof raw !== "string") return "";
    const cleaned = raw
        .replace(/\s*-\s*Topic$/i, "")
        .replace(/\s*VEVO$/i, "")
        .replace(/\s*Official$/i, "")
        .replace(/\s{2,}/g, " ")
        .trim();
    if (!cleaned || cleaned.length > 40) return "";
    if (/^https?:\/\//i.test(cleaned) || isYouTubeUrlInput(cleaned)) return "";
    if (IGNORED_TASTE_TERMS.has(cleaned.toLowerCase())) return "";
    return cleaned;
}

function saveUserSearchHistory() {
    const trimmed = Array.isArray(state.userSearchHistory) ? state.userSearchHistory.slice(0, 30) : [];
    state.userSearchHistory = trimmed;
    safeSetLocalStorage("userSearchHistory", JSON.stringify(trimmed));
}

function recordSearchPreference(keyword) {
    const term = normalizeTasteTerm(keyword);
    if (!term) return;
    if (!Array.isArray(state.userSearchHistory)) {
        state.userSearchHistory = [];
    }
    const lower = term.toLowerCase();
    const now = Date.now();
    const existing = state.userSearchHistory.find(
        (item) => item && typeof item.keyword === "string" && item.keyword.toLowerCase() === lower
    );
    if (existing) {
        existing.keyword = term;
        existing.count = (Number(existing.count) || 1) + 1;
        existing.lastAt = now;
    } else {
        state.userSearchHistory.unshift({ keyword: term, count: 1, lastAt: now });
    }
    state.userSearchHistory.sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0));
    saveUserSearchHistory();
    renderTasteChips();
}

function removeSearchPreference(keyword) {
    if (!Array.isArray(state.userSearchHistory)) return;
    const lower = String(keyword || "").toLowerCase();
    state.userSearchHistory = state.userSearchHistory.filter(
        (item) => !(item && typeof item.keyword === "string" && item.keyword.toLowerCase() === lower)
    );
    saveUserSearchHistory();
    renderTasteChips();
}

function getTopTasteKeywords(limit = 8) {
    const scoreMap = new Map();
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    const addScore = (rawTerm, points, fromSearch = false) => {
        const term = normalizeTasteTerm(rawTerm);
        if (!term) return;
        const key = term.toLowerCase();
        const prev = scoreMap.get(key) || { keyword: term, score: 0, fromSearch: false };
        prev.score += points;
        if (fromSearch) {
            prev.keyword = term;
            prev.fromSearch = true;
        }
        scoreMap.set(key, prev);
    };

    // 1. 過去搜尋紀錄（最高權重 + 近期加權）
    if (Array.isArray(state.userSearchHistory)) {
        for (const entry of state.userSearchHistory) {
            if (!entry || typeof entry.keyword !== "string") continue;
            const ageDays = Math.max(0, (now - (Number(entry.lastAt) || now)) / dayMs);
            const recencyBonus = Math.max(0.5, 4 - ageDays * 0.25);
            const countWeight = Math.min(Number(entry.count) || 1, 10) * 3;
            addScore(entry.keyword, countWeight + recencyBonus, true);
        }
    }

    // 2. 收藏列表常聽藝人
    const extractArtists = (song) => {
        if (!song) return [];
        if (Array.isArray(song.artist)) return song.artist.slice(0, 2);
        if (typeof song.artist === "string") {
            return song.artist.split(/\s*[,，、\/&]\s*/).slice(0, 2);
        }
        return [];
    };

    if (Array.isArray(state.favoriteSongs)) {
        for (const song of state.favoriteSongs) {
            for (const artist of extractArtists(song)) {
                addScore(artist, 2.5, false);
            }
        }
    }

    // 3. 播放列表藝人
    if (Array.isArray(state.playlistSongs)) {
        for (const song of state.playlistSongs) {
            for (const artist of extractArtists(song)) {
                addScore(artist, 1.2, false);
            }
        }
    }

    return Array.from(scoreMap.values())
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
}

function renderTasteChips() {
    if (!dom.tasteChipsRow) return;
    const top = getTopTasteKeywords(8);
    if (top.length === 0) {
        dom.tasteChipsRow.hidden = true;
        dom.tasteChipsRow.innerHTML = "";
        return;
    }

    dom.tasteChipsRow.hidden = false;
    dom.tasteChipsRow.innerHTML = "";

    top.forEach((entry) => {
        const chip = document.createElement("span");
        chip.className = "taste-chip";
        chip.title = `搜尋「${entry.keyword}」`;

        const label = document.createElement("span");
        label.textContent = entry.keyword;
        chip.appendChild(label);

        chip.addEventListener("click", (e) => {
            if (e.target.closest(".taste-chip__remove")) return;
            if (dom.searchInput) {
                dom.searchInput.value = entry.keyword;
            }
            state.searchSource = "all";
            updateSourceLabel();
            buildSourceMenu();
            performSearch();
        });

        if (entry.fromSearch) {
            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "taste-chip__remove";
            removeBtn.title = "從搜尋喜好中移除";
            removeBtn.setAttribute("aria-label", `移除 ${entry.keyword}`);
            removeBtn.textContent = "×";
            removeBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                removeSearchPreference(entry.keyword);
            });
            chip.appendChild(removeBtn);
        }

        dom.tasteChipsRow.appendChild(chip);
    });
}

function addSingleSongToPlaylist(song, options = {}) {
    const { playNow = false, silent = false } = options;
    if (!song || typeof song !== "object") return;
    if (!Array.isArray(state.playlistSongs)) {
        state.playlistSongs = [];
    }
    const key = getSongKey(song);
    let idx = state.playlistSongs.findIndex((s) => key && getSongKey(s) === key);
    if (idx === -1) {
        const normalized = sanitizeImportedSong(song) || song;
        state.playlistSongs.push(normalized);
        idx = state.playlistSongs.length - 1;
        renderPlaylist();
        savePlayerState();
        if (!silent) {
            showNotification(`已將「${normalized.name}」加入播放列表`, "success");
        }
    } else if (!silent && !playNow) {
        showNotification("此歌曲已在播放列表中", "info");
    }

    if (playNow && idx >= 0) {
        state.currentList = "playlist";
        state.currentPlaylist = "playlist";
        playPlaylistSong(idx);
    }
}

function renderRecommendedSongs(songs, seedLabels = []) {
    if (!dom.recommendedSongsList) return;
    state.recommendedSongs = Array.isArray(songs) ? songs : [];

    if (dom.personalizedRecsSubtitle) {
        dom.personalizedRecsSubtitle.textContent = seedLabels.length > 0
            ? `根據你的喜好：${seedLabels.join("、")}`
            : "精選跨來源熱門推薦";
    }

    if (dom.addAllRecsBtn) {
        dom.addAllRecsBtn.hidden = state.recommendedSongs.length === 0;
    }

    if (state.recommendedSongs.length === 0) {
        dom.recommendedSongsList.innerHTML = '<div class="rec-empty-hint">搜尋幾首你喜歡的歌，立即為你打造專屬跨來源推薦！</div>';
        return;
    }

    dom.recommendedSongsList.innerHTML = "";
    state.recommendedSongs.forEach((song) => {
        const card = document.createElement("div");
        card.className = "rec-song-card";

        const artistName = Array.isArray(song.artist)
            ? song.artist.join(", ")
            : (song.artist || "未知藝術家");
        const badgeMeta = getSourceBadgeMeta(song.source);

        const top = document.createElement("div");
        top.className = "rec-song-card__top";
        const textWrap = document.createElement("div");
        textWrap.style.minWidth = "0";
        textWrap.style.flex = "1";

        const titleEl = document.createElement("div");
        titleEl.className = "rec-song-card__title";
        titleEl.textContent = song.name || "未知歌曲";
        titleEl.title = song.name || "";

        const artistEl = document.createElement("div");
        artistEl.className = "rec-song-card__artist";
        artistEl.textContent = artistName;
        artistEl.title = artistName;

        textWrap.appendChild(titleEl);
        textWrap.appendChild(artistEl);
        top.appendChild(textWrap);

        const footer = document.createElement("div");
        footer.className = "rec-song-card__footer";

        const badge = document.createElement("span");
        badge.className = `search-source-badge search-source-badge--${badgeMeta.key}`;
        badge.textContent = badgeMeta.label;

        const btns = document.createElement("div");
        btns.className = "rec-song-card__btns";

        const favBtn = document.createElement("button");
        favBtn.type = "button";
        favBtn.className = "rec-card-btn favorite-toggle";
        favBtn.dataset.favoriteKey = getSongKey(song) || "";
        favBtn.title = "收藏";
        favBtn.innerHTML = '<i class="far fa-heart"></i>';
        favBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleFavorite(song);
        });

        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "rec-card-btn";
        addBtn.title = "加入播放列表";
        addBtn.innerHTML = '<i class="fas fa-plus"></i>';
        addBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            addSingleSongToPlaylist(song, { playNow: false });
        });

        const playBtn = document.createElement("button");
        playBtn.type = "button";
        playBtn.className = "rec-card-btn rec-card-btn--play";
        playBtn.title = "立即播放";
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        playBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            addSingleSongToPlaylist(song, { playNow: true, silent: true });
        });

        btns.appendChild(favBtn);
        btns.appendChild(addBtn);
        btns.appendChild(playBtn);

        footer.appendChild(badge);
        footer.appendChild(btns);

        card.appendChild(top);
        card.appendChild(footer);
        dom.recommendedSongsList.appendChild(card);
    });

    if (typeof updateFavoriteIcons === "function") {
        updateFavoriteIcons();
    }
}

async function loadPersonalizedRecommendations(options = {}) {
    const { forceRefresh = false } = options;
    if (!dom.recommendedSongsList || state.isLoadingRecs) return;
    if (state.recsInitialized && !forceRefresh && state.recommendedSongs.length > 0) return;

    state.isLoadingRecs = true;
    state.recsInitialized = true;
    if (dom.refreshRecsBtn) dom.refreshRecsBtn.disabled = true;
    dom.recommendedSongsList.innerHTML = '<div class="rec-empty-hint"><i class="fas fa-spinner fa-spin"></i> 正在為你挑選專屬音樂...</div>';

    try {
        renderTasteChips();
        const topTaste = getTopTasteKeywords(6);
        let seeds = [];

        if (topTaste.length > 0) {
            // 隨機加權挑選 2 個偏好關鍵字，讓每次「換一批」都有新鮮感
            const pool = [...topTaste];
            while (seeds.length < 2 && pool.length > 0) {
                const pickIdx = Math.floor(Math.random() * Math.min(pool.length, 4));
                seeds.push(pool.splice(pickIdx, 1)[0].keyword);
            }
        } else {
            seeds = [pickRandomExploreGenre()];
        }

        const existingKeys = new Set([
            ...(Array.isArray(state.playlistSongs) ? state.playlistSongs : []).map(getSongKey),
            ...(Array.isArray(state.favoriteSongs) ? state.favoriteSongs : []).map(getSongKey),
        ].filter(Boolean));

        const settled = await Promise.allSettled(
            seeds.map((kw) => API.search(kw, "all", 10, 1))
        );

        const buckets = settled
            .filter((r) => r.status === "fulfilled" && Array.isArray(r.value) && r.value.length > 0)
            .map((r) => r.value);

        const combined = [];
        const seen = new Set(existingKeys);
        const maxLen = buckets.length > 0 ? Math.max(...buckets.map((b) => b.length)) : 0;

        for (let i = 0; i < maxLen; i += 1) {
            for (const b of buckets) {
                const song = b[i];
                if (!song) continue;
                const key = getSongKey(song);
                if (key && seen.has(key)) continue;
                if (key) seen.add(key);
                combined.push(song);
            }
        }

        // 小幅打亂前段順序讓「換一批」有感
        const picks = combined.slice(0, 18);
        for (let i = picks.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [picks[i], picks[j]] = [picks[j], picks[i]];
        }

        renderRecommendedSongs(picks.slice(0, 12), topTaste.length > 0 ? seeds : []);
    } catch (error) {
        console.warn("載入個人推薦失敗:", error);
        dom.recommendedSongsList.innerHTML = '<div class="rec-empty-hint">暫時無法載入推薦，請點擊「換一批」重試</div>';
    } finally {
        state.isLoadingRecs = false;
        if (dom.refreshRecsBtn) dom.refreshRecsBtn.disabled = false;
    }
}

function setRecsCollapsed(collapsed) {
    if (!dom.personalizedRecsSection) return;
    const isCollapsed = Boolean(collapsed);
    dom.personalizedRecsSection.classList.toggle("is-collapsed", isCollapsed);
    if (dom.toggleRecsCollapseBtn) {
        dom.toggleRecsCollapseBtn.innerHTML = isCollapsed
            ? '<i class="fas fa-chevron-down" aria-hidden="true"></i><span>展開</span>'
            : '<i class="fas fa-chevron-up" aria-hidden="true"></i><span>收合</span>';
    }
}

function addAllRecommendedToPlaylist() {
    if (!Array.isArray(state.recommendedSongs) || state.recommendedSongs.length === 0) return;
    if (!Array.isArray(state.playlistSongs)) state.playlistSongs = [];
    const existingKeys = new Set(state.playlistSongs.map(getSongKey).filter(Boolean));
    let added = 0;
    for (const song of state.recommendedSongs) {
        const key = getSongKey(song);
        if (key && existingKeys.has(key)) continue;
        if (key) existingKeys.add(key);
        state.playlistSongs.push(sanitizeImportedSong(song) || song);
        added += 1;
    }
    if (added > 0) {
        renderPlaylist();
        savePlayerState();
        showNotification(`已將 ${added} 首推薦歌曲加入播放列表`, "success");
    } else {
        showNotification("這些推薦歌曲都已在播放列表中", "info");
    }
}

// 探索雷达：優先依據用戶搜尋與聽歌喜好跨來源推薦新歌，並保留雷達風格驚喜
async function exploreOnlineMusic() {
    const desktopButton = dom.loadOnlineBtn;
    const mobileButton = dom.mobileExploreButton;
    const btnText = desktopButton ? desktopButton.querySelector(".btn-text") : null;
    const loader = desktopButton ? desktopButton.querySelector(".loader") : null;

    const setLoadingState = (isLoading) => {
        if (desktopButton) {
            desktopButton.disabled = isLoading;
            desktopButton.classList.toggle("is-loading", Boolean(isLoading));
            if (btnText) {
                btnText.style.display = isLoading ? "none" : "";
            }
            if (loader) {
                loader.style.display = isLoading ? "inline-flex" : "none";
            }
        }
        if (mobileButton) {
            mobileButton.disabled = isLoading;
            mobileButton.setAttribute("aria-disabled", isLoading ? "true" : "false");
        }
    };

    try {
        setLoadingState(true);

        const topTaste = getTopTasteKeywords(6);
        const usePersonalTaste = topTaste.length > 0 && Math.random() < 0.75;
        const keyword = usePersonalTaste
            ? topTaste[Math.floor(Math.random() * topTaste.length)].keyword
            : pickRandomExploreGenre();

        const results = await API.search(keyword, "all", 24, 1);

        if (!Array.isArray(results) || results.length === 0) {
            showNotification("探索雷达：未找到歌曲", "error");
            debugLog(`探索雷达未找到歌曲，关键词：${keyword}`);
            return;
        }

        const normalizedSongs = results.map((song) => ({
            id: song.id,
            name: song.name,
            artist: Array.isArray(song.artist) ? song.artist.join(" / ") : (song.artist || "未知艺术家"),
            album: song.album || "",
            source: song.source || "youtube",
            lyric_id: song.lyric_id || song.id,
            pic_id: song.pic_id || song.pic || song.id || "",
            url_id: song.url_id || song.id,
            thumbnail: song.thumbnail,
        }));

        const existingSongs = Array.isArray(state.playlistSongs) ? state.playlistSongs.slice() : [];
        const existingKeys = new Set(existingSongs
            .map((song) => getSongKey(song))
            .filter((key) => typeof key === "string" && key.length > 0));

        const appendedSongs = [];
        for (const song of normalizedSongs) {
            const key = getSongKey(song);
            if (key && existingKeys.has(key)) {
                continue;
            }
            appendedSongs.push(song);
            if (key) {
                existingKeys.add(key);
            }
        }

        if (appendedSongs.length === 0) {
            showNotification("探索雷达：本次未找到新的歌曲，当前列表已包含这些曲目", "info");
            debugLog(`探索雷达无新增歌曲，关键词：${keyword}`);
            return;
        }

        state.playlistSongs = existingSongs.concat(appendedSongs);
        state.onlineSongs = state.playlistSongs.slice();
        state.currentPlaylist = "playlist";
        state.currentList = "playlist";

        renderPlaylist();
        updatePlaylistHighlight();

        showNotification(
            usePersonalTaste
                ? `探索雷達：根據你的搜尋喜好「${keyword}」推薦了 ${appendedSongs.length} 首歌曲`
                : `探索雷達：新增 ${appendedSongs.length} 首「${keyword}」風格歌曲`
        );
        debugLog(`探索雷达加载成功，关键词：${keyword}（個人喜好=${usePersonalTaste}），新增歌曲数：${appendedSongs.length}`);

        const shouldAutoplay = existingSongs.length === 0 && state.playlistSongs.length > 0;
        if (shouldAutoplay) {
            await playPlaylistSong(0);
        } else {
            savePlayerState();
        }
    } catch (error) {
        console.error("探索雷达错误:", error);
        showNotification("探索雷达获取失败，请稍后重试", "error");
    } finally {
        setLoadingState(false);
    }
}

// 修复：加载歌词
async function loadLyrics(song) {
    try {
        const lyricUrl = API.getLyric(song);
        debugLog(`获取歌词URL: ${lyricUrl}`);

        const lyricData = await API.fetchJson(lyricUrl);

        if (lyricData && lyricData.lyric) {
            parseLyrics(lyricData.lyric);
            if (state.lyricsData.length > 0) {
                dom.lyrics.classList.remove("empty");
                dom.lyrics.dataset.placeholder = "default";
                debugLog(`歌词加载成功: ${state.lyricsData.length} 行`);
            } else {
                // 純文字無時間軸歌詞（如 LRCLIB plainLyrics）
                const plainLines = String(lyricData.lyric)
                    .split('\n')
                    .map((line) => line.trim())
                    .filter(Boolean);
                if (plainLines.length > 0) {
                    const escapeHtml = (str) => str
                        .replace(/&/g, "&amp;")
                        .replace(/</g, "&lt;")
                        .replace(/>/g, "&gt;")
                        .replace(/"/g, "&quot;");
                    setLyricsContentHtml(
                        plainLines.map((line) => `<div class="plain-lyric-line">${escapeHtml(line)}</div>`).join("")
                    );
                    dom.lyrics.classList.remove("empty");
                    dom.lyrics.dataset.placeholder = "default";
                    state.lyricsData = [];
                    state.currentLyricLine = -1;
                    debugLog(`純文字歌詞載入成功: ${plainLines.length} 行`);
                } else {
                    setLyricsContentHtml("<div>暂无歌词</div>");
                    dom.lyrics.classList.add("empty");
                    dom.lyrics.dataset.placeholder = "message";
                    state.lyricsData = [];
                    state.currentLyricLine = -1;
                }
            }
        } else {
            setLyricsContentHtml("<div>暂无歌词</div>");
            dom.lyrics.classList.add("empty");
            dom.lyrics.dataset.placeholder = "message";
            state.lyricsData = [];
            state.currentLyricLine = -1;
            debugLog("歌词加载失败: 无歌词数据");
        }
    } catch (error) {
        console.error("加载歌词失败:", error);
        setLyricsContentHtml("<div>歌词加载失败</div>");
        dom.lyrics.classList.add("empty");
        dom.lyrics.dataset.placeholder = "message";
        state.lyricsData = [];
        state.currentLyricLine = -1;
        debugLog(`歌词加载失败: ${error}`);
    }
}

// 修复：解析歌词（相容單／雙位數分鐘、多時間戳與 LRCLIB 標準 LRC）
function parseLyrics(lyricText) {
    const lines = String(lyricText || "").split('\n');
    const lyrics = [];
    const stampRegex = /\[(\d{1,3}):(\d{2})(?:\.(\d{1,3}))?\]/g;

    lines.forEach(line => {
        const matches = Array.from(line.matchAll(stampRegex));
        if (matches.length === 0) return;
        const text = line.replace(stampRegex, "").trim();
        if (!text) return;

        matches.forEach(match => {
            const minutes = parseInt(match[1], 10);
            const seconds = parseInt(match[2], 10);
            const msPart = (match[3] || "0").padEnd(3, '0').slice(0, 3);
            const milliseconds = parseInt(msPart, 10);
            const time = minutes * 60 + seconds + milliseconds / 1000;
            lyrics.push({ time, text });
        });
    });

    state.lyricsData = lyrics.sort((a, b) => a.time - b.time);
    if (state.lyricsData.length > 0) {
        displayLyrics();
    }
    debugLog(`解析歌词完成: ${state.lyricsData.length} 行`);
}

function setLyricsContentHtml(html) {
    if (dom.lyricsContent) {
        dom.lyricsContent.innerHTML = html;
    }
    if (dom.mobileInlineLyricsContent) {
        dom.mobileInlineLyricsContent.innerHTML = html;
    }
}

function clearLyricsContent() {
    setLyricsContentHtml("");
    state.lyricsData = [];
    state.currentLyricLine = -1;
    if (isMobileView) {
        closeMobileInlineLyrics({ force: true });
    }
}

function clearLyricsIfLibraryEmpty() {
    const playlistEmpty = !Array.isArray(state.playlistSongs) || state.playlistSongs.length === 0;
    const favoritesEmpty = !Array.isArray(state.favoriteSongs) || state.favoriteSongs.length === 0;
    if (!playlistEmpty || !favoritesEmpty) {
        return;
    }

    const player = dom.audioPlayer;
    const hasActiveAudio = Boolean(player && player.src && !player.ended && !player.paused);
    if (hasActiveAudio) {
        return;
    }

    clearLyricsContent();
    if (dom.lyrics) {
        dom.lyrics.classList.add("empty");
        dom.lyrics.dataset.placeholder = "default";
    }
}

// 修复：显示歌词
function displayLyrics() {
    const lyricsHtml = state.lyricsData.map((lyric, index) =>
        `<div data-time="${lyric.time}" data-index="${index}">${lyric.text}</div>`
    ).join("");
    setLyricsContentHtml(lyricsHtml);
    if (dom.lyrics) {
        dom.lyrics.dataset.placeholder = "default";
    }
    if (state.isMobileInlineLyricsOpen) {
        syncLyrics();
    }
}

// 修复：同步歌词
function syncLyrics() {
    if (state.lyricsData.length === 0) return;

    const currentTime = ytFallback.active ? ytFallback.getCurrentTime() : dom.audioPlayer.currentTime;
    let currentIndex = -1;

    for (let i = 0; i < state.lyricsData.length; i++) {
        if (currentTime >= state.lyricsData[i].time) {
            currentIndex = i;
        } else {
            break;
        }
    }

    if (currentIndex !== state.currentLyricLine) {
        state.currentLyricLine = currentIndex;

        const lyricTargets = [];
        if (dom.lyricsContent) {
            lyricTargets.push({
                elements: dom.lyricsContent.querySelectorAll("div[data-index]"),
                container: dom.lyricsScroll || dom.lyrics,
            });
        }
        if (dom.mobileInlineLyricsContent) {
            lyricTargets.push({
                elements: dom.mobileInlineLyricsContent.querySelectorAll("div[data-index]"),
                container: dom.mobileInlineLyricsScroll || dom.mobileInlineLyrics,
                inline: true,
            });
        }

        lyricTargets.forEach(({ elements, container, inline }) => {
            elements.forEach((element, index) => {
                if (index === currentIndex) {
                    element.classList.add("current");
                    const shouldScroll = !state.userScrolledLyrics && (!inline || state.isMobileInlineLyricsOpen);
                    if (shouldScroll) {
                        scrollToCurrentLyric(element, container);
                    }
                } else {
                    element.classList.remove("current");
                }
            });
        });
    }
}

// 新增：滚动到当前歌词 - 修复居中显示问题
function scrollToCurrentLyric(element, containerOverride) {
    const container = containerOverride || dom.lyricsScroll || dom.lyrics;
    if (!container || !element) {
        return;
    }
    const containerHeight = container.clientHeight;
    const elementRect = element.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    // 计算元素在容器内部的可视位置，避免受到 offsetParent 影响
    const elementOffsetTop = elementRect.top - containerRect.top + container.scrollTop;
    const elementHeight = elementRect.height;

    // 目标滚动位置：让当前歌词的中心与容器中心对齐
    const targetScrollTop = elementOffsetTop - (containerHeight / 2) + (elementHeight / 2);

    const maxScrollTop = container.scrollHeight - containerHeight;
    const finalScrollTop = Math.max(0, Math.min(targetScrollTop, maxScrollTop));

    if (Math.abs(container.scrollTop - finalScrollTop) > 1) {
        if (typeof container.scrollTo === "function") {
            container.scrollTo({
                top: finalScrollTop,
                behavior: 'smooth'
            });
        } else {
            container.scrollTop = finalScrollTop;
        }
    }

}

// 修复：下载歌曲
async function downloadSong(song, quality = "320") {
    try {
        showNotification("正在准备下载...");

        if (isYouTubeSong(song)) {
            const artistText = Array.isArray(song.artist) ? song.artist.join(", ") : (song.artist || "YouTube");
            const baseFilename = `${song.name || song.id} - ${artistText}`;
            const downloadUrl = buildYouTubeStreamUrl(song.id, quality, {
                download: true,
                filename: baseFilename,
            });
            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = `${baseFilename}.m4a`;
            link.target = "_blank";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showNotification("下载已开始", "success");
            return;
        }

        const audioUrl = API.getSongUrl(song, quality);
        const audioData = await API.fetchJson(audioUrl);

        if (audioData && audioData.url) {
            const proxiedAudioUrl = buildAudioProxyUrl(audioData.url);
            const preferredAudioUrl = preferHttpsUrl(audioData.url);

            if (proxiedAudioUrl !== audioData.url) {
                debugLog(`下载链接已通过代理转换为 HTTPS: ${proxiedAudioUrl}`);
            } else if (preferredAudioUrl !== audioData.url) {
                debugLog(`下载链接由 HTTP 升级为 HTTPS: ${preferredAudioUrl}`);
            }

            const downloadUrl = proxiedAudioUrl || preferredAudioUrl || audioData.url;

            const link = document.createElement("a");
            link.href = downloadUrl;
            const preferredExtension =
                quality === "999" ? "flac" : quality === "740" ? "ape" : "mp3";
            const fileExtension = (() => {
                try {
                    const url = new URL(audioData.url);
                    const pathname = url.pathname || "";
                    const match = pathname.match(/\.([a-z0-9]+)$/i);
                    if (match) {
                        return match[1];
                    }
                } catch (error) {
                    console.warn("无法从下载链接中解析扩展名:", error);
                }
                return preferredExtension;
            })();
            link.download = `${song.name} - ${Array.isArray(song.artist) ? song.artist.join(", ") : song.artist}.${fileExtension}`;
            link.target = "_blank";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            showNotification("下载已开始", "success");
        } else {
            throw new Error("无法获取下载地址");
        }
    } catch (error) {
        console.error("下载失败:", error);
        showNotification("下载失败，请稍后重试", "error");
    }
}

// 修复：移动端视图切换
function switchMobileView(view) {
    if (view === "playlist") {
        if (dom.showPlaylistBtn) {
            dom.showPlaylistBtn.classList.add("active");
        }
        if (dom.showLyricsBtn) {
            dom.showLyricsBtn.classList.remove("active");
        }
        dom.playlist.classList.add("active");
        dom.lyrics.classList.remove("active");
    } else if (view === "lyrics") {
        if (dom.showLyricsBtn) {
            dom.showLyricsBtn.classList.add("active");
        }
        if (dom.showPlaylistBtn) {
            dom.showPlaylistBtn.classList.remove("active");
        }
        dom.lyrics.classList.add("active");
        dom.playlist.classList.remove("active");
    }
    if (isMobileView && document.body) {
        document.body.setAttribute("data-mobile-panel-view", view);
        updateMobileClearPlaylistVisibility();
    }
}

// 修复：显示通知
function showNotification(message, type = "success") {
    const notification = dom.notification;
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add("show");

    setTimeout(() => {
        notification.classList.remove("show");
    }, 3000);
}

// --- 设置与探索雷达自定义 ---

function initSettings() {
    // 渲染风格列表
    renderGenreList();

    // 绑定 Logo 双击事件
    if (dom.logo) {
        dom.logo.addEventListener("dblclick", openSettingsModal);
    }
    
    // 移动端双击标题或图标打开设置 (优化移动端双击兼容性)
    let lastToolbarClick = 0;
    const handleDoubleTap = (e) => {
        const now = Date.now();
        if (now - lastToolbarClick < 300) {
            e.preventDefault();
            openSettingsModal();
        }
        lastToolbarClick = now;
    };

    if (dom.mobileToolbarTitle) {
        dom.mobileToolbarTitle.addEventListener("click", handleDoubleTap);
    }

    // 绑定按钮事件
    if (dom.closeSettingsBtn) {
        dom.closeSettingsBtn.addEventListener("click", closeSettingsModal);
    }
    if (dom.saveSettingsBtn) {
        dom.saveSettingsBtn.addEventListener("click", saveSettings);
    }
    // 绑定齿轮图标按钮
    const openBtn = dom.openSettingsBtn || document.getElementById("openSettingsBtn");
    if (openBtn) {
        openBtn.addEventListener("click", openSettingsModal);
    }
    if (dom.mobileSettingsToggle) {
        dom.mobileSettingsToggle.addEventListener("click", openSettingsModal);
    }
    if (dom.headerLogoutBtn) {
        dom.headerLogoutBtn.addEventListener("click", performLogout);
    }
    if (dom.settingsLogoutBtn) {
        dom.settingsLogoutBtn.addEventListener("click", performLogout);
    }
    if (dom.refreshRecsBtn) {
        dom.refreshRecsBtn.addEventListener("click", () => {
            loadPersonalizedRecommendations({ forceRefresh: true });
        });
    }
    if (dom.addAllRecsBtn) {
        dom.addAllRecsBtn.addEventListener("click", addAllRecommendedToPlaylist);
    }
    if (dom.toggleRecsCollapseBtn) {
        dom.toggleRecsCollapseBtn.addEventListener("click", () => {
            const collapsed = Boolean(dom.personalizedRecsSection?.classList.contains("is-collapsed"));
            setRecsCollapsed(!collapsed);
        });
    }
    // 電腦版預設收合「為你推薦」，確保下方封面、長歌單與歌詞獲得完整視窗高度
    if (!isMobileView) {
        setRecsCollapsed(true);
    }

    // 歌詞字體大小調整 + 點擊任一句同步歌詞跳轉播放進度
    const LYRICS_SCALE_KEY = "lyricsFontScale";
    let lyricsFontScale = Number.parseFloat(safeGetLocalStorage(LYRICS_SCALE_KEY) || "1");
    if (!Number.isFinite(lyricsFontScale) || lyricsFontScale < 0.8 || lyricsFontScale > 1.5) {
        lyricsFontScale = 1;
    }
    const applyLyricsScale = (scale) => {
        lyricsFontScale = Math.round(Math.min(1.45, Math.max(0.85, scale)) * 100) / 100;
        document.documentElement.style.setProperty("--lyrics-font-scale", String(lyricsFontScale));
        safeSetLocalStorage(LYRICS_SCALE_KEY, String(lyricsFontScale), { skipRemote: true });
    };
    applyLyricsScale(lyricsFontScale);
    if (dom.lyricsFontDecBtn) {
        dom.lyricsFontDecBtn.addEventListener("click", () => applyLyricsScale(lyricsFontScale - 0.1));
    }
    if (dom.lyricsFontIncBtn) {
        dom.lyricsFontIncBtn.addEventListener("click", () => applyLyricsScale(lyricsFontScale + 0.1));
    }
    const handleLyricLineClick = (event) => {
        const lineEl = event.target.closest("div[data-time]");
        if (!lineEl) return;
        const targetTime = Number.parseFloat(lineEl.dataset.time || "");
        if (!Number.isFinite(targetTime)) return;
        seekAudio(targetTime);
    };
    if (dom.lyricsContent) {
        dom.lyricsContent.addEventListener("click", handleLyricLineClick);
    }
    if (dom.mobileInlineLyricsContent) {
        dom.mobileInlineLyricsContent.addEventListener("click", handleLyricLineClick);
    }

    renderTasteChips();
    loadPersonalizedRecommendations();
    if (dom.settingsModal) {
        dom.settingsModal.addEventListener("click", (e) => {
            if (e.target === dom.settingsModal) closeSettingsModal();
        });
    }

    // 加载设置
    loadSettings();
}

function renderGenreList() {
    if (!dom.radarGenreList) return;
    
    dom.radarGenreList.innerHTML = EXPLORE_RADAR_GENRES.map(genre => `
        <div class="genre-item">
            <input type="checkbox" id="genre-${genre}" value="${genre}" checked>
            <label for="genre-${genre}" class="genre-label">${genre}</label>
        </div>
    `).join("");
}

function openSettingsModal() {
    if (dom.youtubeApiKeyInput) {
        dom.youtubeApiKeyInput.value = getYouTubeApiKey();
    }
    if (dom.youtubeInstancesInput) {
        dom.youtubeInstancesInput.value = getYouTubeCustomInstances();
    }
    if (dom.settingsModal) {
        dom.settingsModal.classList.add("show");
        dom.settingsModal.setAttribute("aria-hidden", "false");
    }
}

function closeSettingsModal() {
    if (dom.settingsModal) {
        dom.settingsModal.classList.remove("show");
        dom.settingsModal.setAttribute("aria-hidden", "true");
    }
}

async function saveSettings() {
    const selectedGenres = Array.from(dom.radarGenreList.querySelectorAll("input:checked")).map(cb => cb.value);
    
    if (selectedGenres.length === 0) {
        showNotification("请至少选择一个风格", "warning");
        return;
    }

    // 保存 YouTube 進階設定（僅存於本機瀏覽器 localStorage，不同步至雲端以保護金鑰）
    if (dom.youtubeApiKeyInput) {
        const apiKey = dom.youtubeApiKeyInput.value.trim();
        safeSetLocalStorage(YOUTUBE_API_KEY_STORAGE, apiKey, { skipRemote: true });
    }
    if (dom.youtubeInstancesInput) {
        const instances = dom.youtubeInstancesInput.value.trim();
        safeSetLocalStorage(YOUTUBE_INSTANCES_STORAGE, instances, { skipRemote: true });
    }

    state.radarSettings = {
        genres: selectedGenres
    };

    // 本地保存
    safeSetLocalStorage("radarSettings", JSON.stringify(state.radarSettings));

    // 云同步会自动被 STORAGE_KEYS_TO_SYNC 机制处理，但我们这里手动触发一次以确保即时性
    if (typeof persistStorageItems === "function") {
        persistStorageItems({
            radarSettings: JSON.stringify(state.radarSettings)
        });
    }

    showNotification("设置已保存", "success");
    closeSettingsModal();
}

async function loadSettings() {
    // 1. 从本地加载 (作为兜底)
    let localSettings = safeGetLocalStorage("radarSettings");
    if (localSettings) {
        try {
            state.radarSettings = JSON.parse(localSettings);
            applySettingsToUI();
        } catch (e) {
            console.error("解析本地设置失败:", e);
        }
    }
    // 注意：云端加载已在 bootstrapPersistentStorage 中统一处理
}

function applySettingsToUI() {
    if (!state.radarSettings || !state.radarSettings.genres || !dom.radarGenreList) return;
    
    const checkboxes = dom.radarGenreList.querySelectorAll("input[type='checkbox']");
    checkboxes.forEach(cb => {
        cb.checked = state.radarSettings.genres.includes(cb.value);
    });
}

// 在 bootstrapPersistentStorage 之后或期间初始化设置
(function() {
    const originalBootstrap = bootstrapPersistentStorage;
    bootstrapPersistentStorage = async function() {
        await originalBootstrap();
        initSettings();
    };
})();

// 如果页面没有启用云同步，也要初始化设置
document.addEventListener("DOMContentLoaded", () => {
    if (!remoteSyncEnabled) {
        initSettings();
    }
});
