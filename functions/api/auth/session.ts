import {
  buildClearCookiesHeaders,
  getPublicAuthConfig,
  getServerSession,
  type AuthEnv,
} from "../../lib/upstash-auth";

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };

export async function onRequestGet(context: { request: Request; env: AuthEnv }) {
  const { request, env } = context;
  try {
    const [config, session] = await Promise.all([
      getPublicAuthConfig(env),
      getServerSession(request, env),
    ]);

    return new Response(
      JSON.stringify({
        authenticated: Boolean(session),
        session: session
          ? {
              accountId: session.accountId,
              profileId: session.profileId,
              username: session.username,
              name: session.name,
              role: session.role,
              mode: session.mode,
            }
          : null,
        ...config,
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        authenticated: false,
        session: null,
        error: error instanceof Error ? error.message : "無法檢查登入狀態",
      }),
      { status: 503, headers: JSON_HEADERS }
    );
  }
}

export async function onRequestDelete(context: { request: Request }) {
  const headers = new Headers(JSON_HEADERS);
  for (const cookie of buildClearCookiesHeaders(context.request)) {
    headers.append("Set-Cookie", cookie);
  }
  return new Response(JSON.stringify({ success: true }), { status: 200, headers });
}
