import type { NextRequest } from "next/server";

const UPSTREAM_API_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://skill-bridge-server-xi.vercel.app"
).replace(/\/$/, "");

const NULL_BODY_STATUSES = new Set([204, 205, 304]);

async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const targetUrl = `${UPSTREAM_API_URL}/api/${path.join("/")}${req.nextUrl.search}`;

  const upstreamHeaders = new Headers();
  req.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (
      lower === "host" ||
      lower === "connection" ||
      lower === "content-length" ||
      lower === "accept-encoding" ||
      lower === "if-none-match" ||
      lower === "if-modified-since"
    ) {
      return;
    }
    upstreamHeaders.set(key, value);
  });

  if (!upstreamHeaders.has("origin")) {
    upstreamHeaders.set("origin", req.nextUrl.origin);
  }

  let body: ArrayBuffer | undefined;
  if (req.method !== "GET" && req.method !== "HEAD") {
    const rawBody = await req.arrayBuffer();
    if (rawBody.byteLength > 0) {
      body = rawBody;
    }
  }

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(targetUrl, {
      method: req.method,
      headers: upstreamHeaders,
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    return Response.json(
      {
        success: false,
        message: "Unable to reach upstream SkillBridge API server.",
      },
      { status: 502 }
    );
  }

  const responseHeaders = new Headers();
  upstreamResponse.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (
      lower === "set-cookie" ||
      lower === "content-encoding" ||
      lower === "content-length" ||
      lower === "transfer-encoding"
    ) {
      return;
    }
    responseHeaders.append(key, value);
  });

  const isHttps =
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https";

  const setCookies =
    typeof upstreamResponse.headers.getSetCookie === "function"
      ? upstreamResponse.headers.getSetCookie()
      : [];

  for (const rawCookie of setCookies) {
    let rewritten = rawCookie
      .replace(/;\s*Domain=[^;]+/gi, "")
      .replace(/;\s*SameSite=(None|Strict|Lax)/gi, "; SameSite=Lax");

    if (!isHttps) {
      rewritten = rewritten.replace(/;\s*Secure/gi, "");
    }

    responseHeaders.append("set-cookie", rewritten);
  }

  const isNullBody =
    req.method === "HEAD" || NULL_BODY_STATUSES.has(upstreamResponse.status);

  const responseBody = isNullBody
    ? null
    : await upstreamResponse.arrayBuffer();

  return new Response(responseBody, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers: responseHeaders,
  });
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}

export async function OPTIONS(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}