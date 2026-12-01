/**
 * WuMusic Home/NAS YouTube Audio Relay (Zero npm dependencies!)
 *
 * Runs on your home PC / NAS / VPS with Node.js >= 18.
 * Because YouTube blocks Cloudflare datacenter IPs, running this tiny relay on a residential IP
 * (paired with free `cloudflared tunnel --url http://127.0.0.1:8788` or a Named Cloudflare Tunnel)
 * gives WuMusic on Cloudflare Pages 100% reliable YouTube audio/mp4 streaming with mobile lock-screen playback!
 *
 * Usage:
 *   node scripts/yt-relay.mjs
 *   PORT=8788 RELAY_TOKEN=optional-secret node scripts/yt-relay.mjs
 *
 * Then set in Cloudflare Pages env var YT_INSTANCES (or WuMusic Settings):
 *   https://<your-tunnel-domain>/stream/{id}
 *   (or with token: https://<your-tunnel-domain>/stream/{id}?token=optional-secret)
 */

import http from 'node:http';
import { Readable } from 'node:stream';
import { execFile } from 'node:child_process';

const PORT = Number.parseInt(process.env.PORT || '8788', 10);
const HOST = process.env.HOST || '127.0.0.1';
const RELAY_TOKEN = (process.env.RELAY_TOKEN || '').trim();
const VIDEO_ID_RE = /^[\w-]{11}$/;
const CACHE_TTL_MS = 20 * 60 * 1000;

const urlCache = new Map();

const INNERTUBE_CLIENTS = [
  {
    name: 'innertube-android-vr',
    userAgent:
      'com.google.android.apps.youtube.vr.oculus/1.60.19 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip',
    body: (videoId) => ({
      videoId,
      contentCheckOk: true,
      racyCheckOk: true,
      context: {
        client: {
          clientName: 'ANDROID_VR',
          clientVersion: '1.60.19',
          deviceMake: 'Oculus',
          deviceModel: 'Quest 3',
          osName: 'Android',
          osVersion: '12L',
          androidSdkVersion: 32,
          hl: 'zh-TW',
          gl: 'TW',
        },
      },
    }),
  },
  {
    name: 'innertube-tv-embedded',
    userAgent: 'Mozilla/5.0 (ChromiumStylePlatform) Cobalt/Version',
    body: (videoId) => ({
      videoId,
      contentCheckOk: true,
      racyCheckOk: true,
      context: {
        client: {
          clientName: 'TVHTML5_SIMPLY_EMBEDDED_PLAYER',
          clientVersion: '2.0',
          hl: 'zh-TW',
          gl: 'TW',
        },
        thirdParty: { embedUrl: 'https://www.youtube.com/' },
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
        client: {
          clientName: 'IOS',
          clientVersion: '19.45.4',
          deviceMake: 'Apple',
          deviceModel: 'iPhone16,2',
          osName: 'iPhone',
          osVersion: '18.1.0.22B83',
          hl: 'zh-TW',
          gl: 'TW',
        },
      },
    }),
  },
];

async function resolveWithInnerTube(videoId) {
  const candidates = [];
  for (const client of INNERTUBE_CLIENTS) {
    try {
      const res = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': client.userAgent,
          Origin: 'https://www.youtube.com',
        },
        body: JSON.stringify(client.body(videoId)),
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (data?.playabilityStatus?.status !== 'OK' || !data?.streamingData) continue;

      for (const fmt of data.streamingData.adaptiveFormats || []) {
        if (!fmt?.url || typeof fmt.mimeType !== 'string' || !fmt.mimeType.startsWith('audio/')) continue;
        const mime = fmt.mimeType.split(';')[0].trim();
        candidates.push({
          url: fmt.url,
          mimeType: mime,
          bitrate: Math.round((Number(fmt.bitrate) || 128000) / 1000),
          userAgent: client.userAgent,
          provider: client.name,
        });
      }
      for (const fmt of data.streamingData.formats || []) {
        if (!fmt?.url || typeof fmt.mimeType !== 'string' || !fmt.mimeType.includes('mp4')) continue;
        candidates.push({
          url: fmt.url,
          mimeType: 'audio/mp4',
          bitrate: Math.round((Number(fmt.bitrate) || 128000) / 1000),
          userAgent: client.userAgent,
          provider: `${client.name}-muxed`,
        });
      }
      if (candidates.length > 0) break;
    } catch {
      // try next client
    }
  }

  return candidates.sort((a, b) => {
    const aMp4 = /mp4|m4a|aac/i.test(a.mimeType) ? 1 : 0;
    const bMp4 = /mp4|m4a|aac/i.test(b.mimeType) ? 1 : 0;
    if (aMp4 !== bMp4) return bMp4 - aMp4;
    return (b.bitrate || 0) - (a.bitrate || 0);
  });
}

function resolveWithYtDlp(videoId) {
  return new Promise((resolve) => {
    execFile(
      'yt-dlp',
      ['-f', 'bestaudio[ext=m4a]/bestaudio/18', '-g', `https://www.youtube.com/watch?v=${videoId}`],
      { timeout: 12000 },
      (err, stdout) => {
        if (err || !stdout) return resolve([]);
        const firstUrl = stdout.trim().split(/\r?\n/)[0]?.trim();
        if (!firstUrl || !firstUrl.startsWith('http')) return resolve([]);
        resolve([
          {
            url: firstUrl,
            mimeType: 'audio/mp4',
            bitrate: 128,
            userAgent: 'Mozilla/5.0',
            provider: 'yt-dlp',
          },
        ]);
      }
    );
  });
}

async function fetchMedia(candidate, method, rangeHeader) {
  const headers = {
    'User-Agent': candidate.userAgent || 'Mozilla/5.0',
    Accept: '*/*',
  };
  if (rangeHeader) headers['Range'] = rangeHeader;
  try {
    const upstream = await fetch(candidate.url, {
      method: method === 'HEAD' ? 'HEAD' : 'GET',
      headers,
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    });
    if (upstream.status !== 200 && upstream.status !== 206) return null;
    const ct = (upstream.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('text/html') || ct.includes('application/json')) return null;
    return upstream;
  } catch {
    return null;
  }
}

function pipeUpstream(upstream, candidate, req, res, cacheStatus) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Expose-Headers': 'Content-Length,Content-Range,Accept-Ranges,X-Relay-Provider,X-Cache-Status',
    'Accept-Ranges': upstream.headers.get('accept-ranges') || 'bytes',
    'Content-Type':
      (upstream.headers.get('content-type') || candidate.mimeType || 'audio/mp4').replace(/^video\/mp4/, 'audio/mp4'),
    'X-Relay-Provider': candidate.provider,
    'X-Cache-Status': cacheStatus,
    'Cache-Control': 'private, max-age=600',
  };
  for (const h of ['content-length', 'content-range', 'etag', 'last-modified']) {
    const v = upstream.headers.get(h);
    if (v) headers[h] = v;
  }

  res.writeHead(upstream.status, headers);
  if (req.method === 'HEAD' || !upstream.body) {
    res.end();
    return;
  }
  const stream = Readable.fromWeb(upstream.body);
  stream.on('error', () => res.end());
  stream.pipe(res);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,HEAD,OPTIONS',
      'Access-Control-Allow-Headers': 'Range,Content-Type',
    });
    return res.end();
  }

  const parsedUrl = new URL(req.url || '/', `http://${HOST}:${PORT}`);

  if (parsedUrl.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    return res.end(JSON.stringify({ ok: true, cacheSize: urlCache.size }));
  }

  if (RELAY_TOKEN && parsedUrl.searchParams.get('token') !== RELAY_TOKEN) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Invalid relay token' }));
  }

  const match = parsedUrl.pathname.match(/^\/stream\/([\w-]{11})$/);
  const videoId = match?.[1] || parsedUrl.searchParams.get('id') || '';
  if (!VIDEO_ID_RE.test(videoId)) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Use /stream/<11-char-video-id>' }));
  }

  const nocache = parsedUrl.searchParams.get('nocache') === 'true';
  if (!nocache) {
    const cached = urlCache.get(videoId);
    if (cached && cached.expiresAt > Date.now()) {
      const upstream = await fetchMedia(cached.candidate, req.method, req.headers.range);
      if (upstream) return pipeUpstream(upstream, cached.candidate, req, res, 'HIT');
      urlCache.delete(videoId);
    }
  }

  let candidates = await resolveWithInnerTube(videoId);
  if (candidates.length === 0) {
    candidates = await resolveWithYtDlp(videoId);
  }

  for (const candidate of candidates.slice(0, 4)) {
    const upstream = await fetchMedia(candidate, req.method, req.headers.range);
    if (upstream) {
      urlCache.set(videoId, { candidate, expiresAt: Date.now() + CACHE_TTL_MS });
      return pipeUpstream(upstream, candidate, req, res, 'MISS');
    }
  }

  res.writeHead(502, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  return res.end(JSON.stringify({ error: 'Unable to resolve YouTube audio stream', id: videoId }));
});

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('  WuMusic YouTube Audio Relay');
  console.log('  -----------------------------------------------');
  console.log(`  Local URL : http://${HOST}:${PORT}/stream/{id}`);
  console.log(`  Health    : http://${HOST}:${PORT}/health`);
  console.log(`  Token     : ${RELAY_TOKEN ? 'enabled' : 'disabled'}`);
  console.log('  Expose via Cloudflare Tunnel:');
  console.log(`    cloudflared tunnel --url http://${HOST}:${PORT}`);
  console.log('  Then paste into WuMusic YT_INSTANCES:');
  console.log('    https://<your-tunnel-domain>/stream/{id}');
  console.log('  -----------------------------------------------');
  console.log('');
});
