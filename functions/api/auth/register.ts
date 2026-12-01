import {
  buildSessionCookieHeader,
  getPublicAuthConfig,
  registerManagedAccount,
  SESSION_MAX_AGE_SECONDS,
  signSessionPayload,
  type AuthEnv,
} from "../../lib/upstash-auth";

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };

export async function onRequestPost(context: { request: Request; env: AuthEnv }) {
  const { request, env } = context;
  try {
    const body = (await request.json().catch(() => ({}))) as {
      username?: string;
      name?: string;
      password?: string;
    };

    const session = await registerManagedAccount(env, body);
    const config = await getPublicAuthConfig(env);
    const token = await signSessionPayload(session, env.AUTH_SECRET!.trim());

    const headers = new Headers(JSON_HEADERS);
    headers.append(
      "Set-Cookie",
      buildSessionCookieHeader(token, request, config.persistSession ? SESSION_MAX_AGE_SECONDS : 48 * 60 * 60)
    );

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
      { status: 201, headers }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "註冊失敗，請稍後再試";
    const status = message.includes("UPSTASH_REDIS") ? 503 : 400;
    return new Response(JSON.stringify({ valid: false, success: false, message }), {
      status,
      headers: JSON_HEADERS,
    });
  }
}
