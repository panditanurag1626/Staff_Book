import { NextRequest, NextResponse } from 'next/server';

const API_ORIGIN = process.env.RESUME_API_ORIGIN || 'https://resume.codekrafters.co.in';
const MAX_RETRIES = 2;
const TIMEOUT_MS = 15_000;
const FALLBACK_BASE = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : 'http://localhost:3000';

/** Make a proxied fetch with timeout + retry */
async function proxyFetch(
  url: string,
  options: RequestInit & { timeout?: number },
  attempt = 0,
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeout ?? TIMEOUT_MS);

  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } catch (err: any) {
    if (attempt < MAX_RETRIES) {
      return proxyFetch(url, options, attempt + 1);
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

/** Fallback: forward to local API routes when backend is unreachable */
async function fallbackToLocal(pathname: string, request: NextRequest) {
  // pathname is like /api/templates, local routes are at /api/templates
  const localUrl = `${FALLBACK_BASE}${pathname}${request.nextUrl.search}`;
  const headers: Record<string, string> = {};
  const ct = request.headers.get('content-type');
  if (ct) headers['Content-Type'] = ct;
  headers['Accept'] = 'application/json';

  const res = await fetch(localUrl, {
    method: request.method,
    headers,
    body: request.method === 'POST' || request.method === 'PUT' ? await request.text() : undefined,
  });

  const body = await res.arrayBuffer();
  return new NextResponse(body, {
    status: res.status,
    headers: {
      'Content-Type': res.headers.get('content-type') || 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

async function handleRequest(request: NextRequest, method: string) {
  try {
    const urlObj = new URL(request.url);
    const pathParts = urlObj.pathname.replace(/^\/resume-api\//, '').split('/').filter(Boolean);
    const pathname = '/' + pathParts.join('/');
    const qs = request.nextUrl.search;
    const url = `${API_ORIGIN}${pathname}${qs}`;

    const headers: Record<string, string> = {
      'Accept': request.headers.get('accept') || 'application/json',
    };
    const auth = request.headers.get('authorization');
    if (auth) headers['Authorization'] = auth;
    const ct = request.headers.get('content-type');
    if (ct && !ct.includes('multipart/form-data')) headers['Content-Type'] = ct;

    const isFormData = ct?.includes('multipart/form-data');
    const body = method === 'POST' || method === 'PUT'
      ? (isFormData ? await request.formData() : await request.text())
      : undefined;

    const res = await proxyFetch(url, { method, headers, body: body as any });
    const responseBody = await res.arrayBuffer();

    return new NextResponse(responseBody, {
      status: res.status,
      headers: {
        'Content-Type': res.headers.get('content-type') || 'application/octet-stream',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (err: any) {
    console.error(`[Resume Proxy] ${method} ${request.nextUrl.pathname} failed:`, err?.message);

    // Fallback to local API routes for templates & ATS endpoints
    const urlObj = new URL(request.url);
    const pathname = urlObj.pathname.replace(/^\/resume-api/, '');
    if (
      pathname.startsWith('/api/templates') ||
      pathname.startsWith('/api/ats-analyze') ||
      pathname.startsWith('/api/jsonresume')
    ) {
      try {
        return await fallbackToLocal(pathname, request);
      } catch (fallbackErr: any) {
        console.error(`[Resume Proxy] Fallback also failed:`, fallbackErr?.message);
      }
    }

    return NextResponse.json(
      {
        error: 'Backend unreachable',
        message: err?.message || 'Connection to resume API server failed',
        detail: process.env.NODE_ENV === 'development' ? err?.stack : undefined,
      },
      { status: 502 },
    );
  }
}

export async function GET(request: NextRequest) {
  return handleRequest(request, 'GET');
}

export async function POST(request: NextRequest) {
  return handleRequest(request, 'POST');
}

export async function PUT(request: NextRequest) {
  return handleRequest(request, 'PUT');
}
