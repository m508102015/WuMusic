/**
 * WuMusic YouTube API — Standalone Express Router (/api/youtube)
 * Mirrors functions/api/youtube.ts for local Node.js / Docker usage.
 */

'use strict';

const { Router } = require('express');
const { Readable } = require('stream');

const VIDEO_ID_RE = /^[\w-]{11}$/;
const VIDEO_URL_RE = /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/i;
const PLAYLIST_URL_RE = /[?&]list=([\w-]+)/i;

const PLAYLIST_MAX = 500;
const STREAM_CACHE_TTL_MS = 20 * 60 * 1000;
const INVIDIOUS_LIST_TTL_MS = 30 * 60 * 1000;
const FETCH_TIMEOUT_MS = 5500;
const STREAM_FETCH_TIMEOUT_MS = 9000;

const DEFAULT_PIPED_INSTANCES = [
  'https://api.piped.private.coffee',
  'https://pipedapi.kavin.rocks',
  'https://pipedapi.adminforge.de',
  'https://pipedapi.leptons.xyz',
  'https://api.piped.yt',
  'https://pipedapi.drgns.space',
  'https://pipedapi.owo.si',
  'https://pipedapi.ducks.party',
];

const DEFAULT_INVIDIOUS_INSTANCES = [
  'https://inv.nadeko.net',
  'https://invidious.nerdvpn.de',
  'https://yewtu.be',
  'https://invidious.privacyredirect.com',
  'https://iv.datura.network',
];

const SAFE_MEDIA_HEADERS = [
  'content-type',
  'content-length',
  'content-range',
  'accept-ranges',
  'etag',
  'last-modified',
];

const streamCache = new Map();
let cachedInvidiousInstances = null;

async function fetchWithTimeout(url, init = {}, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function makeThumbnail(videoId) {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

function toSong(id, title, channel, duration = 0) {
  return {
    id,
    name: (title || id).trim(),
    artist: (channel || 'YouTube').trim(),
    album: 'YouTube',
    pic_id: id,
    url_id: id,
    lyric_id: id,
    source: 'youtube',
    duration: Number.isFinite(duration) && duration > 0 ? Math.round(duration) : 0,
    thumbnail: makeThumbnail(id),
  };
}

function decodeHtmlEntities(input) {
  if (!input) return '';
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)));
}

function parseDurationText(text) {
  if (!text) return 0;
  const parts = text.trim().split(':').map((n) => Number.parseInt(n, 10));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function parseCustomInstances(raw) {
  if (!raw) return [];
  return String(raw)
    .split(/[\n,;]+/)
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter((s) => /^https?:\/\//i.test(s));
}

function isLikelyIOSOrSafari(userAgent) {
  const ua = userAgent || '';
  const isIOS = /iP(ad|hone|od)/i.test(ua);
  const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|Android|CriOS|FxiOS|Edg/i.test(ua);
  return isIOS || isSafari;
}

function targetBitrateKbps(br) {
  switch (br) {
    case '128': return 128;
    case '192': return 192;
    case '999': return 320;
    default: return 256;
  }
}

function normalizeBaseUrl(raw) {
  return String(raw).trim().replace(/\/+$/, '');
}

async function getDynamicInvidiousInstances() {
  const now = Date.now();
  if (cachedInvidiousInstances && cachedInvidiousInstances.expiresAt > now) {
    return cachedInvidiousInstances.list;
  }
  try {
    const res = await fetchWithTimeout(
      'https://api.invidious.io/instances.json?sort_by=type,health',
      { headers: { Accept: 'application/json', 'User-Agent': 'WuMusic/1.0' } },
      4000
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        const healthy = [];
        for (const entry of data) {
          if (!Array.isArray(entry) || entry.length < 2) continue;
          const meta = entry[1];
          if (meta && meta.type === 'https' && meta.api === true && typeof meta.uri === 'string' && meta.uri.startsWith('https://')) {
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
    // fallback
  }
  cachedInvidiousInstances = { list: DEFAULT_INVIDIOUS_INSTANCES, expiresAt: now + 5 * 60 * 1000 };
  return DEFAULT_INVIDIOUS_INSTANCES;
}

function collectObjectsByKey(root, targetKey, out = [], max = 500) {
  if (!root || typeof root !== 'object' || out.length >= max) return out;
  if (Array.isArray(root)) {
    for (const item of root) {
      collectObjectsByKey(item, targetKey, out, max);
      if (out.length >= max) break;
    }
    return out;
  }
  if (targetKey in root && root[targetKey] && typeof root[targetKey] === 'object') {
    out.push(root[targetKey]);
  }
  for (const key of Object.keys(root)) {
    if (key === targetKey) continue;
    const val = root[key];
    if (val && typeof val === 'object') {
      collectObjectsByKey(val, targetKey, out, max);
      if (out.length >= max) break;
    }
  }
  return out;
}

function readYtText(field) {
  if (!field) return '';
  if (typeof field === 'string') return field;
  if (typeof field.simpleText === 'string') return field.simpleText;
  if (Array.isArray(field.runs)) return field.runs.map((r) => r?.text || '').join('');
  return '';
}

async function lookupSingleVideo(videoId) {
  try {
    const watchUrl = encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`);
    const res = await fetchWithTimeout(`https://www.youtube.com/oembed?format=json&url=${watchUrl}`, { headers: { Accept: 'application/json' } }, 5000);
    if (res.ok) {
      const info = await res.json();
      return toSong(videoId, info.title || videoId, info.author_name || 'YouTube');
    }
  } catch {}
  return toSong(videoId, videoId, 'YouTube');
}

async function fetchYoutubeOfficialApi(resource, params, apiKey) {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${resource}`);
  Object.entries(params).forEach(([k, v]) => { if (v) url.searchParams.set(k, v); });
  const res = await fetchWithTimeout(url.toString(), { headers: { 'X-Goog-Api-Key': apiKey, Accept: 'application/json' } }, 7000);
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

async function fetchPlaylistViaOfficialApi(listId, apiKey) {
  const tracks = [];
  let pageToken = '';
  do {
    const params = { part: 'snippet', maxResults: '50', playlistId: listId };
    if (pageToken) params.pageToken = pageToken;
    const { ok, status, data } = await fetchYoutubeOfficialApi('playlistItems', params, apiKey);
    if (!ok) {
      const reason = data?.error?.errors?.[0]?.reason;
      if (reason === 'playlistNotFound') return { items: [], error: '找不到該播放清單（僅支援公開或不公開清單，私人清單無法讀取）' };
      if (reason === 'quotaExceeded') return { items: [], error: 'YouTube API 今日額度已用完' };
      return { items: [], error: data?.error?.message || `YouTube API 錯誤 (${status})` };
    }
    for (const item of Array.isArray(data?.items) ? data.items : []) {
      const snippet = item?.snippet;
      const vid = snippet?.resourceId?.videoId;
      if (!vid || !VIDEO_ID_RE.test(vid) || !snippet?.videoOwnerChannelTitle) continue;
      tracks.push(toSong(vid, decodeHtmlEntities(snippet.title || vid), decodeHtmlEntities(snippet.videoOwnerChannelTitle)));
    }
    pageToken = data?.nextPageToken || '';
  } while (pageToken && tracks.length < PLAYLIST_MAX);
  return { items: tracks };
}

async function fetchPlaylistViaInnerTube(listId) {
  try {
    const browseId = listId.startsWith('VL') ? listId : `VL${listId}`;
    const res = await fetchWithTimeout(
      'https://www.youtube.com/youtubei/v1/browse?prettyPrint=false',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          'Accept-Language': 'zh-TW,zh;q=0.9,en;q=0.8',
        },
        body: JSON.stringify({
          context: { client: { clientName: 'WEB', clientVersion: '2.20250101.00.00', hl: 'zh-TW', gl: 'TW' } },
          browseId,
        }),
      },
      7000
    );
    if (!res.ok) return [];
    const data = await res.json();
    const renderers = collectObjectsByKey(data, 'playlistVideoRenderer', [], PLAYLIST_MAX);
    const seen = new Set();
    const items = [];
    for (const r of renderers) {
      const vid = r?.videoId;
      if (!vid || !VIDEO_ID_RE.test(vid) || seen.has(vid) || r?.isPlayable === false) continue;
      seen.add(vid);
      const title = readYtText(r?.title);
      const artist = readYtText(r?.shortBylineText) || readYtText(r?.longBylineText) || 'YouTube';
      const duration = Number(r?.lengthSeconds) || parseDurationText(readYtText(r?.lengthText));
      items.push(toSong(vid, title, artist, duration));
    }
    return items;
  } catch {
    return [];
  }
}

async function fetchPlaylistViaFallbackInstances(listId, customInstances) {
  for (const base of [...customInstances, ...DEFAULT_PIPED_INSTANCES]) {
    if (base.includes('{id}')) continue;
    try {
      const res = await fetchWithTimeout(`${normalizeBaseUrl(base)}/playlists/${encodeURIComponent(listId)}`, { headers: { Accept: 'application/json' } }, 4500);
      if (!res.ok) continue;
      const data = await res.json();
      const related = Array.isArray(data?.relatedStreams) ? data.relatedStreams : [];
      const items = [];
      for (const s of related) {
        const vid = String(s?.url || '').match(VIDEO_URL_RE)?.[1];
        if (!vid || !VIDEO_ID_RE.test(vid)) continue;
        items.push(toSong(vid, s.title || vid, s.uploaderName || 'YouTube', Number(s.duration) || 0));
      }
      if (items.length > 0) return items;
    } catch {}
  }

  const invidiousList = await getDynamicInvidiousInstances();
  for (const base of [...customInstances, ...invidiousList]) {
    if (base.includes('{id}')) continue;
    try {
      const res = await fetchWithTimeout(`${normalizeBaseUrl(base)}/api/v1/playlists/${encodeURIComponent(listId)}`, { headers: { Accept: 'application/json' } }, 4500);
      if (!res.ok) continue;
      const data = await res.json();
      const videos = Array.isArray(data?.videos) ? data.videos : [];
      if (videos.length > 0) {
        return videos
          .filter((v) => typeof v?.videoId === 'string' && VIDEO_ID_RE.test(v.videoId))
          .map((v) => toSong(v.videoId, v.title || v.videoId, v.author || 'YouTube', Number(v.lengthSeconds) || 0));
      }
    } catch {}
  }
  return [];
}

async function searchViaOfficialApi(query, apiKey, limit, pageToken) {
  const params = { part: 'snippet', type: 'video', maxResults: String(Math.min(50, Math.max(1, limit))), q: query };
  if (pageToken) params.pageToken = pageToken;
  const { ok, status, data } = await fetchYoutubeOfficialApi('search', params, apiKey);
  if (!ok) {
    const reason = data?.error?.errors?.[0]?.reason;
    return {
      items: [],
      error: reason === 'quotaExceeded' ? 'YouTube API 今日額度已用完，將自動嘗試免金鑰搜尋' : data?.error?.message || `YouTube API 錯誤 (${status})`,
    };
  }
  const items = [];
  for (const entry of Array.isArray(data?.items) ? data.items : []) {
    const vid = entry?.id?.videoId;
    if (!vid || !VIDEO_ID_RE.test(vid)) continue;
    items.push(toSong(vid, decodeHtmlEntities(entry?.snippet?.title || vid), decodeHtmlEntities(entry?.snippet?.channelTitle || 'YouTube')));
  }
  return { items, nextPageToken: data?.nextPageToken || undefined };
}

async function searchViaInnerTube(query, limit) {
  try {
    const res = await fetchWithTimeout(
      'https://www.youtube.com/youtubei/v1/search?prettyPrint=false',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          'Accept-Language': 'zh-TW,zh;q=0.9,en;q=0.8',
        },
        body: JSON.stringify({
          context: { client: { clientName: 'WEB', clientVersion: '2.20250101.00.00', hl: 'zh-TW', gl: 'TW' } },
          query,
          params: 'EgIQAQ%3D%3D',
        }),
      },
      7000
    );
    if (!res.ok) return [];
    const data = await res.json();
    const renderers = collectObjectsByKey(data, 'videoRenderer', [], limit * 2);
    const seen = new Set();
    const items = [];
    for (const r of renderers) {
      const vid = r?.videoId;
      if (!vid || !VIDEO_ID_RE.test(vid) || seen.has(vid)) continue;
      seen.add(vid);
      const title = readYtText(r?.title);
      const artist = readYtText(r?.ownerText) || readYtText(r?.longBylineText) || readYtText(r?.shortBylineText) || 'YouTube';
      const duration = parseDurationText(readYtText(r?.lengthText));
      items.push(toSong(vid, title, artist, duration));
      if (items.length >= limit) break;
    }
    return items;
  } catch {
    return [];
  }
}

async function searchViaFallbackInstances(query, limit, customInstances) {
  for (const base of [...customInstances, ...DEFAULT_PIPED_INSTANCES]) {
    if (base.includes('{id}')) continue;
    try {
      const res = await fetchWithTimeout(`${normalizeBaseUrl(base)}/search?q=${encodeURIComponent(query)}&filter=videos`, { headers: { Accept: 'application/json' } }, 4500);
      if (!res.ok) continue;
      const data = await res.json();
      const items = [];
      for (const s of Array.isArray(data?.items) ? data.items : []) {
        const vid = String(s?.url || '').match(VIDEO_URL_RE)?.[1];
        if (!vid || !VIDEO_ID_RE.test(vid)) continue;
        items.push(toSong(vid, s.title || vid, s.uploaderName || 'YouTube', Number(s.duration) || 0));
        if (items.length >= limit) break;
      }
      if (items.length > 0) return items;
    } catch {}
  }

  const invidiousList = await getDynamicInvidiousInstances();
  for (const base of [...customInstances, ...invidiousList]) {
    if (base.includes('{id}')) continue;
    try {
      const res = await fetchWithTimeout(`${normalizeBaseUrl(base)}/api/v1/search?q=${encodeURIComponent(query)}&type=video`, { headers: { Accept: 'application/json' } }, 4500);
      if (!res.ok) continue;
      const data = await res.json();
      if (!Array.isArray(data)) continue;
      const items = [];
      for (const v of data) {
        if (typeof v?.videoId !== 'string' || !VIDEO_ID_RE.test(v.videoId)) continue;
        items.push(toSong(v.videoId, v.title || v.videoId, v.author || 'YouTube', Number(v.lengthSeconds) || 0));
        if (items.length >= limit) break;
      }
      if (items.length > 0) return items;
    } catch {}
  }
  return [];
}

function rankCandidates(candidates, targetKbps, preferMp4Only) {
  const isMp4 = (mime) => /mp4|m4a|aac/i.test(mime);
  const isAudioOnly = (mime) => /^audio\//i.test(mime);
  return [...candidates].sort((a, b) => {
    const aMp4 = isMp4(a.mimeType) ? 1 : 0;
    const bMp4 = isMp4(b.mimeType) ? 1 : 0;
    if (aMp4 !== bMp4) return bMp4 - aMp4;
    const aAudio = isAudioOnly(a.mimeType) ? 1 : 0;
    const bAudio = isAudioOnly(b.mimeType) ? 1 : 0;
    if (aAudio !== bAudio) return bAudio - aAudio;
    if (preferMp4Only && !aMp4 && !bMp4) return 0;
    return Math.abs((a.bitrate || 128) - targetKbps) - Math.abs((b.bitrate || 128) - targetKbps);
  });
}

const INNERTUBE_CLIENTS = [
  {
    name: 'innertube-tv-embedded',
    userAgent: 'Mozilla/5.0 (ChromiumStylePlatform) Cobalt/Version',
    body: (videoId) => ({
      videoId,
      contentCheckOk: true,
      racyCheckOk: true,
      context: {
        client: { clientName: 'TVHTML5_SIMPLY_EMBEDDED_PLAYER', clientVersion: '2.0', hl: 'zh-TW', gl: 'TW' },
        thirdParty: { embedUrl: 'https://www.youtube.com/' },
      },
    }),
  },
  {
    name: 'innertube-android-vr',
    userAgent: 'com.google.android.apps.youtube.vr.oculus/1.60.19 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip',
    body: (videoId) => ({
      videoId,
      contentCheckOk: true,
      racyCheckOk: true,
      context: {
        client: { clientName: 'ANDROID_VR', clientVersion: '1.60.19', deviceMake: 'Oculus', deviceModel: 'Quest 3', osName: 'Android', osVersion: '12L', androidSdkVersion: 32, hl: 'zh-TW', gl: 'TW' },
      },
    }),
  },
  {
    name: 'innertube-ios',
    userAgent: 'com.google.ios.youtube/19.45.4 (iPhone16,2; U; CPU iOS 18_1_0 like Mac OS X;)',
    body: (videoId) => ({
      videoId,
      contentCheckOk: true,
      racyCheckOk: true,
      context: {
        client: { clientName: 'IOS', clientVersion: '19.45.4', deviceMake: 'Apple', deviceModel: 'iPhone16,2', osName: 'iPhone', osVersion: '18.1.0.22B83', hl: 'zh-TW', gl: 'TW' },
      },
    }),
  },
];

async function resolveFromInnerTube(videoId, targetKbps, preferMp4Only) {
  const found = [];
  for (const client of INNERTUBE_CLIENTS) {
    try {
      const res = await fetchWithTimeout(
        'https://www.youtube.com/youtubei/v1/player?prettyPrint=false',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'User-Agent': client.userAgent, Origin: 'https://www.youtube.com' },
          body: JSON.stringify(client.body(videoId)),
        },
        5000
      );
      if (!res.ok) continue;
      const data = await res.json();
      if (data?.playabilityStatus?.status !== 'OK' || !data?.streamingData) continue;

      for (const fmt of Array.isArray(data.streamingData.adaptiveFormats) ? data.streamingData.adaptiveFormats : []) {
        if (!fmt?.url || typeof fmt.mimeType !== 'string' || !fmt.mimeType.startsWith('audio/')) continue;
        const mime = fmt.mimeType.split(';')[0].trim();
        if (preferMp4Only && !/mp4|m4a|aac/i.test(mime)) continue;
        found.push({ url: fmt.url, mimeType: mime, bitrate: Math.round((Number(fmt.bitrate) || 128000) / 1000), provider: client.name, headers: { 'User-Agent': client.userAgent } });
      }
      for (const fmt of Array.isArray(data.streamingData.formats) ? data.streamingData.formats : []) {
        if (!fmt?.url || typeof fmt.mimeType !== 'string' || !fmt.mimeType.includes('mp4')) continue;
        found.push({ url: fmt.url, mimeType: 'audio/mp4', bitrate: Math.round((Number(fmt.bitrate) || 128000) / 1000), provider: `${client.name}-muxed`, headers: { 'User-Agent': client.userAgent } });
      }
      if (found.length > 0) break;
    } catch {}
  }
  return rankCandidates(found, targetKbps, preferMp4Only);
}

async function resolveFromPipedInstance(baseUrl, videoId, targetKbps, preferMp4Only) {
  const base = normalizeBaseUrl(baseUrl);
  try {
    const res = await fetchWithTimeout(`${base}/streams/${encodeURIComponent(videoId)}`, { headers: { Accept: 'application/json', 'User-Agent': 'WuMusic/1.0' } }, 4500);
    if (!res.ok) return [];
    const data = await res.json();
    const candidates = [];
    for (const s of Array.isArray(data?.audioStreams) ? data.audioStreams : []) {
      if (!s?.url || typeof s.url !== 'string') continue;
      const mime = String(s.mimeType || 'audio/mp4').split(';')[0].trim();
      if (preferMp4Only && !/mp4|m4a|aac/i.test(mime)) continue;
      const bitrate = Number(s.bitrate) > 1000 ? Math.round(Number(s.bitrate) / 1000) : Number(s.bitrate) || 128;
      candidates.push({ url: s.url, mimeType: mime, bitrate, provider: `piped:${new URL(base).hostname}` });
    }
    return rankCandidates(candidates, targetKbps, preferMp4Only);
  } catch {
    return [];
  }
}

async function resolveFromInvidiousInstance(baseUrl, videoId, targetKbps, preferMp4Only) {
  const base = normalizeBaseUrl(baseUrl);
  try {
    const res = await fetchWithTimeout(`${base}/api/v1/videos/${encodeURIComponent(videoId)}?local=true`, { headers: { Accept: 'application/json', 'User-Agent': 'WuMusic/1.0' } }, 4500);
    if (!res.ok) return [];
    const data = await res.json();
    const host = new URL(base).hostname;
    const candidates = [];
    for (const f of Array.isArray(data?.adaptiveFormats) ? data.adaptiveFormats : []) {
      const type = String(f?.type || '');
      if (!type.startsWith('audio/') || !f?.url) continue;
      const mime = type.split(';')[0].trim();
      if (preferMp4Only && !/mp4|m4a|aac/i.test(mime)) continue;
      candidates.push({ url: f.url.startsWith('/') ? `${base}${f.url}` : f.url, mimeType: mime, bitrate: Math.round((Number(f.bitrate) || 128000) / 1000), provider: `invidious:${host}` });
    }
    for (const f of Array.isArray(data?.formatStreams) ? data.formatStreams : []) {
      const type = String(f?.type || '');
      if (!type.includes('mp4') || !f?.url) continue;
      candidates.push({ url: f.url.startsWith('/') ? `${base}${f.url}` : f.url, mimeType: 'audio/mp4', bitrate: 128, provider: `invidious-muxed:${host}` });
    }
    return rankCandidates(candidates, targetKbps, preferMp4Only);
  } catch {
    return [];
  }
}

async function resolveFromCustomInstances(customInstances, videoId, targetKbps, preferMp4Only) {
  const results = [];
  for (const entry of customInstances) {
    if (entry.includes('{id}')) {
      results.push({ url: entry.replace(/\{id\}/g, encodeURIComponent(videoId)), mimeType: 'audio/mp4', bitrate: targetKbps, provider: 'custom-direct' });
      continue;
    }
    const piped = await resolveFromPipedInstance(entry, videoId, targetKbps, preferMp4Only);
    if (piped.length > 0) { results.push(...piped); continue; }
    const inv = await resolveFromInvidiousInstance(entry, videoId, targetKbps, preferMp4Only);
    if (inv.length > 0) results.push(...inv);
  }
  return results;
}

async function fetchCandidateUpstream(candidate, method, rangeHeader) {
  const headers = {
    'User-Agent': candidate.headers?.['User-Agent'] || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    Accept: '*/*',
  };
  if (rangeHeader) headers['Range'] = rangeHeader;
  try {
    const upstream = await fetchWithTimeout(candidate.url, { method: method === 'HEAD' ? 'HEAD' : 'GET', headers, redirect: 'follow' }, STREAM_FETCH_TIMEOUT_MS);
    if (upstream.status !== 200 && upstream.status !== 206) return null;
    const ct = (upstream.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('text/html') || ct.includes('application/json')) return null;
    return upstream;
  } catch {
    return null;
  }
}

function sendUpstreamMedia(upstream, candidate, req, res, isDownload, downloadFilename, cacheStatus) {
  res.status(upstream.status);
  for (const h of SAFE_MEDIA_HEADERS) {
    const v = upstream.headers.get(h);
    if (v) res.setHeader(h, v);
  }
  if (!res.getHeader('accept-ranges')) res.setHeader('Accept-Ranges', 'bytes');
  const ct = String(res.getHeader('content-type') || candidate.mimeType || 'audio/mp4');
  if (ct.startsWith('video/mp4') || ct === 'application/octet-stream') {
    res.setHeader('Content-Type', 'audio/mp4');
  } else if (!res.getHeader('content-type')) {
    res.setHeader('Content-Type', candidate.mimeType || 'audio/mp4');
  }
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Expose-Headers', 'Content-Length,Content-Range,Accept-Ranges,X-YT-Stream-Provider,X-Cache-Status');
  res.setHeader('X-YT-Stream-Provider', candidate.provider);
  res.setHeader('X-Cache-Status', cacheStatus);
  res.setHeader('Cache-Control', 'private, max-age=600');

  if (isDownload) {
    const ext = String(res.getHeader('content-type') || '').includes('webm') ? 'webm' : 'm4a';
    const safeName = (downloadFilename || 'youtube-audio').replace(/[\\/:*?"<>|]+/g, '_').trim();
    const finalName = safeName.endsWith(`.${ext}`) ? safeName : `${safeName}.${ext}`;
    res.setHeader('Content-Disposition', `attachment; filename="audio.${ext}"; filename*=UTF-8''${encodeURIComponent(finalName)}`);
  }

  if (req.method === 'HEAD' || !upstream.body) {
    return res.end();
  }
  const nodeStream = Readable.fromWeb(upstream.body);
  nodeStream.on('error', () => { if (!res.headersSent) res.status(502); res.end(); });
  return nodeStream.pipe(res);
}

function cleanYouTubeTitle(title) {
  return (
    title
      .replace(/\s*[([（［][^)\]）］]*[)\]）］]/g, '')
      .replace(/\s*[|｜].*$/, '')
      .replace(/\b(official\s*(music\s*)?video|official\s*mv|official\s*audio|lyric\s*video|lyrics?|mv|hd|4k)\b/gi, '')
      .replace(/歌詞版|歌词版|動態歌詞|动态歌词|完整版|高音質|高音质/g, '')
      .replace(/\s+-\s+[^-]*\b(version|remaster(ed)?|edit|mix|live|acoustic|demo)\b[^-]*$/i, '')
      .replace(/\s{2,}/g, ' ')
      .trim() || title.trim()
  );
}

function cleanYouTubeArtist(channel) {
  return channel
    .replace(/\s*-\s*Topic$/i, '')
    .replace(/\s*VEVO$/i, '')
    .replace(/\s*Official$/i, '')
    .split(/\s*[,，、&]\s*/)[0]
    .trim();
}

function buildLyricsQueries(rawTitle, rawArtist) {
  const queries = [];
  const seen = new Set();
  const pushQuery = (q) => {
    const cleaned = {};
    for (const [k, v] of Object.entries(q)) {
      const val = String(v || '').trim();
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
  const cjkBracketMatch = rawTitle.match(/^([^【《「]*)[【《「]([^】》」]+)[】》」]/);
  if (cjkBracketMatch) {
    const prefixArtist = cjkBracketMatch[1].replace(/[-–—|｜]+$/, '').trim();
    const innerTitle = cjkBracketMatch[2].trim();
    const innerCjkOnly = innerTitle.replace(/[A-Za-z0-9\s\-_.'’]+/g, ' ').trim();
    const artistCjkOnly = prefixArtist.replace(/[A-Za-z0-9\s\-_.'’]+/g, ' ').trim();

    if (innerCjkOnly && artistCjkOnly) {
      pushQuery({ track_name: innerCjkOnly, artist_name: artistCjkOnly });
      pushQuery({ q: `${innerCjkOnly} ${artistCjkOnly}` });
    }
    if (innerTitle && prefixArtist) pushQuery({ track_name: innerTitle, artist_name: prefixArtist });
    if (innerCjkOnly) {
      pushQuery({ track_name: innerCjkOnly, ...(cleanedArtist ? { artist_name: cleanedArtist } : {}) });
      pushQuery({ q: innerCjkOnly });
    }
    if (innerTitle) pushQuery({ q: `${innerTitle} ${artistCjkOnly || prefixArtist || cleanedArtist}`.trim() });
  }

  const cleanedTitle = cleanYouTubeTitle(rawTitle.replace(/[【】《》「」]/g, ' '));
  const dashSplit = cleanedTitle.split(/\s+[-–—]\s+/);
  if (dashSplit.length >= 2) {
    const [left, ...rest] = dashSplit;
    const right = rest.join(' - ').trim();
    if (left.trim() && right) pushQuery({ track_name: right, artist_name: left.trim() });
  }

  pushQuery({ track_name: cleanedTitle, ...(cleanedArtist ? { artist_name: cleanedArtist } : {}) });
  pushQuery({ q: `${cleanedTitle} ${cleanedArtist}`.trim() });
  if (cleanedTitle !== rawTitle) pushQuery({ q: cleanedTitle });

  return queries.slice(0, 6);
}

async function queryLrclib(params) {
  const url = new URL('https://lrclib.net/api/search');
  Object.entries(params).forEach(([k, v]) => { if (v) url.searchParams.set(k, v); });
  try {
    const res = await fetchWithTimeout(url.toString(), { headers: { Accept: 'application/json', 'User-Agent': 'WuMusic/1.0' } }, 5000);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function pickBestLrclibMatch(list, durationSec) {
  const having = (field) => list.filter((item) => typeof item?.[field] === 'string' && item[field].trim().length > 0);
  const synced = having('syncedLyrics');
  const pool = synced.length > 0 ? synced : having('plainLyrics');
  if (pool.length === 0) return null;
  if (durationSec > 0) {
    pool.sort((a, b) => Math.abs((Number(a.duration) || durationSec) - durationSec) - Math.abs((Number(b.duration) || durationSec) - durationSec));
  }
  const best = pool[0];
  return synced.length > 0 ? { lyric: best.syncedLyrics, synced: true } : { lyric: best.plainLyrics, synced: false };
}

module.exports = function createYouTubeRouter() {
  const router = Router();

  router.options('/', (req, res) => {
    res.status(204).set({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,HEAD,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,Range,X-YouTube-Api-Key,X-YouTube-Instances',
    }).end();
  });

  router.all('/', async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const action = String(req.query.action || '').toLowerCase();

    if (action === 'pic') {
      const id = String(req.query.id || '').trim();
      if (!VIDEO_ID_RE.test(id)) return res.status(400).json({ error: 'Invalid video id' });
      return res.json({ url: makeThumbnail(id) });
    }

    if (action === 'lyrics') {
      const rawTitle = String(req.query.title || '').trim();
      const rawArtist = String(req.query.artist || '').trim();
      const duration = Number.parseFloat(String(req.query.duration || '0')) || 0;
      if (!rawTitle) return res.json({ lyric: '', synced: false });

      const queryCandidates = buildLyricsQueries(rawTitle, rawArtist);
      let best = null;
      for (const params of queryCandidates) {
        const results = await queryLrclib(params);
        if (results.length === 0) continue;
        const match = pickBestLrclibMatch(results, duration);
        if (match) {
          best = match;
          if (match.synced) break;
        }
      }
      return res.json({ lyric: best?.lyric || '', synced: Boolean(best?.synced), source: 'lrclib' });
    }

    if (action === 'search') {
      const q = String(req.query.q || '').trim();
      if (!q) return res.status(400).json({ type: 'search', items: [], error: '缺少搜尋關鍵字或連結' });

      const limit = Math.min(50, Math.max(1, Number.parseInt(String(req.query.limit || '20'), 10) || 20));
      const pageToken = String(req.query.pageToken || '').trim();
      const apiKey = String(req.headers['x-youtube-api-key'] || req.query.apiKey || process.env.YOUTUBE_API_KEY || '').trim();
      const customInstances = parseCustomInstances(req.headers['x-youtube-instances'] || req.query.instances || process.env.YT_INSTANCES);

      const videoId = q.match(VIDEO_URL_RE)?.[1] || (VIDEO_ID_RE.test(q) ? q : undefined);
      const listId = q.match(PLAYLIST_URL_RE)?.[1];

      if (listId && !listId.startsWith('RD')) {
        let items = [];
        let note = '';
        if (apiKey) {
          const official = await fetchPlaylistViaOfficialApi(listId, apiKey);
          items = official.items;
          if (official.error) note = official.error;
        }
        if (items.length === 0) items = await fetchPlaylistViaInnerTube(listId);
        if (items.length === 0) items = await fetchPlaylistViaFallbackInstances(listId, customInstances);
        if (items.length > 0 || !videoId) {
          return res.json({ type: 'playlist', items, provider: apiKey && !note ? 'youtube-data-api' : 'innertube-or-fallback', ...(note && items.length === 0 ? { error: note } : {}) });
        }
      }

      if (videoId && (VIDEO_URL_RE.test(q) || /^https?:\/\//i.test(q))) {
        const song = await lookupSingleVideo(videoId);
        return res.json({ type: 'video', items: [song], provider: 'oembed' });
      }

      let warning = '';
      if (apiKey) {
        const official = await searchViaOfficialApi(q, apiKey, limit, pageToken);
        if (official.items.length > 0) {
          return res.json({ type: 'search', items: official.items, nextPageToken: official.nextPageToken, provider: 'youtube-data-api' });
        }
        if (official.error) warning = official.error;
      }

      let items = await searchViaInnerTube(q, limit);
      let provider = 'innertube';
      if (items.length === 0) {
        items = await searchViaFallbackInstances(q, limit, customInstances);
        provider = 'fallback-instance';
      }
      return res.json({ type: 'search', items, provider, ...(warning ? { warning } : {}) });
    }

    if (action === 'stream' || action === 'resolve') {
      const resolveOnly = action === 'resolve';
      const videoId = String(req.query.id || '').trim();
      if (!VIDEO_ID_RE.test(videoId)) return res.status(400).json({ error: '無效的 YouTube 影片 ID' });

      const br = String(req.query.br || '320');
      const targetKbps = targetBitrateKbps(br);
      const nocache = req.query.nocache === 'true';
      const isDownload = req.query.download === '1';
      const downloadFilename = String(req.query.filename || videoId);
      const preferMp4Only = isLikelyIOSOrSafari(req.headers['user-agent'] || '');
      const customInstances = parseCustomInstances(req.headers['x-youtube-instances'] || req.query.instances || process.env.YT_INSTANCES);
      const cacheKey = `${videoId}:${br}:${preferMp4Only ? 'mp4' : 'any'}:${customInstances.join('|')}`;

      if (!nocache) {
        const cached = streamCache.get(cacheKey);
        if (cached && cached.expiresAt > Date.now()) {
          if (resolveOnly) {
            return res.json({
              id: videoId,
              proxyUrl: `/api/youtube?action=stream&id=${encodeURIComponent(videoId)}&br=${encodeURIComponent(br)}`,
              mimeType: cached.candidate.mimeType,
              bitrate: cached.candidate.bitrate,
              provider: cached.candidate.provider,
              cached: true,
            });
          }
          const upstream = await fetchCandidateUpstream(cached.candidate, req.method, req.headers['range']);
          if (upstream) return sendUpstreamMedia(upstream, cached.candidate, req, res, isDownload, downloadFilename, 'HIT');
          streamCache.delete(cacheKey);
        }
      }

      const triedUrls = new Set();
      const tryList = async (candidates) => {
        for (const candidate of candidates.slice(0, 4)) {
          if (!candidate.url || triedUrls.has(candidate.url)) continue;
          triedUrls.add(candidate.url);
          const upstream = await fetchCandidateUpstream(candidate, resolveOnly ? 'GET' : req.method, resolveOnly ? 'bytes=0-1' : req.headers['range']);
          if (!upstream) continue;
          streamCache.set(cacheKey, { candidate, expiresAt: Date.now() + STREAM_CACHE_TTL_MS });
          if (resolveOnly) {
            upstream.body?.cancel?.().catch(() => {});
            res.json({
              id: videoId,
              proxyUrl: `/api/youtube?action=stream&id=${encodeURIComponent(videoId)}&br=${encodeURIComponent(br)}`,
              mimeType: candidate.mimeType,
              bitrate: candidate.bitrate,
              provider: candidate.provider,
              cached: false,
            });
            return true;
          }
          sendUpstreamMedia(upstream, candidate, req, res, isDownload, downloadFilename, 'MISS');
          return true;
        }
        return false;
      };

      if (customInstances.length > 0) {
        if (await tryList(await resolveFromCustomInstances(customInstances, videoId, targetKbps, preferMp4Only))) return;
      }
      if (await tryList(await resolveFromInnerTube(videoId, targetKbps, preferMp4Only))) return;

      for (const pipedBase of DEFAULT_PIPED_INSTANCES) {
        const list = await resolveFromPipedInstance(pipedBase, videoId, targetKbps, preferMp4Only);
        if (list.length > 0 && (await tryList(list))) return;
      }

      const invidiousList = await getDynamicInvidiousInstances();
      for (const invBase of invidiousList) {
        const list = await resolveFromInvidiousInstance(invBase, videoId, targetKbps, preferMp4Only);
        if (list.length > 0 && (await tryList(list))) return;
      }

      return res.status(502).json({
        error: '目前所有 YouTube 音訊節點皆無法取得此曲目串流，請稍後重試或在「設置」中配置自訂備援節點。',
        id: videoId,
      });
    }

    return res.status(400).json({ error: 'Missing or unsupported action' });
  });

  return router;
};
