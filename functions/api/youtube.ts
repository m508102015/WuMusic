/**
 * WuMusic YouTube API — Cloudflare Pages Function (/api/youtube)
 *
 * Actions:
 *   GET /api/youtube?action=search&q=...&limit=20&pageToken=...
 *     - Supports YouTube Playlist URLs, single video URLs (oEmbed), and keyword search
 *     - Uses official YouTube Data API v3 when API key is provided (header X-YouTube-Api-Key or env YOUTUBE_API_KEY)
 *     - Falls back to YouTube InnerTube + Piped + Invidious without needing an API key
 *
 *   GET /api/youtube?action=stream&id=<videoId>&br=<128|192|320|999>
 *     - Resolves and proxies pure audio stream directly to HTML5 <audio>
 *     - Full HTTP Range support (206 Partial Content) for iOS Safari / Android Chrome lock-screen playback & seeking
 *     - Multi-layer fallback: Custom instances -> YouTube InnerTube -> Piped -> Invidious (with dynamic health list)
 *
 *   GET /api/youtube?action=resolve&id=<videoId>&br=320
 *     - Returns resolved stream metadata for diagnostics / download
 *
 *   GET /api/youtube?action=lyrics&title=...&artist=...&duration=...
 *     - Cleans YouTube title/channel metadata and fetches synced LRC lyrics from LRCLIB
 */

type Env = {
  YOUTUBE_API_KEY?: string;
  YT_INSTANCES?: string;
  YT_COOKIE?: string;
};

interface SongItem {
  id: string;
  name: string;
  artist: string;
  album: string;
  pic_id: string;
  url_id: string;
  lyric_id: string;
  source: "youtube";
  duration?: number;
  thumbnail: string;
}

interface StreamCandidate {
  url: string;
  mimeType: string;
  bitrate: number;
  provider: string;
  headers?: Record<string, string>;
}

interface CachedStream {
  candidate: StreamCandidate;
  expiresAt: number;
}

const VIDEO_ID_RE = /^[\w-]{11}$/;
const VIDEO_URL_RE = /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/i;
const PLAYLIST_URL_RE = /[?&]list=([\w-]+)/i;

const PLAYLIST_MAX = 500;
const STREAM_CACHE_TTL_MS = 20 * 60 * 1000;
const INVIDIOUS_LIST_TTL_MS = 30 * 60 * 1000;
const FETCH_TIMEOUT_MS = 3500;
const STREAM_FETCH_TIMEOUT_MS = 7000;

const DEFAULT_PIPED_INSTANCES = [
  "https://api.piped.private.coffee",
  "https://pipedapi.kavin.rocks",
  "https://pipedapi.adminforge.de",
  "https://pipedapi.leptons.xyz",
  "https://api.piped.yt",
  "https://pipedapi.drgns.space",
  "https://pipedapi.owo.si",
  "https://pipedapi.ducks.party",
];

const DEFAULT_INVIDIOUS_INSTANCES = [
  "https://inv.nadeko.net",
  "https://invidious.nerdvpn.de",
  "https://yewtu.be",
  "https://invidious.privacyredirect.com",
  "https://iv.datura.network",
];

const SAFE_MEDIA_HEADERS = [
  "content-type",
  "content-length",
  "content-range",
  "accept-ranges",
  "etag",
  "last-modified",
];

const streamCache = new Map<string, CachedStream>();
let cachedInvidiousInstances: { list: string[]; expiresAt: number } | null = null;

function corsHeaders(extra: Record<string, string> = {}): Headers {
  const headers = new Headers({
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,HEAD,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Range,X-YouTube-Api-Key,X-YouTube-Instances",
    "Access-Control-Expose-Headers": "Content-Length,Content-Range,Accept-Ranges,X-YT-Stream-Provider,X-Cache-Status",
    ...extra,
  });
  return headers;
}

function jsonResponse(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  const headers = corsHeaders({
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
  return new Response(JSON.stringify(data), { status, headers });
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = FETCH_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function makeThumbnail(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

function toSong(id: string, title: string, channel: string, duration = 0): SongItem {
  return {
    id,
    name: (title || id).trim(),
    artist: (channel || "YouTube").trim(),
    album: "YouTube",
    pic_id: id,
    url_id: id,
    lyric_id: id,
    source: "youtube",
    duration: Number.isFinite(duration) && duration > 0 ? Math.round(duration) : 0,
    thumbnail: makeThumbnail(id),
  };
}

function decodeHtmlEntities(input: string): string {
  if (!input) return "";
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)));
}

function parseDurationText(text: string): number {
  if (!text) return 0;
  const parts = text.trim().split(":").map((n) => Number.parseInt(n, 10));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function parseCustomInstances(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/[\n,;]+/)
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter((s) => /^https?:\/\//i.test(s));
}

function isLikelyIOSOrSafari(userAgent: string): boolean {
  const ua = userAgent || "";
  const isIOS = /iP(ad|hone|od)/i.test(ua);
  const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|Android|CriOS|FxiOS|Edg/i.test(ua);
  return isIOS || isSafari;
}

function targetBitrateKbps(br: string): number {
  switch (br) {
    case "128":
      return 128;
    case "192":
      return 192;
    case "999":
      return 320;
    case "320":
    default:
      return 256;
  }
}

function normalizeBaseUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, "");
}

async function getDynamicInvidiousInstances(): Promise<string[]> {
  const now = Date.now();
  if (cachedInvidiousInstances && cachedInvidiousInstances.expiresAt > now) {
    return cachedInvidiousInstances.list;
  }

  try {
    const res = await fetchWithTimeout(
      "https://api.invidious.io/instances.json?sort_by=type,health",
      { headers: { Accept: "application/json", "User-Agent": "WuMusic/1.0" } },
      4000
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        const healthy: string[] = [];
        for (const entry of data) {
          if (!Array.isArray(entry) || entry.length < 2) continue;
          const meta = entry[1];
          if (
            meta &&
            meta.type === "https" &&
            meta.api === true &&
            typeof meta.uri === "string" &&
            meta.uri.startsWith("https://")
          ) {
            healthy.push(normalizeBaseUrl(meta.uri));
            if (healthy.length >= 6) break;
          }
        }
        if (healthy.length > 0) {
          const merged = Array.from(new Set([...healthy, ...DEFAULT_INVIDIOUS_INSTANCES]));
          cachedInvidiousInstances = { list: merged, expiresAt: now + INVIDIOUS_LIST_TTL_MS };
          return merged;
        }
      }
    }
  } catch {
    // Fallback to static list
  }

  cachedInvidiousInstances = {
    list: DEFAULT_INVIDIOUS_INSTANCES,
    expiresAt: now + 5 * 60 * 1000,
  };
  return DEFAULT_INVIDIOUS_INSTANCES;
}

/* ============================================================================
 * 1. VIDEO / PLAYLIST / SEARCH HANDLERS
 * ========================================================================== */

async function lookupSingleVideo(videoId: string): Promise<SongItem> {
  try {
    const watchUrl = encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`);
    const res = await fetchWithTimeout(
      `https://www.youtube.com/oembed?format=json&url=${watchUrl}`,
      { headers: { Accept: "application/json" } },
      5000
    );
    if (res.ok) {
      const info: any = await res.json();
      return toSong(videoId, info.title || videoId, info.author_name || "YouTube");
    }
  } catch {
    // fallback
  }
  return toSong(videoId, videoId, "YouTube");
}

async function fetchYoutubeOfficialApi(
  resource: string,
  params: Record<string, string>,
  apiKey: string
): Promise<{ ok: boolean; status: number; data: any }> {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${resource}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v) url.searchParams.set(k, v);
  });
  const res = await fetchWithTimeout(
    url.toString(),
    {
      headers: {
        "X-Goog-Api-Key": apiKey,
        Accept: "application/json",
      },
    },
    7000
  );
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

async function fetchPlaylistViaOfficialApi(
  listId: string,
  apiKey: string
): Promise<{ items: SongItem[]; error?: string }> {
  const tracks: SongItem[] = [];
  let pageToken = "";

  do {
    const params: Record<string, string> = {
      part: "snippet",
      maxResults: "50",
      playlistId: listId,
    };
    if (pageToken) params.pageToken = pageToken;

    const { ok, status, data } = await fetchYoutubeOfficialApi("playlistItems", params, apiKey);
    if (!ok) {
      const reason = data?.error?.errors?.[0]?.reason;
      if (reason === "playlistNotFound") {
        return { items: [], error: "找不到該播放清單（僅支援公開或不公開清單，私人清單無法讀取）" };
      }
      if (reason === "quotaExceeded") {
        return { items: [], error: "YouTube API 今日額度已用完" };
      }
      return { items: [], error: data?.error?.message || `YouTube API 錯誤 (${status})` };
    }

    const items = Array.isArray(data?.items) ? data.items : [];
    for (const item of items) {
      const snippet = item?.snippet;
      const vid = snippet?.resourceId?.videoId;
      if (!vid || !VIDEO_ID_RE.test(vid)) continue;
      if (!snippet?.videoOwnerChannelTitle) continue; // private or deleted
      tracks.push(
        toSong(
          vid,
          decodeHtmlEntities(snippet.title || vid),
          decodeHtmlEntities(snippet.videoOwnerChannelTitle)
        )
      );
    }
    pageToken = data?.nextPageToken || "";
  } while (pageToken && tracks.length < PLAYLIST_MAX);

  return { items: tracks };
}

function collectObjectsByKey(root: any, targetKey: string, out: any[] = [], max = 500): any[] {
  if (!root || typeof root !== "object" || out.length >= max) return out;
  if (Array.isArray(root)) {
    for (const item of root) {
      collectObjectsByKey(item, targetKey, out, max);
      if (out.length >= max) break;
    }
    return out;
  }
  if (targetKey in root && root[targetKey] && typeof root[targetKey] === "object") {
    out.push(root[targetKey]);
  }
  for (const key of Object.keys(root)) {
    if (key === targetKey) continue;
    const val = root[key];
    if (val && typeof val === "object") {
      collectObjectsByKey(val, targetKey, out, max);
      if (out.length >= max) break;
    }
  }
  return out;
}

function readYtText(field: any): string {
  if (!field) return "";
  if (typeof field === "string") return field;
  if (typeof field.simpleText === "string") return field.simpleText;
  if (Array.isArray(field.runs)) {
    return field.runs.map((r: any) => r?.text || "").join("");
  }
  return "";
}

async function fetchPlaylistViaInnerTube(listId: string): Promise<SongItem[]> {
  try {
    const browseId = listId.startsWith("VL") ? listId : `VL${listId}`;
    const res = await fetchWithTimeout(
      "https://www.youtube.com/youtubei/v1/browse?prettyPrint=false",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
        },
        body: JSON.stringify({
          context: {
            client: {
              clientName: "WEB",
              clientVersion: "2.20250101.00.00",
              hl: "zh-TW",
              gl: "TW",
            },
          },
          browseId,
        }),
      },
      7000
    );
    if (!res.ok) return [];
    const data = await res.json();
    const renderers = collectObjectsByKey(data, "playlistVideoRenderer", [], PLAYLIST_MAX);
    const seen = new Set<string>();
    const items: SongItem[] = [];
    for (const r of renderers) {
      const vid = r?.videoId;
      if (!vid || !VIDEO_ID_RE.test(vid) || seen.has(vid)) continue;
      if (r?.isPlayable === false) continue;
      seen.add(vid);
      const title = readYtText(r?.title);
      const artist = readYtText(r?.shortBylineText) || readYtText(r?.longBylineText) || "YouTube";
      const duration = Number(r?.lengthSeconds) || parseDurationText(readYtText(r?.lengthText));
      items.push(toSong(vid, title, artist, duration));
    }
    return items;
  } catch {
    return [];
  }
}

async function fetchPlaylistViaFallbackInstances(
  listId: string,
  customInstances: string[]
): Promise<SongItem[]> {
  const pipedList = [...customInstances, ...DEFAULT_PIPED_INSTANCES];
  for (const base of pipedList) {
    if (base.includes("{id}")) continue;
    try {
      const res = await fetchWithTimeout(
        `${normalizeBaseUrl(base)}/playlists/${encodeURIComponent(listId)}`,
        { headers: { Accept: "application/json" } },
        4500
      );
      if (!res.ok) continue;
      const data: any = await res.json();
      const related = Array.isArray(data?.relatedStreams) ? data.relatedStreams : [];
      if (related.length > 0) {
        const items: SongItem[] = [];
        for (const s of related) {
          const match = String(s?.url || "").match(VIDEO_URL_RE);
          const vid = match?.[1];
          if (!vid || !VIDEO_ID_RE.test(vid)) continue;
          items.push(toSong(vid, s.title || vid, s.uploaderName || "YouTube", Number(s.duration) || 0));
        }
        if (items.length > 0) return items;
      }
    } catch {
      // try next
    }
  }

  const invidiousList = await getDynamicInvidiousInstances();
  for (const base of [...customInstances, ...invidiousList]) {
    if (base.includes("{id}")) continue;
    try {
      const res = await fetchWithTimeout(
        `${normalizeBaseUrl(base)}/api/v1/playlists/${encodeURIComponent(listId)}`,
        { headers: { Accept: "application/json" } },
        4500
      );
      if (!res.ok) continue;
      const data: any = await res.json();
      const videos = Array.isArray(data?.videos) ? data.videos : [];
      if (videos.length > 0) {
        return videos
          .filter((v: any) => typeof v?.videoId === "string" && VIDEO_ID_RE.test(v.videoId))
          .map((v: any) => toSong(v.videoId, v.title || v.videoId, v.author || "YouTube", Number(v.lengthSeconds) || 0));
      }
    } catch {
      // try next
    }
  }

  return [];
}

async function searchViaOfficialApi(
  query: string,
  apiKey: string,
  limit: number,
  pageToken: string
): Promise<{ items: SongItem[]; nextPageToken?: string; error?: string }> {
  const params: Record<string, string> = {
    part: "snippet",
    type: "video",
    maxResults: String(Math.min(50, Math.max(1, limit))),
    q: query,
  };
  if (pageToken) params.pageToken = pageToken;

  const { ok, status, data } = await fetchYoutubeOfficialApi("search", params, apiKey);
  if (!ok) {
    const reason = data?.error?.errors?.[0]?.reason;
    return {
      items: [],
      error:
        reason === "quotaExceeded"
          ? "YouTube API 今日額度已用完，將自動嘗試免金鑰搜尋"
          : data?.error?.message || `YouTube API 錯誤 (${status})`,
    };
  }

  const items: SongItem[] = [];
  for (const entry of Array.isArray(data?.items) ? data.items : []) {
    const vid = entry?.id?.videoId;
    if (!vid || !VIDEO_ID_RE.test(vid)) continue;
    items.push(
      toSong(
        vid,
        decodeHtmlEntities(entry?.snippet?.title || vid),
        decodeHtmlEntities(entry?.snippet?.channelTitle || "YouTube")
      )
    );
  }
  return { items, nextPageToken: data?.nextPageToken || undefined };
}

async function searchViaInnerTube(query: string, limit: number): Promise<SongItem[]> {
  try {
    const res = await fetchWithTimeout(
      "https://www.youtube.com/youtubei/v1/search?prettyPrint=false",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
        },
        body: JSON.stringify({
          context: {
            client: {
              clientName: "WEB",
              clientVersion: "2.20250101.00.00",
              hl: "zh-TW",
              gl: "TW",
            },
          },
          query,
          params: "EgIQAQ%3D%3D", // Videos only
        }),
      },
      7000
    );
    if (!res.ok) return [];
    const data = await res.json();
    const renderers = collectObjectsByKey(data, "videoRenderer", [], limit * 2);
    const seen = new Set<string>();
    const items: SongItem[] = [];

    for (const r of renderers) {
      const vid = r?.videoId;
      if (!vid || !VIDEO_ID_RE.test(vid) || seen.has(vid)) continue;
      seen.add(vid);
      const title = readYtText(r?.title);
      const artist =
        readYtText(r?.ownerText) || readYtText(r?.longBylineText) || readYtText(r?.shortBylineText) || "YouTube";
      const duration = parseDurationText(readYtText(r?.lengthText));
      items.push(toSong(vid, title, artist, duration));
      if (items.length >= limit) break;
    }
    return items;
  } catch {
    return [];
  }
}

async function searchViaFallbackInstances(
  query: string,
  limit: number,
  customInstances: string[]
): Promise<SongItem[]> {
  for (const base of [...customInstances, ...DEFAULT_PIPED_INSTANCES]) {
    if (base.includes("{id}")) continue;
    try {
      const res = await fetchWithTimeout(
        `${normalizeBaseUrl(base)}/search?q=${encodeURIComponent(query)}&filter=videos`,
        { headers: { Accept: "application/json" } },
        4500
      );
      if (!res.ok) continue;
      const data: any = await res.json();
      const rawItems = Array.isArray(data?.items) ? data.items : [];
      const items: SongItem[] = [];
      for (const s of rawItems) {
        const match = String(s?.url || "").match(VIDEO_URL_RE);
        const vid = match?.[1];
        if (!vid || !VIDEO_ID_RE.test(vid)) continue;
        items.push(toSong(vid, s.title || vid, s.uploaderName || "YouTube", Number(s.duration) || 0));
        if (items.length >= limit) break;
      }
      if (items.length > 0) return items;
    } catch {
      // try next
    }
  }

  const invidiousList = await getDynamicInvidiousInstances();
  for (const base of [...customInstances, ...invidiousList]) {
    if (base.includes("{id}")) continue;
    try {
      const res = await fetchWithTimeout(
        `${normalizeBaseUrl(base)}/api/v1/search?q=${encodeURIComponent(query)}&type=video`,
        { headers: { Accept: "application/json" } },
        4500
      );
      if (!res.ok) continue;
      const data: any = await res.json();
      if (!Array.isArray(data)) continue;
      const items: SongItem[] = [];
      for (const v of data) {
        if (typeof v?.videoId !== "string" || !VIDEO_ID_RE.test(v.videoId)) continue;
        items.push(toSong(v.videoId, v.title || v.videoId, v.author || "YouTube", Number(v.lengthSeconds) || 0));
        if (items.length >= limit) break;
      }
      if (items.length > 0) return items;
    } catch {
      // try next
    }
  }

  return [];
}

async function handleSearch(request: Request, url: URL, env: Env): Promise<Response> {
  const q = (url.searchParams.get("q") || "").trim();
  if (!q) {
    return jsonResponse({ type: "search", items: [], error: "缺少搜尋關鍵字或連結" }, 400);
  }

  const limit = Math.min(50, Math.max(1, Number.parseInt(url.searchParams.get("limit") || "20", 10) || 20));
  const pageToken = (url.searchParams.get("pageToken") || "").trim();
  const apiKey = (
    request.headers.get("X-YouTube-Api-Key") ||
    url.searchParams.get("apiKey") ||
    env.YOUTUBE_API_KEY ||
    ""
  ).trim();
  const customInstances = parseCustomInstances(
    request.headers.get("X-YouTube-Instances") || url.searchParams.get("instances") || env.YT_INSTANCES
  );

  const videoId = q.match(VIDEO_URL_RE)?.[1] || (VIDEO_ID_RE.test(q) ? q : undefined);
  const listId = q.match(PLAYLIST_URL_RE)?.[1];

  // 1. Playlist URL (skip RD auto-mix playlists)
  if (listId && !listId.startsWith("RD")) {
    let items: SongItem[] = [];
    let note = "";
    if (apiKey) {
      const official = await fetchPlaylistViaOfficialApi(listId, apiKey);
      items = official.items;
      if (official.error) note = official.error;
    }
    if (items.length === 0) {
      items = await fetchPlaylistViaInnerTube(listId);
    }
    if (items.length === 0) {
      items = await fetchPlaylistViaFallbackInstances(listId, customInstances);
    }
    if (items.length > 0 || !videoId) {
      return jsonResponse({
        type: "playlist",
        items,
        provider: apiKey && !note ? "youtube-data-api" : "innertube-or-fallback",
        ...(note && items.length === 0 ? { error: note } : {}),
      });
    }
  }

  // 2. Single video URL
  if (videoId && (VIDEO_URL_RE.test(q) || /^https?:\/\//i.test(q))) {
    const song = await lookupSingleVideo(videoId);
    return jsonResponse({ type: "video", items: [song], provider: "oembed" });
  }

  // 3. Keyword search
  let warning = "";
  if (apiKey) {
    const official = await searchViaOfficialApi(q, apiKey, limit, pageToken);
    if (official.items.length > 0) {
      return jsonResponse({
        type: "search",
        items: official.items,
        nextPageToken: official.nextPageToken,
        provider: "youtube-data-api",
      });
    }
    if (official.error) warning = official.error;
  }

  // InnerTube direct search (no API key needed)
  let items = await searchViaInnerTube(q, limit);
  let provider = "innertube";

  if (items.length === 0) {
    items = await searchViaFallbackInstances(q, limit, customInstances);
    provider = "fallback-instance";
  }

  return jsonResponse({
    type: "search",
    items,
    provider,
    ...(warning ? { warning } : {}),
  });
}

/* ============================================================================
 * 2. AUDIO STREAM RESOLUTION & RANGE PROXY
 * ========================================================================== */

function rankCandidates(
  candidates: StreamCandidate[],
  targetKbps: number,
  preferMp4Only: boolean
): StreamCandidate[] {
  const isMp4 = (mime: string) => /mp4|m4a|aac/i.test(mime);
  const isAudioOnly = (mime: string) => /^audio\//i.test(mime);

  return [...candidates].sort((a, b) => {
    // 1. Strictly prefer mp4/m4a on iOS/Safari, and mildly prefer everywhere for broadest compatibility
    const aMp4 = isMp4(a.mimeType) ? 1 : 0;
    const bMp4 = isMp4(b.mimeType) ? 1 : 0;
    if (aMp4 !== bMp4) return bMp4 - aMp4;

    // 2. Prefer pure audio over muxed video/mp4 (itag 18)
    const aAudio = isAudioOnly(a.mimeType) ? 1 : 0;
    const bAudio = isAudioOnly(b.mimeType) ? 1 : 0;
    if (aAudio !== bAudio) return bAudio - aAudio;

    // 3. If iOS/Safari and neither is mp4, keep order
    if (preferMp4Only && !aMp4 && !bMp4) return 0;

    // 4. Closest bitrate to requested quality
    const aDiff = Math.abs((a.bitrate || 128) - targetKbps);
    const bDiff = Math.abs((b.bitrate || 128) - targetKbps);
    return aDiff - bDiff;
  });
}

const INNERTUBE_CLIENTS = [
  {
    name: "innertube-tv-embedded",
    userAgent: "Mozilla/5.0 (ChromiumStylePlatform) Cobalt/Version",
    body: (videoId: string) => ({
      videoId,
      contentCheckOk: true,
      racyCheckOk: true,
      context: {
        client: {
          clientName: "TVHTML5_SIMPLY_EMBEDDED_PLAYER",
          clientVersion: "2.0",
          hl: "zh-TW",
          gl: "TW",
        },
        thirdParty: {
          embedUrl: "https://www.youtube.com/",
        },
      },
    }),
  },
  {
    name: "innertube-android-vr",
    userAgent: "com.google.android.apps.youtube.vr.oculus/1.60.19 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip",
    body: (videoId: string) => ({
      videoId,
      contentCheckOk: true,
      racyCheckOk: true,
      context: {
        client: {
          clientName: "ANDROID_VR",
          clientVersion: "1.60.19",
          deviceMake: "Oculus",
          deviceModel: "Quest 3",
          osName: "Android",
          osVersion: "12L",
          androidSdkVersion: 32,
          hl: "zh-TW",
          gl: "TW",
        },
      },
    }),
  },
  {
    name: "innertube-ios",
    userAgent: "com.google.ios.youtube/19.45.4 (iPhone16,2; U; CPU iOS 18_1_0 like Mac OS X;)",
    body: (videoId: string) => ({
      videoId,
      contentCheckOk: true,
      racyCheckOk: true,
      context: {
        client: {
          clientName: "IOS",
          clientVersion: "19.45.4",
          deviceMake: "Apple",
          deviceModel: "iPhone16,2",
          osName: "iPhone",
          osVersion: "18.1.0.22B83",
          hl: "zh-TW",
          gl: "TW",
        },
      },
    }),
  },
];

async function resolveFromInnerTube(
  videoId: string,
  targetKbps: number,
  preferMp4Only: boolean,
  ytCookie = ""
): Promise<StreamCandidate[]> {
  const found: StreamCandidate[] = [];

  for (const client of INNERTUBE_CLIENTS) {
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "User-Agent": client.userAgent,
        Origin: "https://www.youtube.com",
      };
      if (ytCookie) {
        headers["Cookie"] = ytCookie;
      }

      const res = await fetchWithTimeout(
        "https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
        {
          method: "POST",
          headers,
          body: JSON.stringify(client.body(videoId)),
        },
        3500
      );
      if (!res.ok) continue;
      const data: any = await res.json();
      if (data?.playabilityStatus?.status !== "OK") continue;

      const streamingData = data?.streamingData;
      if (!streamingData) continue;

      const adaptive = Array.isArray(streamingData.adaptiveFormats) ? streamingData.adaptiveFormats : [];
      const muxed = Array.isArray(streamingData.formats) ? streamingData.formats : [];

      for (const fmt of adaptive) {
        if (!fmt?.url || typeof fmt.mimeType !== "string") continue;
        if (!fmt.mimeType.startsWith("audio/")) continue;
        const mime = fmt.mimeType.split(";")[0].trim();
        if (preferMp4Only && !/mp4|m4a|aac/i.test(mime)) continue;
        found.push({
          url: fmt.url,
          mimeType: mime,
          bitrate: Math.round((Number(fmt.bitrate) || 128000) / 1000),
          provider: client.name,
          headers: { "User-Agent": client.userAgent },
        });
      }

      // Muxed MP4 (e.g. itag 18) works inside <audio> on iOS & Android and rarely requires PO tokens
      for (const fmt of muxed) {
        if (!fmt?.url || typeof fmt.mimeType !== "string") continue;
        if (!fmt.mimeType.includes("mp4")) continue;
        found.push({
          url: fmt.url,
          mimeType: "audio/mp4",
          bitrate: Math.round((Number(fmt.bitrate) || 128000) / 1000),
          provider: `${client.name}-muxed`,
          headers: { "User-Agent": client.userAgent },
        });
      }

      if (found.length > 0) break;
    } catch {
      // try next client
    }
  }

  return rankCandidates(found, targetKbps, preferMp4Only);
}

async function resolveFromPipedInstance(
  baseUrl: string,
  videoId: string,
  targetKbps: number,
  preferMp4Only: boolean
): Promise<StreamCandidate[]> {
  const base = normalizeBaseUrl(baseUrl);
  try {
    const res = await fetchWithTimeout(
      `${base}/streams/${encodeURIComponent(videoId)}`,
      { headers: { Accept: "application/json", "User-Agent": "WuMusic/1.0" } },
      4500
    );
    if (!res.ok) return [];
    const data: any = await res.json();
    const audioStreams = Array.isArray(data?.audioStreams) ? data.audioStreams : [];
    const candidates: StreamCandidate[] = [];

    for (const s of audioStreams) {
      if (!s?.url || typeof s.url !== "string") continue;
      const mime = String(s.mimeType || "audio/mp4").split(";")[0].trim();
      if (preferMp4Only && !/mp4|m4a|aac/i.test(mime)) continue;
      const bitrate = Number(s.bitrate) > 1000 ? Math.round(Number(s.bitrate) / 1000) : Number(s.bitrate) || 128;
      candidates.push({
        url: s.url,
        mimeType: mime,
        bitrate,
        provider: `piped:${new URL(base).hostname}`,
      });
    }
    return rankCandidates(candidates, targetKbps, preferMp4Only);
  } catch {
    return [];
  }
}

async function resolveFromInvidiousInstance(
  baseUrl: string,
  videoId: string,
  targetKbps: number,
  preferMp4Only: boolean
): Promise<StreamCandidate[]> {
  const base = normalizeBaseUrl(baseUrl);
  try {
    const res = await fetchWithTimeout(
      `${base}/api/v1/videos/${encodeURIComponent(videoId)}?local=true`,
      { headers: { Accept: "application/json", "User-Agent": "WuMusic/1.0" } },
      4500
    );
    if (!res.ok) return [];
    const data: any = await res.json();
    const adaptive = Array.isArray(data?.adaptiveFormats) ? data.adaptiveFormats : [];
    const formats = Array.isArray(data?.formatStreams) ? data.formatStreams : [];
    const host = new URL(base).hostname;
    const candidates: StreamCandidate[] = [];

    for (const f of adaptive) {
      const type = String(f?.type || "");
      if (!type.startsWith("audio/") || !f?.url) continue;
      const mime = type.split(";")[0].trim();
      if (preferMp4Only && !/mp4|m4a|aac/i.test(mime)) continue;
      const resolvedUrl = f.url.startsWith("/") ? `${base}${f.url}` : f.url;
      const bitrate = Math.round((Number(f.bitrate) || 128000) / 1000);
      candidates.push({
        url: resolvedUrl,
        mimeType: mime,
        bitrate,
        provider: `invidious:${host}`,
      });
    }

    for (const f of formats) {
      const type = String(f?.type || "");
      if (!type.includes("mp4") || !f?.url) continue;
      const resolvedUrl = f.url.startsWith("/") ? `${base}${f.url}` : f.url;
      candidates.push({
        url: resolvedUrl,
        mimeType: "audio/mp4",
        bitrate: 128,
        provider: `invidious-muxed:${host}`,
      });
    }

    return rankCandidates(candidates, targetKbps, preferMp4Only);
  } catch {
    return [];
  }
}

async function resolveFromCustomInstances(
  customInstances: string[],
  videoId: string,
  targetKbps: number,
  preferMp4Only: boolean
): Promise<StreamCandidate[]> {
  const results: StreamCandidate[] = [];
  for (const entry of customInstances) {
    // Support direct audio proxy URL template e.g. https://my-yt-proxy.example.com/stream/{id}
    if (entry.includes("{id}")) {
      results.push({
        url: entry.replace(/\{id\}/g, encodeURIComponent(videoId)),
        mimeType: "audio/mp4",
        bitrate: targetKbps,
        provider: "custom-direct",
      });
      continue;
    }

    // Try Piped API style first, then Invidious API style
    const piped = await resolveFromPipedInstance(entry, videoId, targetKbps, preferMp4Only);
    if (piped.length > 0) {
      results.push(...piped);
      continue;
    }
    const inv = await resolveFromInvidiousInstance(entry, videoId, targetKbps, preferMp4Only);
    if (inv.length > 0) {
      results.push(...inv);
    }
  }
  return results;
}

async function tryProxyCandidate(
  candidate: StreamCandidate,
  request: Request,
  isDownload: boolean,
  downloadFilename: string
): Promise<Response | null> {
  const upstreamHeaders: Record<string, string> = {
    "User-Agent":
      candidate.headers?.["User-Agent"] ||
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    Accept: "*/*",
  };

  const rangeHeader = request.headers.get("Range");
  if (rangeHeader) {
    upstreamHeaders["Range"] = rangeHeader;
  }

  try {
    const upstream = await fetchWithTimeout(
      candidate.url,
      {
        method: request.method === "HEAD" ? "HEAD" : "GET",
        headers: upstreamHeaders,
        redirect: "follow",
      },
      STREAM_FETCH_TIMEOUT_MS
    );

    if (upstream.status !== 200 && upstream.status !== 206) {
      return null;
    }

    const upstreamType = (upstream.headers.get("content-type") || "").toLowerCase();
    // Reject HTML/JSON error pages disguised as 200
    if (upstreamType.includes("text/html") || upstreamType.includes("application/json")) {
      return null;
    }

    const responseHeaders = corsHeaders({
      "X-YT-Stream-Provider": candidate.provider,
      "Cache-Control": "private, max-age=600",
    });

    for (const h of SAFE_MEDIA_HEADERS) {
      const val = upstream.headers.get(h);
      if (val) responseHeaders.set(h, val);
    }

    if (!responseHeaders.has("accept-ranges")) {
      responseHeaders.set("Accept-Ranges", "bytes");
    }

    // Ensure clean audio MIME type for <audio> compatibility (especially iOS Safari)
    const ct = responseHeaders.get("content-type") || candidate.mimeType || "audio/mp4";
    if (ct.startsWith("video/mp4") || ct === "application/octet-stream") {
      responseHeaders.set("Content-Type", "audio/mp4");
    } else if (!responseHeaders.has("content-type")) {
      responseHeaders.set("Content-Type", candidate.mimeType || "audio/mp4");
    }

    if (isDownload) {
      const ext = (responseHeaders.get("content-type") || "").includes("webm") ? "webm" : "m4a";
      const safeName = (downloadFilename || "youtube-audio").replace(/[\\/:*?"<>|]+/g, "_").trim();
      const finalName = safeName.endsWith(`.${ext}`) ? safeName : `${safeName}.${ext}`;
      responseHeaders.set(
        "Content-Disposition",
        `attachment; filename="audio.${ext}"; filename*=UTF-8''${encodeURIComponent(finalName)}`
      );
    }

    return new Response(request.method === "HEAD" ? null : upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  } catch {
    return null;
  }
}

async function resolveAndStream(
  request: Request,
  url: URL,
  env: Env,
  resolveOnly: boolean
): Promise<Response> {
  const videoId = (url.searchParams.get("id") || "").trim();
  if (!VIDEO_ID_RE.test(videoId)) {
    return jsonResponse({ error: "無效的 YouTube 影片 ID" }, 400);
  }

  const br = url.searchParams.get("br") || "320";
  const targetKbps = targetBitrateKbps(br);
  const nocache = url.searchParams.get("nocache") === "true";
  const isDownload = url.searchParams.get("download") === "1";
  const downloadFilename = url.searchParams.get("filename") || videoId;
  const preferMp4Only = isLikelyIOSOrSafari(request.headers.get("User-Agent") || "");
  const customInstances = parseCustomInstances(
    request.headers.get("X-YouTube-Instances") || url.searchParams.get("instances") || env.YT_INSTANCES
  );

  const cacheKey = `${videoId}:${br}:${preferMp4Only ? "mp4" : "any"}:${customInstances.join("|")}`;

  // 1. Check in-memory URL cache first (super fast for iOS Range chunks!)
  if (!nocache) {
    const cached = streamCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      if (resolveOnly) {
        return jsonResponse({
          id: videoId,
          proxyUrl: `/api/youtube?action=stream&id=${encodeURIComponent(videoId)}&br=${encodeURIComponent(br)}`,
          mimeType: cached.candidate.mimeType,
          bitrate: cached.candidate.bitrate,
          provider: cached.candidate.provider,
          cached: true,
        });
      }
      const proxied = await tryProxyCandidate(cached.candidate, request, isDownload, downloadFilename);
      if (proxied) {
        proxied.headers.set("X-Cache-Status", "HIT");
        return proxied;
      }
      // Cached upstream URL expired or blocked -> evict
      streamCache.delete(cacheKey);
    }
  }

  const triedUrls = new Set<string>();
  const tryCandidates = async (candidates: StreamCandidate[]): Promise<Response | null> => {
    for (const candidate of candidates.slice(0, 4)) {
      if (!candidate.url || triedUrls.has(candidate.url)) continue;
      triedUrls.add(candidate.url);

      if (resolveOnly) {
        // Verify candidate with a tiny Range probe before returning
        const probeReq = new Request(request.url, {
          method: "GET",
          headers: { Range: "bytes=0-1", "User-Agent": request.headers.get("User-Agent") || "" },
        });
        const probeRes = await tryProxyCandidate(candidate, probeReq, false, "");
        if (probeRes) {
          probeRes.body?.cancel?.().catch(() => {});
          streamCache.set(cacheKey, { candidate, expiresAt: Date.now() + STREAM_CACHE_TTL_MS });
          return jsonResponse({
            id: videoId,
            proxyUrl: `/api/youtube?action=stream&id=${encodeURIComponent(videoId)}&br=${encodeURIComponent(br)}`,
            mimeType: candidate.mimeType,
            bitrate: candidate.bitrate,
            provider: candidate.provider,
            cached: false,
          });
        }
        continue;
      }

      const proxied = await tryProxyCandidate(candidate, request, isDownload, downloadFilename);
      if (proxied) {
        streamCache.set(cacheKey, { candidate, expiresAt: Date.now() + STREAM_CACHE_TTL_MS });
        proxied.headers.set("X-Cache-Status", "MISS");
        return proxied;
      }
    }
    return null;
  };

  // Layer 1: User Custom Instances
  if (customInstances.length > 0) {
    const customCandidates = await resolveFromCustomInstances(customInstances, videoId, targetKbps, preferMp4Only);
    const res = await tryCandidates(customCandidates);
    if (res) return res;
  }

  // Layer 2: YouTube InnerTube Direct (with optional YT_COOKIE)
  const ytCookie = (env.YT_COOKIE || "").trim();
  const innerTubeCandidates = await resolveFromInnerTube(videoId, targetKbps, preferMp4Only, ytCookie);
  const innerRes = await tryCandidates(innerTubeCandidates);
  if (innerRes) return innerRes;

  // Layer 3 & 4: Parallel Race across top Piped + Invidious instances (fast fail within ~3.5s instead of 40s!)
  const invidiousList = await getDynamicInvidiousInstances();
  const raceTasks: Array<Promise<StreamCandidate[]>> = [
    ...DEFAULT_PIPED_INSTANCES.slice(0, 4).map((base) =>
      resolveFromPipedInstance(base, videoId, targetKbps, preferMp4Only)
    ),
    ...invidiousList.slice(0, 3).map((base) =>
      resolveFromInvidiousInstance(base, videoId, targetKbps, preferMp4Only)
    ),
  ];

  const settled = await Promise.allSettled(raceTasks);
  const pooledCandidates: StreamCandidate[] = [];
  for (const item of settled) {
    if (item.status === "fulfilled" && item.value.length > 0) {
      pooledCandidates.push(...item.value);
    }
  }

  if (pooledCandidates.length > 0) {
    const ranked = rankCandidates(pooledCandidates, targetKbps, preferMp4Only);
    const res = await tryCandidates(ranked);
    if (res) return res;
  }

  return jsonResponse(
    {
      code: "YT_STREAM_BLOCKED",
      error: "目前所有 YouTube 音訊節點皆受限，建議設定自建音訊中繼節點或由前端自動切換備援播放。",
      id: videoId,
    },
    502
  );
}

async function handleDiagnose(request: Request, url: URL, env: Env): Promise<Response> {
  const videoId = (url.searchParams.get("id") || "dQw4w9WgXcQ").trim();
  const customInstances = parseCustomInstances(
    request.headers.get("X-YouTube-Instances") || url.searchParams.get("instances") || env.YT_INSTANCES
  );
  const ytCookie = (env.YT_COOKIE || "").trim();

  const innerTubeResults = await Promise.all(
    INNERTUBE_CLIENTS.map(async (client) => {
      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
          "User-Agent": client.userAgent,
          Origin: "https://www.youtube.com",
        };
        if (ytCookie) headers["Cookie"] = ytCookie;
        const r = await fetchWithTimeout(
          "https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
          { method: "POST", headers, body: JSON.stringify(client.body(videoId)) },
          3500
        );
        const data: any = await r.json().catch(() => ({}));
        const audioCount = (data?.streamingData?.adaptiveFormats || []).filter(
          (f: any) => f?.url && typeof f?.mimeType === "string" && f.mimeType.startsWith("audio/")
        ).length;
        return {
          client: client.name,
          http: r.status,
          playability: data?.playabilityStatus?.status || "UNKNOWN",
          reason: data?.playabilityStatus?.reason || "",
          audioCount,
        };
      } catch (e: any) {
        return { client: client.name, error: e?.message || "timeout" };
      }
    })
  );

  return jsonResponse({
    videoId,
    hasCookie: Boolean(ytCookie),
    customInstancesCount: customInstances.length,
    innerTube: innerTubeResults,
  });
}

/* ============================================================================
 * 3. LRCLIB SYNCED LYRICS (Inspired by Coolkidlab-Yin/music-box)
 * ========================================================================== */

function cleanYouTubeTitle(title: string): string {
  return (
    title
      .replace(/\s*[([（［][^)\]）］]*[)\]）］]/g, "")
      .replace(/\s*[|｜].*$/, "")
      .replace(/\b(official\s*(music\s*)?video|official\s*mv|official\s*audio|lyric\s*video|lyrics?|mv|hd|4k)\b/gi, "")
      .replace(/歌詞版|歌词版|動態歌詞|动态歌词|完整版|高音質|高音质/g, "")
      .replace(
        /\s+-\s+[^-]*\b(version|remaster(ed)?|edit|mix|live|acoustic|demo)\b[^-]*$/i,
        ""
      )
      .replace(/\s{2,}/g, " ")
      .trim() || title.trim()
  );
}

function cleanYouTubeArtist(channel: string): string {
  return channel
    .replace(/\s*-\s*Topic$/i, "")
    .replace(/\s*VEVO$/i, "")
    .replace(/\s*Official$/i, "")
    .split(/\s*[,，、&]\s*/)[0]
    .trim();
}

function buildLyricsQueries(rawTitle: string, rawArtist: string): Array<Record<string, string>> {
  const queries: Array<Record<string, string>> = [];
  const seen = new Set<string>();
  const pushQuery = (q: Record<string, string>) => {
    const cleaned: Record<string, string> = {};
    for (const [k, v] of Object.entries(q)) {
      const val = v.trim();
      if (val) cleaned[k] = val;
    }
    if (Object.keys(cleaned).length === 0) return;
    const key = JSON.stringify(cleaned);
    if (!seen.has(key)) {
      seen.add(key);
      queries.push(cleaned);
    }
  };

  const cleanedArtist = cleanYouTubeArtist(rawArtist);

  // 1. CJK MV pattern: "周杰倫 Jay Chou【晴天 Sunny Day】Official MV" / "歌手《歌名》" / "歌手「歌名」"
  const cjkBracketMatch = rawTitle.match(/^([^【《「]*)[【《「]([^】》」]+)[】》」]/);
  if (cjkBracketMatch) {
    const prefixArtist = cjkBracketMatch[1].replace(/[-–—|｜]+$/, "").trim();
    const innerTitle = cjkBracketMatch[2].trim();
    const innerCjkOnly = innerTitle.replace(/[A-Za-z0-9\s\-_.'’]+/g, " ").trim();
    const artistCjkOnly = prefixArtist.replace(/[A-Za-z0-9\s\-_.'’]+/g, " ").trim();

    if (innerCjkOnly && artistCjkOnly) {
      pushQuery({ track_name: innerCjkOnly, artist_name: artistCjkOnly });
      pushQuery({ q: `${innerCjkOnly} ${artistCjkOnly}` });
    }
    if (innerTitle && prefixArtist) {
      pushQuery({ track_name: innerTitle, artist_name: prefixArtist });
    }
    if (innerCjkOnly) {
      pushQuery({ track_name: innerCjkOnly, ...(cleanedArtist ? { artist_name: cleanedArtist } : {}) });
      pushQuery({ q: innerCjkOnly });
    }
    if (innerTitle) {
      pushQuery({ q: `${innerTitle} ${artistCjkOnly || prefixArtist || cleanedArtist}`.trim() });
    }
  }

  const cleanedTitle = cleanYouTubeTitle(rawTitle.replace(/[【】《》「」]/g, " "));

  // 2. Standard "Artist - Track Title" pattern
  const dashSplit = cleanedTitle.split(/\s+[-–—]\s+/);
  if (dashSplit.length >= 2) {
    const [left, ...rest] = dashSplit;
    const right = rest.join(" - ").trim();
    if (left.trim() && right) {
      pushQuery({ track_name: right, artist_name: left.trim() });
    }
  }

  // 3. Cleaned title + channel artist
  pushQuery({ track_name: cleanedTitle, ...(cleanedArtist ? { artist_name: cleanedArtist } : {}) });
  pushQuery({ q: `${cleanedTitle} ${cleanedArtist}`.trim() });
  if (cleanedTitle !== rawTitle) {
    pushQuery({ q: cleanedTitle });
  }

  return queries.slice(0, 6);
}

async function queryLrclib(params: Record<string, string>): Promise<any[]> {
  const url = new URL("https://lrclib.net/api/search");
  Object.entries(params).forEach(([k, v]) => {
    if (v) url.searchParams.set(k, v);
  });
  try {
    const res = await fetchWithTimeout(
      url.toString(),
      { headers: { Accept: "application/json", "User-Agent": "WuMusic/1.0 (https://github.com/m508102015/WuMusic)" } },
      5000
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function pickBestLrclibMatch(list: any[], durationSec: number): { lyric: string; synced: boolean } | null {
  const having = (field: string) =>
    list.filter((item) => typeof item?.[field] === "string" && item[field].trim().length > 0);
  const synced = having("syncedLyrics");
  const pool = synced.length > 0 ? synced : having("plainLyrics");
  if (pool.length === 0) return null;

  if (durationSec > 0) {
    pool.sort(
      (a, b) =>
        Math.abs((Number(a.duration) || durationSec) - durationSec) -
        Math.abs((Number(b.duration) || durationSec) - durationSec)
    );
  }

  const best = pool[0];
  if (synced.length > 0) {
    return { lyric: best.syncedLyrics, synced: true };
  }
  return { lyric: best.plainLyrics, synced: false };
}

async function handleLyrics(url: URL): Promise<Response> {
  const rawTitle = (url.searchParams.get("title") || "").trim();
  const rawArtist = (url.searchParams.get("artist") || "").trim();
  const duration = Number.parseFloat(url.searchParams.get("duration") || "0") || 0;

  if (!rawTitle) {
    return jsonResponse({ lyric: "", synced: false });
  }

  const queryCandidates = buildLyricsQueries(rawTitle, rawArtist);
  let best: { lyric: string; synced: boolean } | null = null;

  for (const params of queryCandidates) {
    const results = await queryLrclib(params);
    if (results.length === 0) continue;
    const match = pickBestLrclibMatch(results, duration);
    if (match) {
      best = match;
      if (match.synced) break; // Prefer synced lyrics; stop immediately once found
    }
  }

  return jsonResponse(
    {
      lyric: best?.lyric || "",
      synced: Boolean(best?.synced),
      source: "lrclib",
    },
    200,
    { "Cache-Control": best ? "public, max-age=3600" : "no-store" }
  );
}

/* ============================================================================
 * 4. ENTRYPOINT
 * ========================================================================== */

export async function onRequest({
  request,
  env,
}: {
  request: Request;
  env: Env;
  waitUntil?: (p: Promise<any>) => void;
}): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const url = new URL(request.url);
  const action = (url.searchParams.get("action") || "").toLowerCase();

  switch (action) {
    case "search":
      return handleSearch(request, url, env);
    case "stream":
      return resolveAndStream(request, url, env, false);
    case "resolve":
      return resolveAndStream(request, url, env, true);
    case "lyrics":
      return handleLyrics(url);
    case "diagnose":
      return handleDiagnose(request, url, env);
    case "pic": {
      const id = (url.searchParams.get("id") || "").trim();
      if (!VIDEO_ID_RE.test(id)) return jsonResponse({ error: "Invalid video id" }, 400);
      return jsonResponse({ url: makeThumbnail(id) }, 200, { "Cache-Control": "public, max-age=86400" });
    }
    default:
      return jsonResponse({ error: "Missing or unsupported action" }, 400);
  }
}
