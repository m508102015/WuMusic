/**
 * WuMusic Shared Authentication, Upstash Redis REST Client & Usage Activity Core
 *
 * 100% compatible with m508102015/WUvideo:
 *   - Redis key `auth:accounts:v1` (shared StoredAccountRecord[] array)
 *   - PBKDF2 SHA-256 (100,000 iterations, 32 bytes, base64url) password hashing
 *   - HMAC-SHA256 `kvideo_session` cookie (v1.<base64urlPayload>.<base64urlSignature>)
 *   - Same env vars: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, AUTH_SECRET, SUPER_ADMIN_USERNAMES
 *
 * WuMusic-specific per-user keys (never collides with WUvideo keys):
 *   - `wumusic:storage:<profileId>`  -> per-user synced playlists, favorites, settings
 *   - `wumusic:activity:<profileId>` -> per-user visits, play counts, device type, recent played songs
 */

export type Role = "super_admin" | "admin" | "viewer";
export type LoginMode = "none" | "legacy_password" | "managed";

export interface AuthEnv {
  UPSTASH_REDIS_REST_URL?: string;
  UPSTASH_REDIS_REST_TOKEN?: string;
  AUTH_SECRET?: string;
  SUPER_ADMIN_USERNAMES?: string;
  ADMIN_PASSWORD?: string;
  ACCESS_PASSWORD?: string;
  PASSWORD?: string;
  ACCOUNTS?: string;
  MANAGED_AUTH_ENABLED?: string;
  PERSIST_SESSION?: string;
  DB?: D1Database;
}

export interface StoredAccountRecord {
  id: string;
  username: string;
  name: string;
  role: Role;
  customPermissions: string[];
  passwordHash: string;
  passwordSalt: string;
  createdAt: number;
  updatedAt: number;
}

export interface AccountInfo {
  id: string;
  username: string;
  name: string;
  role: Role;
  customPermissions: string[];
  createdAt: number;
  updatedAt: number;
}

export interface SessionPayload {
  accountId: string;
  profileId: string;
  username?: string;
  name: string;
  role: Role;
  customPermissions?: string[];
  mode: "managed" | "legacy";
  iat: number;
}

export interface PublicAuthConfig {
  hasAuth: boolean;
  loginMode: LoginMode;
  canSelfRegister: boolean;
  persistSession: boolean;
}

export interface WuMusicRecentTrack {
  id: string;
  name: string;
  artist: string;
  source: string;
  timestamp: number;
}

export interface WuMusicActivityRecord {
  firstSeenAt: number;
  lastSeenAt: number;
  visitCount: number;
  playCount: number;
  deviceType: string;
  userAgent: string;
  recentPlayed: WuMusicRecentTrack[];
}

export const SESSION_COOKIE_NAME = "kvideo_session";
export const LEGACY_COOKIE_NAME = "auth";
export const MANAGED_ACCOUNTS_KEY = "auth:accounts:v1";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

const PBKDF2_ITERATIONS = 100_000;
const PBKDF2_KEY_BYTES = 32;
const SESSION_TOKEN_VERSION = "v1";

const ALLOWED_PERMISSIONS = new Set([
  "source_management",
  "account_management",
  "danmaku_api",
  "data_management",
  "player_settings",
  "danmaku_appearance",
  "view_settings",
  "iptv_access",
  "iptv_source_management",
  "iptv_builtin_sources",
]);

/* ============================================================================
 * 1. UPSTASH REDIS REST CLIENT (Zero-dependency, @upstash/redis compatible)
 * ========================================================================== */

export function hasUpstashRedis(env: AuthEnv): boolean {
  return Boolean(
    typeof env?.UPSTASH_REDIS_REST_URL === "string" &&
      env.UPSTASH_REDIS_REST_URL.trim() &&
      typeof env?.UPSTASH_REDIS_REST_TOKEN === "string" &&
      env.UPSTASH_REDIS_REST_TOKEN.trim()
  );
}

function getUpstashBase(env: AuthEnv): { url: string; token: string } | null {
  if (!hasUpstashRedis(env)) return null;
  return {
    url: env.UPSTASH_REDIS_REST_URL!.trim().replace(/\/+$/, ""),
    token: env.UPSTASH_REDIS_REST_TOKEN!.trim(),
  };
}

function parseUpstashValue<T>(raw: unknown): T | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return raw as unknown as T;
    }
  }
  return raw as T;
}

export async function redisGet<T>(env: AuthEnv, key: string): Promise<T | null> {
  const cfg = getUpstashBase(env);
  if (!cfg) return null;

  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["GET", key]),
  });
  if (!res.ok) {
    throw new Error(`Upstash Redis GET failed (${res.status})`);
  }
  const payload = (await res.json()) as { result?: unknown; error?: string };
  if (payload.error) {
    throw new Error(`Upstash Redis GET error: ${payload.error}`);
  }
  return parseUpstashValue<T>(payload.result);
}

export async function redisSet(env: AuthEnv, key: string, value: unknown): Promise<void> {
  const cfg = getUpstashBase(env);
  if (!cfg) throw new Error("Upstash Redis is not configured");

  const serialized = typeof value === "string" ? value : JSON.stringify(value);
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["SET", key, serialized]),
  });
  if (!res.ok) {
    throw new Error(`Upstash Redis SET failed (${res.status})`);
  }
  const payload = (await res.json()) as { error?: string };
  if (payload.error) {
    throw new Error(`Upstash Redis SET error: ${payload.error}`);
  }
}

export async function redisDel(env: AuthEnv, key: string): Promise<void> {
  const cfg = getUpstashBase(env);
  if (!cfg) return;

  await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["DEL", key]),
  });
}

export async function redisPipeline(env: AuthEnv, commands: string[][]): Promise<unknown[]> {
  const cfg = getUpstashBase(env);
  if (!cfg || commands.length === 0) return [];

  const res = await fetch(`${cfg.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
  });
  if (!res.ok) {
    throw new Error(`Upstash Redis pipeline failed (${res.status})`);
  }
  const rows = (await res.json()) as Array<{ result?: unknown; error?: string }>;
  return rows.map((row) => (row && !row.error ? parseUpstashValue(row.result) : null));
}

/* ============================================================================
 * 2. CRYPTO & TOKEN HELPERS (Byte-for-byte compatible with WUvideo)
 * ========================================================================== */

function bytesToBinary(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return binary;
}

function binaryToBytes(binary: string): Uint8Array {
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeBase64Url(bytes: Uint8Array): string {
  return btoa(bytesToBinary(bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return binaryToBytes(atob(`${normalized}${padding}`));
}

function encodeText(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

function decodeText(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes);
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

export function createRandomToken(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return encodeBase64Url(bytes);
}

export async function hashPassword(password: string, salt?: string): Promise<{ hash: string; salt: string }> {
  const effectiveSalt = salt || createRandomToken();
  const key = await crypto.subtle.importKey("raw", toArrayBuffer(encodeText(password)), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations: PBKDF2_ITERATIONS,
      salt: toArrayBuffer(encodeText(effectiveSalt)),
    },
    key,
    PBKDF2_KEY_BYTES * 8
  );
  return {
    hash: encodeBase64Url(new Uint8Array(bits)),
    salt: effectiveSalt,
  };
}

export async function verifyPassword(password: string, salt: string, expectedHash: string): Promise<boolean> {
  const actual = await hashPassword(password, salt);
  return actual.hash === expectedHash;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    toArrayBuffer(encodeText(secret)),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signSessionPayload(payload: SessionPayload, secret: string): Promise<string> {
  const encodedPayload = encodeBase64Url(encodeText(JSON.stringify(payload)));
  const message = `${SESSION_TOKEN_VERSION}.${encodedPayload}`;
  const key = await importHmacKey(secret);
  const signature = await crypto.subtle.sign("HMAC", key, toArrayBuffer(encodeText(message)));
  return `${message}.${encodeBase64Url(new Uint8Array(signature))}`;
}

export async function verifySessionToken(token: string, secret: string): Promise<SessionPayload | null> {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [version, encodedPayload, encodedSignature] = parts;
  if (version !== SESSION_TOKEN_VERSION) return null;

  try {
    const key = await importHmacKey(secret);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      toArrayBuffer(decodeBase64Url(encodedSignature)),
      toArrayBuffer(encodeText(`${version}.${encodedPayload}`))
    );
    if (!valid) return null;

    const payload = JSON.parse(decodeText(decodeBase64Url(encodedPayload)));
    if (!payload || typeof payload !== "object") return null;
    if (!payload.accountId || !payload.profileId || !payload.name || !payload.role || !payload.mode || !payload.iat) {
      return null;
    }

    return {
      accountId: String(payload.accountId),
      profileId: String(payload.profileId),
      username: payload.username ? String(payload.username) : undefined,
      name: String(payload.name),
      role: normalizeRole(payload.role),
      customPermissions: normalizePermissions(payload.customPermissions),
      mode: payload.mode === "managed" ? "managed" : "legacy",
      iat: Number(payload.iat),
    };
  } catch {
    return null;
  }
}

/* ============================================================================
 * 3. ACCOUNT & ROLE HELPERS (Exact WUvideo parity)
 * ========================================================================== */

export function normalizeRole(value: unknown): Role {
  if (value === "super_admin" || value === "admin" || value === "viewer") return value;
  return "viewer";
}

export function normalizePermissions(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  return values.filter((v): v is string => typeof v === "string" && ALLOWED_PERMISSIONS.has(v));
}

export function normalizeUsername(value: string): string {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isDesignatedSuperAdmin(env: AuthEnv, username?: string): boolean {
  if (!username) return false;
  const normalized = normalizeUsername(username);
  const rawList = (env?.SUPER_ADMIN_USERNAMES || "ilove6933").trim();
  return rawList
    .split(",")
    .map((item) => normalizeUsername(item))
    .filter(Boolean)
    .includes(normalized);
}

export function isManagedAuthEnabled(env: AuthEnv): boolean {
  return Boolean(typeof env?.AUTH_SECRET === "string" && env.AUTH_SECRET.trim() && hasUpstashRedis(env));
}

export function getEffectiveAdminPassword(env: AuthEnv): string {
  return (env?.ADMIN_PASSWORD || env?.ACCESS_PASSWORD || env?.PASSWORD || "").trim();
}

export function isLegacyAuthConfigured(env: AuthEnv): boolean {
  return Boolean(getEffectiveAdminPassword(env));
}

function isStoredAccountRecord(value: unknown): value is StoredAccountRecord {
  if (!value || typeof value !== "object") return false;
  const r = value as Partial<StoredAccountRecord>;
  return (
    typeof r.id === "string" &&
    typeof r.username === "string" &&
    typeof r.name === "string" &&
    typeof r.passwordHash === "string" &&
    typeof r.passwordSalt === "string" &&
    typeof r.createdAt === "number" &&
    typeof r.updatedAt === "number"
  );
}

function normalizeStoredAccount(env: AuthEnv, value: StoredAccountRecord): StoredAccountRecord {
  const normalizedUsername = normalizeUsername(value.username);
  return {
    ...value,
    username: normalizedUsername,
    role: isDesignatedSuperAdmin(env, normalizedUsername) ? "super_admin" : normalizeRole(value.role),
    customPermissions: normalizePermissions(value.customPermissions),
  };
}

export async function readManagedAccounts(env: AuthEnv): Promise<StoredAccountRecord[]> {
  if (!hasUpstashRedis(env)) return [];
  const stored = await redisGet<unknown>(env, MANAGED_ACCOUNTS_KEY);
  if (!Array.isArray(stored)) return [];
  return stored.filter(isStoredAccountRecord).map((acc) => normalizeStoredAccount(env, acc));
}

export async function saveManagedAccounts(env: AuthEnv, accounts: StoredAccountRecord[]): Promise<void> {
  await redisSet(env, MANAGED_ACCOUNTS_KEY, accounts);
}

export async function ensureManagedAccountsBootstrapped(env: AuthEnv): Promise<StoredAccountRecord[]> {
  if (!isManagedAuthEnabled(env)) return [];
  const existing = await readManagedAccounts(env);
  if (existing.length > 0) return existing;

  const adminPassword = getEffectiveAdminPassword(env);
  if (!adminPassword) return [];

  const pw = await hashPassword(adminPassword);
  const now = Date.now();
  const adminAccount: StoredAccountRecord = {
    id: crypto.randomUUID(),
    username: "admin",
    name: "超級管理員",
    role: "super_admin",
    customPermissions: [],
    passwordHash: pw.hash,
    passwordSalt: pw.salt,
    createdAt: now,
    updatedAt: now,
  };
  await saveManagedAccounts(env, [adminAccount]);
  return [adminAccount];
}

export async function getPublicAuthConfig(env: AuthEnv): Promise<PublicAuthConfig> {
  const managedEnabled = isManagedAuthEnabled(env);
  let loginMode: LoginMode = "none";

  if (managedEnabled) {
    // In WuMusic, whenever Upstash Redis + AUTH_SECRET are configured, enable managed multi-user login immediately
    // (even if no accounts exist yet, users can register or bootstrap admin)
    loginMode = "managed";
  } else if (isLegacyAuthConfigured(env)) {
    loginMode = "legacy_password";
  }

  return {
    hasAuth: loginMode !== "none",
    loginMode,
    canSelfRegister: managedEnabled,
    persistSession: env?.PERSIST_SESSION !== "false",
  };
}

export function parseCookies(request: Request): Record<string, string> {
  const header = request.headers.get("Cookie") || "";
  const out: Record<string, string> = {};
  header.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(value);
  });
  return out;
}

export function shouldUseSecureCookie(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (forwarded) return forwarded === "https";
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function buildSessionCookieHeader(token: string, request: Request, maxAge = SESSION_MAX_AGE_SECONDS): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];
  if (shouldUseSecureCookie(request)) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function buildClearCookiesHeaders(request: Request): string[] {
  const secure = shouldUseSecureCookie(request) ? "; Secure" : "";
  return [
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
    `${LEGACY_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
  ];
}

export async function getServerSession(request: Request, env: AuthEnv): Promise<SessionPayload | null> {
  const cookies = parseCookies(request);
  const managedEnabled = isManagedAuthEnabled(env);

  if (managedEnabled) {
    const token = cookies[SESSION_COOKIE_NAME];
    if (!token) return null;
    const payload = await verifySessionToken(token, env.AUTH_SECRET!.trim());
    if (!payload) return null;
    return {
      ...payload,
      role: isDesignatedSuperAdmin(env, payload.username) ? "super_admin" : payload.role,
    };
  }

  // Legacy single-password compatibility
  const legacyPassword = getEffectiveAdminPassword(env);
  if (legacyPassword && cookies[LEGACY_COOKIE_NAME] === btoa(legacyPassword)) {
    return {
      accountId: "legacy-admin",
      profileId: "legacy-admin",
      username: "admin",
      name: "管理員",
      role: "super_admin",
      customPermissions: [],
      mode: "legacy",
      iat: Date.now(),
    };
  }

  return null;
}

export function isSuperAdminSession(session: SessionPayload | null): boolean {
  return Boolean(session && session.role === "super_admin");
}

export async function authenticateLogin(
  env: AuthEnv,
  body: { username?: string; password?: string }
): Promise<SessionPayload | null> {
  const password = typeof body?.password === "string" ? body.password : "";
  if (!password) return null;

  if (isManagedAuthEnabled(env)) {
    const normalizedUsername = normalizeUsername(body?.username || "");
    if (!normalizedUsername) return null;

    const adminPassword = getEffectiveAdminPassword(env);
    const usesBootstrapAdmin = normalizedUsername === "admin" && Boolean(adminPassword) && password === adminPassword;

    const accounts = await ensureManagedAccountsBootstrapped(env);
    let account = accounts.find((acc) => acc.username === normalizedUsername);

    if (!account) {
      if (!usesBootstrapAdmin) return null;
      const pw = await hashPassword(password);
      const now = Date.now();
      account = {
        id: crypto.randomUUID(),
        username: "admin",
        name: "超級管理員",
        role: "super_admin",
        customPermissions: [],
        passwordHash: pw.hash,
        passwordSalt: pw.salt,
        createdAt: now,
        updatedAt: now,
      };
      await saveManagedAccounts(env, [...accounts, account]);
    } else {
      const valid = await verifyPassword(password, account.passwordSalt, account.passwordHash);
      if (!valid) {
        if (!usesBootstrapAdmin) return null;
        const pw = await hashPassword(password);
        account = {
          ...account,
          passwordHash: pw.hash,
          passwordSalt: pw.salt,
          updatedAt: Date.now(),
        };
        await saveManagedAccounts(
          env,
          accounts.map((item) => (item.id === account!.id ? account! : item))
        );
      }
    }

    return {
      accountId: account.id,
      profileId: account.id,
      username: account.username,
      name: account.name,
      role: isDesignatedSuperAdmin(env, account.username) ? "super_admin" : account.role,
      customPermissions: account.customPermissions,
      mode: "managed",
      iat: Date.now(),
    };
  }

  // Legacy single-password mode
  const legacyPassword = getEffectiveAdminPassword(env);
  if (legacyPassword && password === legacyPassword) {
    return {
      accountId: "legacy-admin",
      profileId: "legacy-admin",
      username: "admin",
      name: "管理員",
      role: "super_admin",
      customPermissions: [],
      mode: "legacy",
      iat: Date.now(),
    };
  }

  return null;
}

export async function registerManagedAccount(
  env: AuthEnv,
  body: { username?: string; name?: string; password?: string }
): Promise<SessionPayload> {
  if (!isManagedAuthEnabled(env)) {
    throw new Error("尚未設定 UPSTASH_REDIS_REST_URL、UPSTASH_REDIS_REST_TOKEN 與 AUTH_SECRET，無法啟用多帳號註冊");
  }

  const username = normalizeUsername(body?.username || "");
  const password = typeof body?.password === "string" ? body.password : "";
  const displayName = (typeof body?.name === "string" ? body.name.trim() : "") || username;

  if (!username || username.length < 2) {
    throw new Error("使用者名稱至少需要 2 個英數字元");
  }
  if (!password || password.length < 4) {
    throw new Error("密碼長度至少需要 4 個字元");
  }

  const accounts = await ensureManagedAccountsBootstrapped(env);
  if (accounts.some((acc) => acc.username === username)) {
    throw new Error("此使用者名稱已被註冊，請直接登入或換一個名稱");
  }

  const hasSuperAdmin = accounts.some((acc) => acc.role === "super_admin");
  const role: Role = isDesignatedSuperAdmin(env, username) || !hasSuperAdmin ? "super_admin" : "viewer";
  const pw = await hashPassword(password);
  const now = Date.now();

  const created: StoredAccountRecord = {
    id: crypto.randomUUID(),
    username,
    name: displayName,
    role,
    customPermissions: [],
    passwordHash: pw.hash,
    passwordSalt: pw.salt,
    createdAt: now,
    updatedAt: now,
  };

  await saveManagedAccounts(env, [...accounts, created]);

  return {
    accountId: created.id,
    profileId: created.id,
    username: created.username,
    name: created.name,
    role: created.role,
    customPermissions: created.customPermissions,
    mode: "managed",
    iat: now,
  };
}

export async function listAccountInfo(env: AuthEnv): Promise<AccountInfo[]> {
  if (!isManagedAuthEnabled(env)) return [];
  const accounts = await ensureManagedAccountsBootstrapped(env);
  return accounts.map((acc) => ({
    id: acc.id,
    username: acc.username,
    name: acc.name,
    role: acc.role,
    customPermissions: acc.customPermissions,
    createdAt: acc.createdAt,
    updatedAt: acc.updatedAt,
  }));
}

function ensureOneSuperAdmin(accounts: StoredAccountRecord[]): void {
  if (!accounts.some((acc) => acc.role === "super_admin")) {
    throw new Error("系統至少需保留一位超級管理員帳號");
  }
}

export async function createManagedAccount(
  env: AuthEnv,
  body: { username?: string; name?: string; password?: string; role?: string }
): Promise<AccountInfo> {
  if (!isManagedAuthEnabled(env)) throw new Error("雲端帳號系統尚未啟用");

  const username = normalizeUsername(body?.username || "");
  const name = (typeof body?.name === "string" ? body.name.trim() : "") || username;
  const password = typeof body?.password === "string" ? body.password : "";
  const role = normalizeRole(body?.role);

  if (!username || username.length < 2) throw new Error("帳號至少需要 2 個英數字元");
  if (!password || password.length < 4) throw new Error("密碼長度至少需要 4 個字元");

  const accounts = await ensureManagedAccountsBootstrapped(env);
  if (accounts.some((acc) => acc.username === username)) {
    throw new Error("此帳號已存在");
  }

  const pw = await hashPassword(password);
  const now = Date.now();
  const created: StoredAccountRecord = {
    id: crypto.randomUUID(),
    username,
    name,
    role: isDesignatedSuperAdmin(env, username) ? "super_admin" : role,
    customPermissions: [],
    passwordHash: pw.hash,
    passwordSalt: pw.salt,
    createdAt: now,
    updatedAt: now,
  };

  const next = [...accounts, created];
  ensureOneSuperAdmin(next);
  await saveManagedAccounts(env, next);

  return {
    id: created.id,
    username: created.username,
    name: created.name,
    role: created.role,
    customPermissions: created.customPermissions,
    createdAt: created.createdAt,
    updatedAt: created.updatedAt,
  };
}

export async function updateManagedAccount(
  env: AuthEnv,
  accountId: string,
  body: { name?: string; password?: string; role?: string }
): Promise<AccountInfo> {
  if (!isManagedAuthEnabled(env)) throw new Error("雲端帳號系統尚未啟用");

  const accounts = await ensureManagedAccountsBootstrapped(env);
  const idx = accounts.findIndex((acc) => acc.id === accountId);
  if (idx === -1) throw new Error("找不到該帳號");

  const current = accounts[idx];
  const nextRole =
    typeof body?.role === "string"
      ? isDesignatedSuperAdmin(env, current.username)
        ? "super_admin"
        : normalizeRole(body.role)
      : current.role;

  const updated: StoredAccountRecord = {
    ...current,
    name: typeof body?.name === "string" && body.name.trim() ? body.name.trim() : current.name,
    role: nextRole,
    updatedAt: Date.now(),
  };

  if (typeof body?.password === "string" && body.password.trim()) {
    if (body.password.length < 4) throw new Error("新密碼長度至少需要 4 個字元");
    const pw = await hashPassword(body.password);
    updated.passwordHash = pw.hash;
    updated.passwordSalt = pw.salt;
  }

  const next = accounts.map((acc) => (acc.id === accountId ? updated : acc));
  ensureOneSuperAdmin(next);
  await saveManagedAccounts(env, next);

  return {
    id: updated.id,
    username: updated.username,
    name: updated.name,
    role: updated.role,
    customPermissions: updated.customPermissions,
    createdAt: updated.createdAt,
    updatedAt: updated.updatedAt,
  };
}

export async function deleteManagedAccount(env: AuthEnv, accountId: string): Promise<void> {
  if (!isManagedAuthEnabled(env)) throw new Error("雲端帳號系統尚未啟用");
  const accounts = await ensureManagedAccountsBootstrapped(env);
  const next = accounts.filter((acc) => acc.id !== accountId);
  if (next.length === accounts.length) throw new Error("找不到該帳號");
  ensureOneSuperAdmin(next);
  await saveManagedAccounts(env, next);
}

/* ============================================================================
 * 4. DEVICE DETECTION & WUMUSIC ACTIVITY TRACKING
 * ========================================================================== */

export function detectDeviceType(userAgent: string): string {
  const ua = (userAgent || "").toLowerCase();
  if (/wuvideo-tv|kvideo-tv|mitv|xiaomi|mibox|patchwall|android tv|smarttv|googletv|tizen|webos/.test(ua)) {
    return "電視 (TV)";
  }
  if (/iphone|ipad|ipod/.test(ua)) {
    return "iOS 行動裝置";
  }
  if (/android/.test(ua)) {
    return "Android 手機";
  }
  if (/windows|macintosh|linux/.test(ua)) {
    return "電腦瀏覽器";
  }
  return "其他裝置";
}

export async function recordMusicActivity(
  env: AuthEnv,
  profileId: string,
  userAgent: string,
  event: "visit" | "play" | "ping",
  song?: { id?: string; name?: string; artist?: string; source?: string }
): Promise<void> {
  if (!hasUpstashRedis(env) || !profileId) return;

  const key = `wumusic:activity:${profileId}`;
  const existing = (await redisGet<WuMusicActivityRecord>(env, key).catch(() => null)) || null;
  const now = Date.now();

  let recentPlayed = Array.isArray(existing?.recentPlayed) ? [...existing!.recentPlayed] : [];
  let playCount = Number(existing?.playCount) || 0;
  let visitCount = Number(existing?.visitCount) || 0;

  if (event === "visit") {
    visitCount += 1;
  }

  if (event === "play" && song && typeof song.name === "string" && song.name.trim()) {
    playCount += 1;
    const track: WuMusicRecentTrack = {
      id: String(song.id || ""),
      name: song.name.trim().slice(0, 160),
      artist: String(song.artist || "未知藝術家").trim().slice(0, 120),
      source: String(song.source || "youtube").trim().slice(0, 32),
      timestamp: now,
    };
    // Avoid duplicating the exact same song back-to-back within 2 minutes
    const top = recentPlayed[0];
    if (top && top.id === track.id && top.name === track.name && now - top.timestamp < 120_000) {
      recentPlayed[0] = track;
    } else {
      recentPlayed = [track, ...recentPlayed.filter((item) => !(item.id === track.id && item.source === track.source))].slice(0, 12);
    }
  }

  const record: WuMusicActivityRecord = {
    firstSeenAt: existing?.firstSeenAt || now,
    lastSeenAt: now,
    visitCount: Math.max(visitCount, 1),
    playCount,
    deviceType: detectDeviceType(userAgent),
    userAgent: (userAgent || "").slice(0, 200),
    recentPlayed,
  };

  await redisSet(env, key, record);
}
