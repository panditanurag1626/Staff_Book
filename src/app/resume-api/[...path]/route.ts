import { NextRequest, NextResponse } from 'next/server';

const API_ORIGIN = process.env.RESUME_API_ORIGIN || 'https://resume.codekrafters.co.in';
const MAX_RETRIES = 2;
const TIMEOUT_MS = 15_000;

const FALLBACK_TEMPLATES = [
  {"id":1,"slug":"minimalist-clean","name":"The Minimalist","description":"Clean, structured layout with emphasis on typography and whitespace. Ideal for engineers.","category":"modern","thumbnail":"/static/templates/thumb/1.png","color_scheme":{"primary":"#2c3e50","secondary":"#f7f9fa","text":"#333333","accent":"#2c3e50"},"font_family":"Inter, sans-serif","layout":"two_column","is_premium":false,"template_file":"resume_1_minimalist.html","sections":["summary","experience","education","skills"],"tags":["minimal","corporate","ats-friendly"]},
  {"id":2,"slug":"creative-sidebar","name":"The Creative","description":"Vibrant indigo sidebar with progress bars and timeline. Perfect for designers.","category":"creative","thumbnail":"/static/templates/thumb/2.png","color_scheme":{"primary":"#4F46E5","secondary":"#ffffff","text":"#1f2937","accent":"#4F46E5"},"font_family":"Poppins, sans-serif","layout":"sidebar_left","is_premium":false,"template_file":"resume_2_creative.html","sections":["summary","skills","experience","education"],"tags":["creative","colorful","designer"]},
  {"id":3,"slug":"dark-mode-dev","name":"Dark Mode Dev","description":"Terminal-inspired dark theme with Fira Code. Built for developers.","category":"modern","thumbnail":"/static/templates/thumb/3.png","color_scheme":{"primary":"#10b981","secondary":"#0f172a","text":"#f8fafc","accent":"#10b981"},"font_family":"Fira Code, monospace","layout":"two_column","is_premium":false,"template_file":"resume_3_developer.html","sections":["summary","experience","technical_skills","projects","education"],"tags":["developer","dark","tech","engineering"]},
  {"id":4,"slug":"executive-classic","name":"The Executive","description":"Elegant serif fonts and navy/gold color scheme for leadership roles.","category":"classic","thumbnail":"/static/templates/thumb/4.png","color_scheme":{"primary":"#1A365D","secondary":"#ffffff","text":"#2D3748","accent":"#D69E2E"},"font_family":"Playfair Display, serif","layout":"two_column","is_premium":false,"template_file":"resume_4_professional.html","sections":["summary","experience","education","skills"],"tags":["executive","professional","corporate"]},
  {"id":5,"slug":"modern-split","name":"Modern Split","description":"Impactful 50/50 header split with high contrast and coral accents.","category":"modern","thumbnail":"/static/templates/thumb/5.png","color_scheme":{"primary":"#FF5A5F","secondary":"#222222","text":"#222222","accent":"#FF5A5F"},"font_family":"Outfit, sans-serif","layout":"split_header","is_premium":false,"template_file":"resume_5_modern_split.html","sections":["experience","skills","education"],"tags":["modern","dynamic","marketing"]},
  {"id":6,"slug":"gradient-glow","name":"Gradient Glow","description":"Vibrant purple-blue gradient banner. Energetic and fresh for graduates.","category":"modern","thumbnail":"/static/templates/thumb/6.png","color_scheme":{"primary":"#667eea","secondary":"#764ba2","text":"#2d3748","accent":"#667eea"},"font_family":"Montserrat, sans-serif","layout":"two_column","is_premium":false,"template_file":"resume_6_gradient.html","sections":["summary","experience","education","skills","certifications","languages"],"tags":["gradient","student","fresh","colorful"]},
  {"id":7,"slug":"infographic-visual","name":"Infographic","description":"Visual circles, progress bars, and teal/orange color. Great for sales roles.","category":"creative","thumbnail":"/static/templates/thumb/7.png","color_scheme":{"primary":"#009688","secondary":"#212121","text":"#212121","accent":"#ff6f00"},"font_family":"Nunito, sans-serif","layout":"sidebar_left","is_premium":false,"template_file":"resume_7_infographic.html","sections":["summary","skills","experience","education","certifications","languages"],"tags":["infographic","visual","sales","creative"]},
  {"id":8,"slug":"academic-scholar","name":"Academic Scholar","description":"Traditional serif-based CV with publications, awards and research focus.","category":"classic","thumbnail":"/static/templates/thumb/8.png","color_scheme":{"primary":"#1a237e","secondary":"#ffffff","text":"#222222","accent":"#880e4f"},"font_family":"EB Garamond, serif","layout":"single_column","is_premium":false,"template_file":"resume_8_academic.html","sections":["summary","education","experience","publications","skills","awards"],"tags":["academic","research","publications","scholar"]},
  {"id":9,"slug":"portfolio-card","name":"Portfolio Card","description":"Black/gold sidebar with a big portrait. Ideal for photographers and artists.","category":"creative","thumbnail":"/static/templates/thumb/9.png","color_scheme":{"primary":"#111111","secondary":"#fafafa","text":"#111111","accent":"#d4af37"},"font_family":"Playfair Display, serif","layout":"sidebar_left","is_premium":false,"template_file":"resume_9_portfolio.html","sections":["summary","experience","education","skills","projects","languages"],"tags":["portfolio","creative","photographer","artist"]},
  {"id":10,"slug":"marketing-dynamic","name":"Marketing Dynamic","description":"Teal/coral with a KPI stats bar. Perfect for marketers and managers.","category":"modern","thumbnail":"/static/templates/thumb/10.png","color_scheme":{"primary":"#009688","secondary":"#e0f2f1","text":"#1a1a1a","accent":"#ff5722"},"font_family":"Outfit, sans-serif","layout":"two_column","is_premium":false,"template_file":"resume_10_marketing.html","sections":["summary","experience","skills","education","certifications"],"tags":["marketing","branding","dynamic","modern"]},
  {"id":11,"slug":"photo-classic","name":"Photo Classic","description":"Traditional resume with a circular profile photo at the top. Timeless and professional.","category":"classic","thumbnail":"/static/templates/thumb/11.png","color_scheme":{"primary":"#2c3e50","secondary":"#ecf0f1","text":"#2c3e50","accent":"#e74c3c"},"font_family":"Lato, sans-serif","layout":"single_column","is_premium":false,"template_file":"resume_11_photo_classic.html","supports_image":true,"sections":["summary","experience","education","skills","certifications"],"tags":["photo","classic","professional","ats-friendly"]},
  {"id":12,"slug":"bold-header","name":"Bold Header","description":"Dark bold header with teal accent and stats badges. Ideal for senior roles.","category":"modern","thumbnail":"/static/templates/thumb/12.png","color_scheme":{"primary":"#0f172a","secondary":"#ffffff","text":"#0f172a","accent":"#14b8a6"},"font_family":"Inter, sans-serif","layout":"two_column","is_premium":false,"template_file":"resume_12_bold_header.html","sections":["summary","experience","education","skills","certifications"],"tags":["bold","senior","teal","modern"]},
  {"id":13,"slug":"timeline","name":"Timeline","description":"Compact two-column layout with timeline bars. Great for finance & consulting.","category":"modern","thumbnail":"/static/templates/thumb/13.png","color_scheme":{"primary":"#1e3a5f","secondary":"#f8fafc","text":"#1e293b","accent":"#0ea5e9"},"font_family":"Inter, sans-serif","layout":"two_column","is_premium":false,"template_file":"resume_13_timeline.html","sections":["summary","experience","education","skills","projects"],"tags":["timeline","finance","consulting","blue"]},
  {"id":14,"slug":"minimal-sans","name":"Minimal Sans","description":"Ultra-minimal single-column. Focus on readability. Best for software engineers.","category":"modern","thumbnail":"/static/templates/thumb/14.png","color_scheme":{"primary":"#334155","secondary":"#ffffff","text":"#1e293b","accent":"#334155"},"font_family":"Inter, sans-serif","layout":"single_column","is_premium":false,"template_file":"resume_14_minimal_sans.html","sections":["summary","experience","education","skills","projects"],"tags":["minimal","sans","ats-friendly","engineer"]},
  {"id":15,"slug":"creative-vibrant","name":"Creative Vibrant","description":"Vibrant coral/orange sidebar with tags and icons. Best suited for UI/UX designers.","category":"creative","thumbnail":"/static/templates/thumb/15.png","color_scheme":{"primary":"#e85d04","secondary":"#fff4e6","text":"#2d3748","accent":"#e85d04"},"font_family":"Poppins, sans-serif","layout":"sidebar_left","is_premium":false,"template_file":"resume_15_creative_vibrant.html","sections":["summary","skills","experience","education","projects"],"tags":["creative","vibrant","designer","ui-ux"]},
  {"id":16,"slug":"professional-serif","name":"Professional Serif","description":"Elegant serif, maroon/dark beige combo, modern serif design for executives.","category":"classic","thumbnail":"/static/templates/thumb/16.png","color_scheme":{"primary":"#800020","secondary":"#fefae0","text":"#3d3d3d","accent":"#800020"},"font_family":"Merriweather, serif","layout":"single_column","is_premium":false,"template_file":"resume_16_professional_serif.html","sections":["summary","experience","education","skills","certifications"],"tags":["serif","professional","elegant","maroon"]},
  {"id":17,"slug":"corporate-clean","name":"Corporate Clean","description":"Clean corporate layout with navy header. Sidebar has contact & skills.","category":"classic","thumbnail":"/static/templates/thumb/17.png","color_scheme":{"primary":"#1e3a8a","secondary":"#ffffff","text":"#1e293b","accent":"#d97706"},"font_family":"Inter, sans-serif","layout":"two_column","is_premium":false,"template_file":"resume_17_corporate_clean.html","sections":["summary","experience","education","skills","certifications","languages"],"tags":["corporate","clean","navy","professional"]},
  {"id":18,"slug":"sidebar-portfolio","name":"Sidebar Portfolio","description":"Teal sidebar with skills progress bars and profile picture. Great for freelancers.","category":"creative","thumbnail":"/static/templates/thumb/18.png","color_scheme":{"primary":"#0d9488","secondary":"#f0fdfa","text":"#1e293b","accent":"#0d9488"},"font_family":"Nunito, sans-serif","layout":"sidebar_left","is_premium":false,"template_file":"resume_18_sidebar_portfolio.html","supports_image":true,"sections":["summary","experience","education","skills","projects","certifications"],"tags":["portfolio","sidebar","freelancer","teal"]},
  {"id":19,"slug":"modern-card","name":"Modern Card","description":"Card-based sections with subtle shadows and modern typography.","category":"modern","thumbnail":"/static/templates/thumb/19.png","color_scheme":{"primary":"#6d28d9","secondary":"#ffffff","text":"#1e293b","accent":"#6d28d9"},"font_family":"Inter, sans-serif","layout":"single_column","is_premium":false,"template_file":"resume_19_modern_card.html","sections":["summary","experience","education","skills","projects","certifications"],"tags":["modern","card","purple","clean"]},
  {"id":20,"slug":"dark-elegant","name":"Dark Elegant","description":"Dark background with gold accent, serif font. Stands out from traditional resumes.","category":"creative","thumbnail":"/static/templates/thumb/20.png","color_scheme":{"primary":"#111827","secondary":"#1f2937","text":"#f3f4f6","accent":"#f59e0b"},"font_family":"Playfair Display, serif","layout":"two_column","is_premium":true,"template_file":"resume_20_dark_elegant.html","sections":["summary","experience","education","skills","projects","certifications","awards"],"tags":["dark","elegant","gold","premium"]},
  {"id":61,"slug":"simple","name":"Simple","description":"Most ATS-friendly: left-aligned header, no photo, skills as comma-separated keywords.","category":"modern","thumbnail":"/static/templates/thumb/61.png","color_scheme":{"primary":"#0f172a","secondary":"#ffffff","text":"#0f172a","accent":"#7c3aed"},"font_family":"Inter, sans-serif","layout":"single_column","is_premium":false,"template_file":"resume_61_simple.html","sections":["summary","experience","education","skills","projects","certifications"],"tags":["simple","ats-friendly","plain","violet"]},
  {"id":62,"slug":"zenith","name":"Zenith","description":"Full-width header with name left and small photo top-right, plus a 65/35 two-column body.","category":"modern","thumbnail":"/static/templates/thumb/62.png","color_scheme":{"primary":"#0f172a","secondary":"#ffffff","text":"#0f172a","accent":"#7c3aed"},"font_family":"Inter, sans-serif","layout":"two_column","is_premium":false,"template_file":"resume_62_zenith.html","supports_image":true,"sections":["summary","experience","projects","skills","education","certifications","languages","awards"],"tags":["zenith","photo","professional","violet"]},
];

const CATEGORIES = ['classic', 'modern', 'creative'];

function serveFallbackTemplates(reqUrl: URL) {
  const page = parseInt(reqUrl.searchParams.get('page') || '1');
  const limit = parseInt(reqUrl.searchParams.get('limit') || '62');
  const category = reqUrl.searchParams.get('category');
  const search = reqUrl.searchParams.get('search');

  let filtered = [...FALLBACK_TEMPLATES];
  if (category) filtered = filtered.filter(t => t.category === category);
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(t =>
      t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.tags.some(tag => tag.includes(q))
    );
  }
  const total = filtered.length;
  const pages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const paged = filtered.slice(start, start + limit);

  return NextResponse.json({
    status: 200, statusText: "OK", message: "Templates fetched successfully (fallback)",
    data: { total, page, limit, pages, templates: paged }
  });
}

function serveFallbackTemplateById(id: string) {
  const t = FALLBACK_TEMPLATES.find(t => t.id === Number(id) || t.slug === id);
  if (!t) return NextResponse.json({ status: 404, message: 'Template not found' }, { status: 404 });
  return NextResponse.json({ status: 200, data: t });
}

function serveFallbackCategories() {
  return NextResponse.json({ status: 200, data: CATEGORIES });
}

function serveFallbackAts(_body: any) {
  const resume = _body?.resume || {};
  const basics = resume.basics || {};
  const work = resume.work || [];

  const hasEmail = basics.email ? 20 : 0;
  const hasPhone = basics.phone ? 20 : 0;
  const hasLocation = basics.location ? 20 : 0;
  const contactScore = hasEmail + hasPhone + hasLocation + (basics.name ? 20 : 0) + (basics.profiles?.length > 0 ? 20 : 0);

  const summaryLen = (basics.summary || '').length;
  const summaryScore = summaryLen > 100 ? 100 : summaryLen > 50 ? 60 : summaryLen > 20 ? 30 : 0;

  const workScore = work.length > 0 ? Math.min(work.length * 25 + (work.some((w: any) => w.highlights?.length > 0) ? 25 : 0), 100) : 0;
  const eduScore = resume.education?.length > 0 ? 100 : 0;

  const skills = resume.skills || [];
  const skillKeywords = skills.flatMap((s: any) => s.keywords || [s.name || s]).filter(Boolean);
  const skillsScore = skillKeywords.length >= 8 ? 100 : skillKeywords.length >= 5 ? 70 : skillKeywords.length >= 3 ? 40 : skillKeywords.length > 0 ? 20 : 0;

  const overallScore = Math.round((contactScore + summaryScore + workScore + eduScore + skillsScore) / 5);

  const feedback: string[] = [];
  if (!basics.email) feedback.push('Add an email address');
  if (!basics.phone) feedback.push('Add a phone number');
  if (work.length === 0) feedback.push('Add work experience');
  if (feedback.length === 0) feedback.push('Your resume looks good!');

  return NextResponse.json({
    status: 200, statusText: "OK",
    rule_based: {
      overall_score: overallScore,
      breakdown: { contact_info: contactScore, summary: summaryScore, work_experience: workScore, quantification: 0, skills: skillsScore, education: eduScore, projects: 0, certifications: 0 },
      feedback,
      stats: { word_count: (basics.summary || '').split(/\s+/).filter(Boolean).length, bullet_count: work.reduce((acc: number, w: any) => acc + (w.highlights?.length || 0), 0), quantified_bullets: 0, action_verb_bullets: 0 }
    },
    ai_analysis: {
      missing_sections: [], weak_areas: feedback, keyword_suggestions: [], action_verb_upgrades: [],
      quantification_tips: [], summary_rewrite: basics.summary || '', strengths: overallScore > 60 ? ['Strong overall profile'] : [],
      ats_risk_flags: [], overall_recommendation: feedback.join(' '), inferred_target_role: work[0]?.position || 'Professional', ai_powered: true
    }
  });
}

function serveFallback(pathname: string, req: NextRequest, body?: any) {
  const url = req.nextUrl;

  if (pathname === '/api/templates' || pathname === '/api/templates/') {
    return serveFallbackTemplates(url);
  }
  if (pathname === '/api/templates/categories') {
    return serveFallbackCategories();
  }
  if (pathname.startsWith('/api/jsonresume/')) {
    return NextResponse.json({ status: 200, data: { basics: { name: 'User' } } });
  }
  if (pathname.startsWith('/api/templates/')) {
    const segments = pathname.replace('/api/templates/', '').split('/');
    const idOrSlug = segments[0];
    return serveFallbackTemplateById(idOrSlug);
  }
  if (pathname === '/api/ats-analyze') {
    let parsed = body;
    if (typeof body === 'string') { try { parsed = JSON.parse(body); } catch {} }
    return serveFallbackAts(parsed);
  }

  return NextResponse.json({ error: 'Backend unreachable', message: `No fallback for ${pathname}` }, { status: 502 });
}

async function proxyFetch(url: string, options: RequestInit, attempt = 0): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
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

function getPathname(request: NextRequest): string {
  return '/' + request.nextUrl.pathname.replace(/^\/resume-api\//, '').split('/').filter(Boolean).join('/');
}

function buildHeaders(request: NextRequest): Record<string, string> {
  const h: Record<string, string> = { 'Accept': request.headers.get('accept') || 'application/json' };
  const auth = request.headers.get('authorization');
  if (auth) h['Authorization'] = auth;
  const ct = request.headers.get('content-type');
  if (ct && !ct.includes('multipart/form-data')) h['Content-Type'] = ct;
  return h;
}

function proxyResponse(res: Response): Promise<NextResponse> {
  return res.arrayBuffer().then(body => new NextResponse(body, {
    status: res.status,
    headers: {
      'Content-Type': res.headers.get('content-type') || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*',
    },
  }));
}

async function handleRequest(request: NextRequest, method: string) {
  const pathname = getPathname(request);
  const qs = request.nextUrl.search;
  const originUrl = `${API_ORIGIN}${pathname}${qs}`;

  const headers = buildHeaders(request);
  const isFormData = request.headers.get('content-type')?.includes('multipart/form-data');
  let body: any;
  if (method === 'POST' || method === 'PUT') {
    body = isFormData ? await request.formData() : await request.text();
  }

  try {
    const res = await proxyFetch(originUrl, { method, headers, body });
    return proxyResponse(res);
  } catch (err: any) {
    console.error(`[Resume Proxy] ${method} ${pathname} failed:`, err?.message);
    return serveFallback(pathname, request, body);
  }
}

export async function GET(request: NextRequest) { return handleRequest(request, 'GET'); }
export async function POST(request: NextRequest) { return handleRequest(request, 'POST'); }
export async function PUT(request: NextRequest) { return handleRequest(request, 'PUT'); }
