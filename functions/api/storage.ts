import {
  getServerSession,
  hasUpstashRedis,
  redisGet,
  redisSet,
  type AuthEnv,
} from "../lib/upstash-auth";

const JSON_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

type StorageData = Record<string, string | null>;

type JsonBody = {
  data?: Record<string, unknown>;
  keys?: unknown;
};

interface RedisUserStorageDoc {
  data: Record<string, string>;
  updatedAt: number;
}

const FAVORITE_KEYS = new Set([
  "favoriteSongs",
  "currentFavoriteIndex",
  "favoritePlayMode",
  "favoritePlaybackTime",
]);

const TABLES = {
  playback: "playback_store",
  favorites: "favorites_store",
} as const;

type TableName = (typeof TABLES)[keyof typeof TABLES];

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: JSON_HEADERS,
  });
}

function hasD1(env: AuthEnv): env is AuthEnv & { DB: D1Database } {
  return Boolean(env?.DB && typeof env.DB.prepare === "function");
}

function getTableForKey(key: string): TableName {
  return FAVORITE_KEYS.has(key) ? TABLES.favorites : TABLES.playback;
}

async function ensureTables(env: AuthEnv & { DB: D1Database }): Promise<void> {
  await env.DB.batch([
    env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS playback_store (key TEXT PRIMARY KEY, value TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)"
    ),
    env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS favorites_store (key TEXT PRIMARY KEY, value TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)"
    ),
  ]);
}

/* ── Per-User Upstash Redis Sync (Primary when Upstash is configured) ────── */

async function handleRedisStorage(
  request: Request,
  env: AuthEnv,
  method: string,
  profileId: string
): Promise<Response> {
  const url = new URL(request.url);
  const storageKey = `wumusic:storage:${profileId}`;

  if (method === "GET") {
    if (url.searchParams.get("status")) {
      return jsonResponse({ d1Available: true, backend: "upstash", profileId });
    }

    const doc = (await redisGet<RedisUserStorageDoc>(env, storageKey).catch(() => null)) || {
      data: {},
      updatedAt: 0,
    };
    const storedMap = doc && typeof doc.data === "object" && doc.data ? doc.data : {};

    const keysParam = url.searchParams.get("keys") || "";
    const keys = keysParam
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    const data: StorageData = {};
    if (keys.length > 0) {
      for (const key of keys) {
        data[key] = Object.prototype.hasOwnProperty.call(storedMap, key) ? storedMap[key] : null;
      }
    } else {
      for (const [k, v] of Object.entries(storedMap)) {
        data[k] = v;
      }
    }

    return jsonResponse({ d1Available: true, backend: "upstash", profileId, data });
  }

  if (method === "POST") {
    const body = (await request.json().catch(() => ({}))) as JsonBody;
    const payload = body.data && typeof body.data === "object" && !Array.isArray(body.data) ? body.data : null;
    if (!payload) {
      return jsonResponse({ error: "Invalid payload" }, 400);
    }

    const entries = Object.entries(payload).filter(([key]) => Boolean(key));
    if (entries.length === 0) {
      return jsonResponse({ d1Available: true, backend: "upstash", updated: 0 });
    }

    const existing = (await redisGet<RedisUserStorageDoc>(env, storageKey).catch(() => null)) || {
      data: {},
      updatedAt: 0,
    };
    const nextData: Record<string, string> = {
      ...(existing && typeof existing.data === "object" && existing.data ? existing.data : {}),
    };
    for (const [key, value] of entries) {
      nextData[key] = value == null ? "" : String(value);
    }

    await redisSet(env, storageKey, { data: nextData, updatedAt: Date.now() });
    return jsonResponse({ d1Available: true, backend: "upstash", updated: entries.length });
  }

  if (method === "DELETE") {
    const body = (await request.json().catch(() => ({}))) as JsonBody;
    const keys = Array.isArray(body.keys)
      ? body.keys.filter((key): key is string => typeof key === "string" && Boolean(key))
      : [];
    if (keys.length === 0) {
      return jsonResponse({ d1Available: true, backend: "upstash", deleted: 0 });
    }

    const existing = (await redisGet<RedisUserStorageDoc>(env, storageKey).catch(() => null)) || {
      data: {},
      updatedAt: 0,
    };
    const nextData: Record<string, string> = {
      ...(existing && typeof existing.data === "object" && existing.data ? existing.data : {}),
    };
    let deleted = 0;
    for (const key of keys) {
      if (key in nextData) {
        delete nextData[key];
        deleted += 1;
      }
    }

    await redisSet(env, storageKey, { data: nextData, updatedAt: Date.now() });
    return jsonResponse({ d1Available: true, backend: "upstash", deleted });
  }

  return jsonResponse({ error: "Method not allowed" }, 405);
}

/* ── Legacy D1 Fallback (when Upstash Redis is not configured) ───────────── */

async function handleD1Get(request: Request, env: AuthEnv): Promise<Response> {
  const url = new URL(request.url);
  if (!hasD1(env)) {
    return jsonResponse({ d1Available: false, data: {} });
  }
  if (url.searchParams.get("status")) {
    return jsonResponse({ d1Available: true, backend: "d1" });
  }

  const keys = (url.searchParams.get("keys") || "")
    .split(",")
    .map((key) => key.trim())
    .filter(Boolean);

  await ensureTables(env);

  const data: StorageData = {};
  let rows: Array<{ key: string; value: string | null }> = [];
  if (keys.length > 0) {
    const groupedKeys = keys.reduce(
      (acc, key) => {
        acc[getTableForKey(key)].push(key);
        return acc;
      },
      { [TABLES.playback]: [] as string[], [TABLES.favorites]: [] as string[] }
    );
    const results: Array<{ key: string; value: string | null }> = [];
    for (const [table, tableKeys] of Object.entries(groupedKeys)) {
      if (tableKeys.length === 0) continue;
      const placeholders = tableKeys.map(() => "?").join(",");
      const result = await env.DB.prepare(
        `SELECT key, value FROM ${table} WHERE key IN (${placeholders})`
      )
        .bind(...tableKeys)
        .all();
      results.push(...(((result as any).results || []) as any[]));
    }
    rows = results;
    keys.forEach((key) => {
      data[key] = null;
    });
  } else {
    const playbackResult = await env.DB.prepare("SELECT key, value FROM playback_store").all();
    const favoriteResult = await env.DB.prepare("SELECT key, value FROM favorites_store").all();
    rows = [
      ...(((playbackResult as any).results || []) as any[]),
      ...(((favoriteResult as any).results || []) as any[]),
    ];
  }

  rows.forEach((row) => {
    if (row && typeof row.key === "string") {
      data[row.key] = row.value;
    }
  });

  return jsonResponse({ d1Available: true, backend: "d1", data });
}

async function handleD1Post(request: Request, env: AuthEnv): Promise<Response> {
  if (!hasD1(env)) return jsonResponse({ d1Available: false, data: {} });
  const body = (await request.json().catch(() => ({}))) as JsonBody;
  const payload = body.data && typeof body.data === "object" && !Array.isArray(body.data) ? body.data : null;
  if (!payload) return jsonResponse({ error: "Invalid payload" }, 400);

  const entries = Object.entries(payload).filter(([key]) => Boolean(key));
  if (entries.length === 0) return jsonResponse({ d1Available: true, updated: 0 });

  await ensureTables(env);
  const grouped: Record<string, D1PreparedStatement[]> = {
    [TABLES.playback]: [],
    [TABLES.favorites]: [],
  };

  entries.forEach(([key, value]) => {
    grouped[getTableForKey(key)].push(
      env.DB.prepare(
        `INSERT INTO ${getTableForKey(key)} (key, value, updated_at) VALUES (?1, ?2, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
      ).bind(key, value == null ? "" : String(value))
    );
  });

  await Promise.all(Object.values(grouped).filter((s) => s.length > 0).map((s) => env.DB.batch(s)));
  return jsonResponse({ d1Available: true, updated: entries.length });
}

async function handleD1Delete(request: Request, env: AuthEnv): Promise<Response> {
  if (!hasD1(env)) return jsonResponse({ d1Available: false });
  const body = (await request.json().catch(() => ({}))) as JsonBody;
  const keys = Array.isArray(body.keys)
    ? body.keys.filter((key): key is string => typeof key === "string" && Boolean(key))
    : [];
  if (keys.length === 0) return jsonResponse({ d1Available: true, deleted: 0 });

  await ensureTables(env);
  const grouped: Record<string, D1PreparedStatement[]> = {
    [TABLES.playback]: [],
    [TABLES.favorites]: [],
  };
  keys.forEach((key) => {
    grouped[getTableForKey(key)].push(
      env.DB.prepare(`DELETE FROM ${getTableForKey(key)} WHERE key = ?1`).bind(key)
    );
  });

  await Promise.all(Object.values(grouped).filter((s) => s.length > 0).map((s) => env.DB.batch(s)));
  return jsonResponse({ d1Available: true, deleted: keys.length });
}

export async function onRequest(context: { request: Request; env: AuthEnv }): Promise<Response> {
  const { request, env } = context;
  const method = (request.method || "GET").toUpperCase();

  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers: JSON_HEADERS });
  }

  // Prefer per-user Upstash Redis storage when configured & authenticated
  if (hasUpstashRedis(env)) {
    const session = await getServerSession(request, env);
    if (session?.profileId) {
      return handleRedisStorage(request, env, method, session.profileId);
    }
    return jsonResponse({ d1Available: false, data: {} }, 401);
  }

  if (method === "GET") return handleD1Get(request, env);
  if (method === "POST") return handleD1Post(request, env);
  if (method === "DELETE") return handleD1Delete(request, env);

  return jsonResponse({ error: "Method not allowed" }, 405);
}
