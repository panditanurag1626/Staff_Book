import { NextRequest, NextResponse } from 'next/server';

// Server-side proxy for the Resume API. Single source of truth for how the
// client's `/resume-api/*` calls reach the backend (avoids CORS).
//
// In production set the RESUME_API_ORIGIN env var (Vercel dashboard → Settings
// → Environment Variables). The default below points at the current backend.
const API_ORIGIN = process.env.RESUME_API_ORIGIN || 'https://resume-pro-vqfs.vercel.app';

async function proxy(request: NextRequest, params: Promise<{ path: string[] }>): Promise<NextResponse> {
  try {
    const { path } = await params;
    const pathname = '/' + path.join('/');
    const url = `${API_ORIGIN}${pathname}${request.nextUrl.search}`;

    const headers: Record<string, string> = {
      'Accept': request.headers.get('accept') || 'application/json',
    };
    const auth = request.headers.get('authorization');
    if (auth) headers['Authorization'] = auth;

    let body: BodyInit | null | undefined;
    const contentType = request.headers.get('content-type');
    if (contentType) headers['Content-Type'] = contentType;

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const rawBody = await request.arrayBuffer();
      if (rawBody.byteLength > 0) body = rawBody;
    }

    const res = await fetch(url, { method: request.method, headers, body });
    const resBody = await res.arrayBuffer();

    const responseHeaders: Record<string, string> = {
      'Content-Type': res.headers.get('content-type') || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*',
    };
    // Intentionally NOT copied: 'content-length' and 'content-encoding'.
    // fetch() already decompressed the body, so forwarding the upstream
    // (compressed) length/encoding would corrupt the response in the browser.
    const cacheControl = res.headers.get('cache-control');
    if (cacheControl) responseHeaders['Cache-Control'] = cacheControl;

    return new NextResponse(resBody, { status: res.status, headers: responseHeaders });
  } catch (err: any) {
    return NextResponse.json(
      {
        error: 'Proxy error',
        message: `Could not reach Resume API at ${API_ORIGIN}: ${err?.message || 'unknown error'}`,
      },
      { status: 502 },
    );
  }
}

export async function GET(request: NextRequest, params: { params: Promise<{ path: string[] }> }) {
  return proxy(request, params.params);
}

export async function POST(request: NextRequest, params: { params: Promise<{ path: string[] }> }) {
  return proxy(request, params.params);
}

export async function PUT(request: NextRequest, params: { params: Promise<{ path: string[] }> }) {
  return proxy(request, params.params);
}

export async function PATCH(request: NextRequest, params: { params: Promise<{ path: string[] }> }) {
  return proxy(request, params.params);
}

export async function DELETE(request: NextRequest, params: { params: Promise<{ path: string[] }> }) {
  return proxy(request, params.params);
}

export async function OPTIONS(request: NextRequest, params: { params: Promise<{ path: string[] }> }) {
  return proxy(request, params.params);
}
