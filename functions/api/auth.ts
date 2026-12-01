import {
  authenticateLogin,
  buildSessionCookieHeader,
  getEffectiveAdminPassword,
  getPublicAuthConfig,
  isManagedAuthEnabled,
  LEGACY_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  shouldUseSecureCookie,
  signSessionPayload,
  type AuthEnv,
} from "../lib/upstash-auth";

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };

export async function onRequestGet(context: { env: AuthEnv }) {
  try {
    const config = await getPublicAuthConfig(context.env);
    return new Response(JSON.stringify(config), { status: 200, headers: JSON_HEADERS });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "無法取得認證設定" }),
      { status: 503, headers: JSON_HEADERS }
    );
  }
}

export async function onRequestPost(context: { request: Request; env: AuthEnv }) {
  const { request, env } = context;
  try {
    const body = (await request.json().catch(() => ({}))) as { username?: string; password?: string };
    const config = await getPublicAuthConfig(env);

    if (!config.hasAuth) {
      return new Response(JSON.stringify({ valid: true, success: true, ...config }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    const session = await authenticateLogin(env, body);
    if (!session) {
      return new Response(
        JSON.stringify({
          valid: false,
          success: false,
          message: config.loginMode === "managed" ? "帳號或密碼錯誤，請重新確認" : "密碼錯誤，請重試",
        }),
        { status: 401, headers: JSON_HEADERS }
      );
    }

    const headers = new Headers(JSON_HEADERS);

    if (isManagedAuthEnabled(env)) {
      const token = await signSessionPayload(session, env.AUTH_SECRET!.trim());
      headers.append(
        "Set-Cookie",
        buildSessionCookieHeader(token, request, config.persistSession ? SESSION_MAX_AGE_SECONDS : 48 * 60 * 60)
      );
    } else {
      const legacyPw = getEffectiveAdminPassword(env);
      const secure = shouldUseSecureCookie(request) ? "; Secure" : "";
      headers.append(
        "Set-Cookie",
        `${LEGACY_COOKIE_NAME}=${btoa(legacyPw)}; Max-Age=${48 * 60 * 60}; Path=/; SameSite=Lax; HttpOnly${secure}`
      );
    }

    return new Response(
      JSON.stringify({
        valid: true,
        success: true,
        session: {
          accountId: session.accountId,
          profileId: session.profileId,
          username: session.username,
          name: session.name,
          role: session.role,
          mode: session.mode,
        },
        ...config,
      }),
      { status: 200, headers }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        valid: false,
        success: false,
        message: error instanceof Error ? error.message : "登入失敗，請稍後再試",
      }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
