import {
  createManagedAccount,
  getPublicAuthConfig,
  getServerSession,
  isSuperAdminSession,
  listAccountInfo,
  type AuthEnv,
} from "../../lib/upstash-auth";

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };

async function requireSuperAdmin(request: Request, env: AuthEnv) {
  const session = await getServerSession(request, env);
  if (!session) {
    return {
      error: new Response(JSON.stringify({ error: "需要登入才能存取" }), { status: 401, headers: JSON_HEADERS }),
    };
  }
  if (!isSuperAdminSession(session)) {
    return {
      error: new Response(JSON.stringify({ error: "需要超級管理員權限" }), { status: 403, headers: JSON_HEADERS }),
    };
  }
  return { session };
}

export async function onRequestGet(context: { request: Request; env: AuthEnv }) {
  const auth = await requireSuperAdmin(context.request, context.env);
  if ("error" in auth) return auth.error;

  const config = await getPublicAuthConfig(context.env);
  const accounts = await listAccountInfo(context.env);
  return new Response(
    JSON.stringify({
      loginMode: config.loginMode,
      managed: config.loginMode === "managed",
      accounts,
      totalCount: accounts.length,
    }),
    { status: 200, headers: JSON_HEADERS }
  );
}

export async function onRequestPost(context: { request: Request; env: AuthEnv }) {
  const auth = await requireSuperAdmin(context.request, context.env);
  if ("error" in auth) return auth.error;

  try {
    const body = (await context.request.json().catch(() => ({}))) as {
      username?: string;
      name?: string;
      password?: string;
      role?: string;
    };
    const account = await createManagedAccount(context.env, body);
    return new Response(JSON.stringify({ account }), { status: 201, headers: JSON_HEADERS });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "建立帳號失敗" }),
      { status: 400, headers: JSON_HEADERS }
    );
  }
}
