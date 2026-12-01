import {
  getPublicAuthConfig,
  getServerSession,
  isSuperAdminSession,
  type AuthEnv,
} from "./lib/upstash-auth";

const PUBLIC_PATH_PATTERNS = [
  /^\/login(?:\.html)?(?:\/|$)/,
  /^\/api\/login(?:\/|$)/,
  /^\/api\/auth(?:\/(?:register|session))?(?:\/|$)/,
];

const ADMIN_PAGE_PATTERN = /^\/admin(?:\.html)?(?:\/|$)/;

const PUBLIC_FILE_EXTENSIONS = new Set([
  ".css",
  ".js",
  ".png",
  ".svg",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".txt",
  ".map",
  ".json",
  ".woff",
  ".woff2",
]);

function hasPublicExtension(pathname: string): boolean {
  const lastDotIndex = pathname.lastIndexOf(".");
  if (lastDotIndex === -1) return false;
  const extension = pathname.slice(lastDotIndex).toLowerCase();
  return PUBLIC_FILE_EXTENSIONS.has(extension);
}

function isPublicPath(pathname: string): boolean {
  return (
    PUBLIC_PATH_PATTERNS.some((pattern) => pattern.test(pathname)) ||
    hasPublicExtension(pathname)
  );
}

function isApiPath(pathname: string): boolean {
  return pathname.startsWith("/api/") || pathname === "/proxy" || pathname === "/palette";
}

async function authMiddleware(context: any) {
  const { request, env } = context as { request: Request; env: AuthEnv };
  const url = new URL(request.url);
  const pathname = url.pathname;

  if (isPublicPath(pathname)) {
    return context.next();
  }

  let config;
  try {
    config = await getPublicAuthConfig(env);
  } catch (err) {
    console.error("Auth config check failed:", err);
    return context.next();
  }

  if (!config.hasAuth) {
    return context.next();
  }

  const session = await getServerSession(request, env);
  if (!session) {
    if (isApiPath(pathname)) {
      return new Response(JSON.stringify({ error: "Authentication required" }), {
        status: 401,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      });
    }
    const loginUrl = new URL("/login", url);
    return Response.redirect(loginUrl.toString(), 302);
  }

  // Only super_admin can open /admin page
  if (ADMIN_PAGE_PATTERN.test(pathname) && !isSuperAdminSession(session)) {
    const homeUrl = new URL("/", url);
    return Response.redirect(homeUrl.toString(), 302);
  }

  return context.next();
}

async function i18nMiddleware(context: any) {
  const { env, next } = context;
  const response = await next();
  const language = env?.language || env?.LANGUAGE;

  if (language === "ENG" && response.headers.get("content-type")?.includes("text/html")) {
    return new HTMLRewriter()
      .on("head", {
        element(element: any) {
          element.prepend(`<script>window.SITE_LANGUAGE = "ENG";</script>`, { html: true });
        },
      })
      .transform(response);
  }

  return response;
}

export const onRequest = [authMiddleware, i18nMiddleware];
