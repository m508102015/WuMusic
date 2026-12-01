import {
  getServerSession,
  hasUpstashRedis,
  isSuperAdminSession,
  listAccountInfo,
  redisPipeline,
  type AuthEnv,
  type WuMusicActivityRecord,
} from "../../lib/upstash-auth";

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };

interface StoredMusicMap {
  data?: Record<string, string>;
  updatedAt?: number;
}

interface WuVideoActivityRecord {
  lastSeenAt?: number;
  visitCount?: number;
  deviceType?: string;
}

interface WuVideoSyncRecord {
  history?: Array<{ title?: string; timestamp?: number }>;
  favorites?: Array<unknown>;
}

function safeJsonArrayLength(raw: unknown): number {
  if (Array.isArray(raw)) return raw.length;
  if (typeof raw !== "string" || !raw.trim()) return 0;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function safeParseCurrentSong(raw: unknown): { name: string; artist: string; source: string } | null {
  if (!raw || typeof raw !== "string") return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.name) return null;
    const artist = Array.isArray(parsed.artist)
      ? parsed.artist.join(", ")
      : typeof parsed.artist === "string"
        ? parsed.artist
        : "";
    return {
      name: String(parsed.name),
      artist,
      source: String(parsed.source || "youtube"),
    };
  } catch {
    return null;
  }
}

export async function onRequestGet(context: { request: Request; env: AuthEnv }) {
  const { request, env } = context;

  const session = await getServerSession(request, env);
  if (!session) {
    return new Response(JSON.stringify({ error: "需要登入才能存取後台" }), {
      status: 401,
      headers: JSON_HEADERS,
    });
  }

  if (!isSuperAdminSession(session)) {
    return new Response(JSON.stringify({ error: "需要超級管理員權限" }), {
      status: 403,
      headers: JSON_HEADERS,
    });
  }

  if (!hasUpstashRedis(env)) {
    return new Response(JSON.stringify({ error: "尚未設定 Upstash Redis，無法載入雲端監控資料" }), {
      status: 503,
      headers: JSON_HEADERS,
    });
  }

  try {
    const accounts = await listAccountInfo(env);
    const now = Date.now();
    const oneDayAgo = now - 24 * 60 * 60 * 1000;

    // Single pipeline round-trip for ALL users across WuMusic + WUvideo
    const commands: string[][] = [];
    for (const acc of accounts) {
      commands.push(["GET", `wumusic:storage:${acc.id}`]);
      commands.push(["GET", `wumusic:activity:${acc.id}`]);
      commands.push(["GET", `user:activity:${acc.id}`]);
      commands.push(["GET", `user:sync:${acc.id}`]);
    }

    const pipelineResults = commands.length > 0 ? await redisPipeline(env, commands) : [];

    const users = accounts.map((account, index) => {
      const base = index * 4;
      const musicStorage = (pipelineResults[base] as StoredMusicMap | null) || null;
      const musicActivity = (pipelineResults[base + 1] as WuMusicActivityRecord | null) || null;
      const videoActivity = (pipelineResults[base + 2] as WuVideoActivityRecord | null) || null;
      const videoSync = (pipelineResults[base + 3] as WuVideoSyncRecord | null) || null;

      const dataMap = musicStorage?.data || {};
      const playlistCount = safeJsonArrayLength(dataMap.playlistSongs);
      const favoritesCount = safeJsonArrayLength(dataMap.favoriteSongs);
      const currentSong = safeParseCurrentSong(dataMap.currentSong);
      const recentPlayed = Array.isArray(musicActivity?.recentPlayed) ? musicActivity!.recentPlayed : [];
      const latestPlayTs = recentPlayed[0]?.timestamp || 0;
      const lastSeenAt = Math.max(musicActivity?.lastSeenAt || 0, musicStorage?.updatedAt || 0, latestPlayTs);

      return {
        id: account.id,
        username: account.username,
        name: account.name,
        role: account.role,
        createdAt: account.createdAt,
        lastSeenAt,
        visitCount: musicActivity?.visitCount || 0,
        playCount: musicActivity?.playCount || 0,
        deviceType: musicActivity?.deviceType || "尚未記錄",
        playlistCount,
        favoritesCount,
        currentSong,
        recentPlayed: recentPlayed.slice(0, 6),
        wuvideo: {
          lastSeenAt: videoActivity?.lastSeenAt || 0,
          visitCount: videoActivity?.visitCount || 0,
          historyCount: Array.isArray(videoSync?.history) ? videoSync!.history.length : 0,
          favoritesCount: Array.isArray(videoSync?.favorites) ? videoSync!.favorites.length : 0,
        },
      };
    });

    users.sort((a, b) => (b.lastSeenAt || 0) - (a.lastSeenAt || 0));

    const summary = {
      totalUsers: users.length,
      activeToday: users.filter((u) => u.lastSeenAt >= oneDayAgo).length,
      totalPlaylistTracks: users.reduce((sum, u) => sum + u.playlistCount, 0),
      totalFavoriteTracks: users.reduce((sum, u) => sum + u.favoritesCount, 0),
      totalPlays: users.reduce((sum, u) => sum + u.playCount, 0),
      generatedAt: now,
    };

    return new Response(JSON.stringify({ summary, users }), { status: 200, headers: JSON_HEADERS });
  } catch (error) {
    console.error("WuMusic admin usage error:", error);
    return new Response(JSON.stringify({ error: "讀取後台使用狀況失敗" }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }
}
