import {
  getServerSession,
  hasUpstashRedis,
  recordMusicActivity,
  type AuthEnv,
} from "../../lib/upstash-auth";

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };

export async function onRequestPost(context: { request: Request; env: AuthEnv }) {
  const { request, env } = context;

  const session = await getServerSession(request, env);
  if (!session?.profileId) {
    return new Response(JSON.stringify({ ok: false }), { status: 401, headers: JSON_HEADERS });
  }

  if (!hasUpstashRedis(env)) {
    return new Response(JSON.stringify({ ok: false, reason: "redis_not_configured" }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      event?: "visit" | "play" | "ping";
      song?: { id?: string; name?: string; artist?: string; source?: string };
    };
    const event = body.event === "play" || body.event === "ping" ? body.event : "visit";
    const ua = request.headers.get("User-Agent") || "";

    await recordMusicActivity(env, session.profileId, ua, event, body.song);
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
  } catch (error) {
    console.error("WuMusic heartbeat error:", error);
    return new Response(JSON.stringify({ ok: false }), { status: 500, headers: JSON_HEADERS });
  }
}
