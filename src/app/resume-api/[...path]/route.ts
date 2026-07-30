import { NextRequest, NextResponse } from 'next/server';

const API_ORIGIN = process.env.RESUME_API_ORIGIN || 'https://resume-pro-vqfs.vercel.app';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  try {
    const { path } = await params;
    const pathname = '/' + path.join('/');
    const qs = request.nextUrl.search;
    const url = `${API_ORIGIN}${pathname}${qs}`;

    const headers: Record<string, string> = {
      'Accept': request.headers.get('accept') || 'application/json',
    };
    const auth = request.headers.get('authorization');
    if (auth) headers['Authorization'] = auth;
    const ct = request.headers.get('content-type');
    if (ct) headers['Content-Type'] = ct;

    const res = await fetch(url, { method: 'GET', headers });
    if (res.status >= 500) {
      // Upstream error — return graceful fallback
      if (pathname.startsWith('/api/templates') || pathname === '/api/ats-analyze' || pathname === '/api/jd-match') {
        return NextResponse.json({ status: 200, data: null });
      }
      return NextResponse.json(
        { error: 'Upstream error', message: `Upstream returned ${res.status}` },
        { status: 502 },
      );
    }
    const body = await res.arrayBuffer();

    return new NextResponse(body, {
      status: res.status,
      headers: {
        'Content-Type': res.headers.get('content-type') || 'application/octet-stream',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (err: any) {
    const pathname = '/' + (await params).path.join('/');
    // Return empty success for common endpoints when upstream is down
    if (pathname.startsWith('/api/templates') || pathname === '/api/ats-analyze' || pathname === '/api/jd-match') {
      return NextResponse.json({ status: 200, data: null });
    }
    return NextResponse.json(
      { error: 'Proxy error', message: err?.message },
      { status: 502 },
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  try {
    const { path } = await params;
    const pathname = '/' + path.join('/');
    const qs = request.nextUrl.search;
    const url = `${API_ORIGIN}${pathname}${qs}`;

    const contentType = request.headers.get('content-type') || 'application/json';
    const isFormData = contentType.includes('multipart/form-data');
    const body = isFormData ? await request.formData() : await request.text();

    const headers: Record<string, string> = {
      'Accept': request.headers.get('accept') || 'application/json',
    };
    const auth = request.headers.get('authorization');
    if (auth) headers['Authorization'] = auth;

    const fetchHeaders: Record<string, string> = { ...headers };
    if (!isFormData) fetchHeaders['Content-Type'] = contentType;

    const res = await fetch(url, {
      method: 'POST',
      headers: fetchHeaders,
      body: body as any,
    });

    if (res.status >= 500) {
      if (pathname === '/api/ats-analyze' || pathname === '/api/jd-match') {
        return NextResponse.json({ status: 200, data: null });
      }
      return NextResponse.json(
        { error: 'Upstream error', message: `Upstream returned ${res.status}` },
        { status: 502 },
      );
    }

    const responseBody = await res.arrayBuffer();

    return new NextResponse(responseBody, {
      status: res.status,
      headers: {
        'Content-Type': res.headers.get('content-type') || 'application/octet-stream',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (err: any) {
    const pathname = '/' + (await params).path.join('/');
    if (pathname === '/api/ats-analyze' || pathname === '/api/jd-match') {
      return NextResponse.json({ status: 200, data: null });
    }
    return NextResponse.json(
      { error: 'Proxy error', message: err?.message },
      { status: 502 },
    );
  }
}
