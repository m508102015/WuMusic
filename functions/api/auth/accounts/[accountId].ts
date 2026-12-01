import {
  deleteManagedAccount,
  getServerSession,
  isSuperAdminSession,
  updateManagedAccount,
  type AuthEnv,
} from "../../../lib/upstash-auth";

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

export async function onRequestPatch(context: {
  request: Request;
  env: AuthEnv;
  params: { accountId: string };
}) {
  const auth = await requireSuperAdmin(context.request, context.env);
  if ("error" in auth) return auth.error;

  try {
    const body = (await context.request.json().catch(() => ({}))) as {
      name?: string;
      password?: string;
      role?: string;
    };
    const account = await updateManagedAccount(context.env, context.params.accountId, body);
    return new Response(JSON.stringify({ account }), { status: 200, headers: JSON_HEADERS });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "更新帳號失敗" }),
      { status: 400, headers: JSON_HEADERS }
    );
  }
}

export async function onRequestDelete(context: {
  request: Request;
  env: AuthEnv;
  params: { accountId: string };
}) {
  const auth = await requireSuperAdmin(context.request, context.env);
  if ("error" in auth) return auth.error;

  try {
    await deleteManagedAccount(context.env, context.params.accountId);
    return new Response(JSON.stringify({ success: true }), { status: 200, headers: JSON_HEADERS });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "刪除帳號失敗" }),
      { status: 400, headers: JSON_HEADERS }
    );
  }
}
