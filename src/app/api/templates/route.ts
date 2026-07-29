import { NextRequest, NextResponse } from 'next/server';

const TEMPLATES = {
  "status": 200,
  "statusText": "OK",
  "message": "Templates fetched successfully",
  "data": {
    "total": 62,
    "page": 1,
    "limit": 62,
    "pages": 1,
    "templates": [
      {"id":1,"slug":"minimalist-clean","name":"The Minimalist","description":"Clean, structured layout with emphasis on typography and whitespace. Ideal for engineers.","category":"modern","thumbnail":"/static/templates/thumb/1.png","color_scheme":{"primary":"#2c3e50","secondary":"#f7f9fa","text":"#333333","accent":"#2c3e50"},"font_family":"Inter, sans-serif","layout":"two_column","is_premium":false,"template_file":"resume_1_minimalist.html","sections":["summary","experience","education","skills"],"tags":["minimal","corporate","ats-friendly"],"render_url":"/api/templates/1/render","preview_url":"/api/templates/1/preview"},
      {"id":2,"slug":"creative-sidebar","name":"The Creative","description":"Vibrant indigo sidebar with progress bars and timeline. Perfect for designers.","category":"creative","thumbnail":"/static/templates/thumb/2.png","color_scheme":{"primary":"#4F46E5","secondary":"#ffffff","text":"#1f2937","accent":"#4F46E5"},"font_family":"Poppins, sans-serif","layout":"sidebar_left","is_premium":false,"template_file":"resume_2_creative.html","sections":["summary","skills","experience","education"],"tags":["creative","colorful","designer"],"render_url":"/api/templates/2/render","preview_url":"/api/templates/2/preview"},
      {"id":3,"slug":"dark-mode-dev","name":"Dark Mode Dev","description":"Terminal-inspired dark theme with Fira Code. Built for developers.","category":"modern","thumbnail":"/static/templates/thumb/3.png","color_scheme":{"primary":"#10b981","secondary":"#0f172a","text":"#f8fafc","accent":"#10b981"},"font_family":"Fira Code, monospace","layout":"two_column","is_premium":false,"template_file":"resume_3_developer.html","sections":["summary","experience","technical_skills","projects","education"],"tags":["developer","dark","tech","engineering"],"render_url":"/api/templates/3/render","preview_url":"/api/templates/3/preview"},
      {"id":4,"slug":"executive-classic","name":"The Executive","description":"Elegant serif fonts and navy/gold color scheme for leadership roles.","category":"classic","thumbnail":"/static/templates/thumb/4.png","color_scheme":{"primary":"#1A365D","secondary":"#ffffff","text":"#2D3748","accent":"#D69E2E"},"font_family":"Playfair Display, serif","layout":"two_column","is_premium":false,"template_file":"resume_4_professional.html","sections":["summary","experience","education","skills"],"tags":["executive","professional","corporate"],"render_url":"/api/templates/4/render","preview_url":"/api/templates/4/preview"},
      {"id":5,"slug":"modern-split","name":"Modern Split","description":"Impactful 50/50 header split with high contrast and coral accents.","category":"modern","thumbnail":"/static/templates/thumb/5.png","color_scheme":{"primary":"#FF5A5F","secondary":"#222222","text":"#222222","accent":"#FF5A5F"},"font_family":"Outfit, sans-serif","layout":"split_header","is_premium":false,"template_file":"resume_5_modern_split.html","sections":["experience","skills","education"],"tags":["modern","dynamic","marketing"],"render_url":"/api/templates/5/render","preview_url":"/api/templates/5/preview"},
      {"id":6,"slug":"gradient-glow","name":"Gradient Glow","description":"Vibrant purple-blue gradient banner. Energetic and fresh for graduates.","category":"modern","thumbnail":"/static/templates/thumb/6.png","color_scheme":{"primary":"#667eea","secondary":"#764ba2","text":"#2d3748","accent":"#667eea"},"font_family":"Montserrat, sans-serif","layout":"two_column","is_premium":false,"template_file":"resume_6_gradient.html","sections":["summary","experience","education","skills","certifications","languages"],"tags":["gradient","student","fresh","colorful"],"render_url":"/api/templates/6/render","preview_url":"/api/templates/6/preview"},
      {"id":7,"slug":"infographic-visual","name":"Infographic","description":"Visual circles, progress bars, and teal/orange color. Great for sales roles.","category":"creative","thumbnail":"/static/templates/thumb/7.png","color_scheme":{"primary":"#009688","secondary":"#212121","text":"#212121","accent":"#ff6f00"},"font_family":"Nunito, sans-serif","layout":"sidebar_left","is_premium":false,"template_file":"resume_7_infographic.html","sections":["summary","skills","experience","education","certifications","languages"],"tags":["infographic","visual","sales","creative"],"render_url":"/api/templates/7/render","preview_url":"/api/templates/7/preview"},
      {"id":8,"slug":"academic-scholar","name":"Academic Scholar","description":"Traditional serif-based CV with publications, awards and research focus.","category":"classic","thumbnail":"/static/templates/thumb/8.png","color_scheme":{"primary":"#1a237e","secondary":"#ffffff","text":"#222222","accent":"#880e4f"},"font_family":"EB Garamond, serif","layout":"single_column","is_premium":false,"template_file":"resume_8_academic.html","sections":["summary","education","experience","publications","skills","awards"],"tags":["academic","research","publications","scholar"],"render_url":"/api/templates/8/render","preview_url":"/api/templates/8/preview"},
      {"id":9,"slug":"portfolio-card","name":"Portfolio Card","description":"Black/gold sidebar with a big portrait. Ideal for photographers and artists.","category":"creative","thumbnail":"/static/templates/thumb/9.png","color_scheme":{"primary":"#111111","secondary":"#fafafa","text":"#111111","accent":"#d4af37"},"font_family":"Playfair Display, serif","layout":"sidebar_left","is_premium":false,"template_file":"resume_9_portfolio.html","sections":["summary","experience","education","skills","projects","languages"],"tags":["portfolio","creative","photographer","artist"],"render_url":"/api/templates/9/render","preview_url":"/api/templates/9/preview"},
      {"id":10,"slug":"marketing-dynamic","name":"Marketing Dynamic","description":"Teal/coral with a KPI stats bar. Perfect for marketers and managers.","category":"modern","thumbnail":"/static/templates/thumb/10.png","color_scheme":{"primary":"#009688","secondary":"#e0f2f1","text":"#1a1a1a","accent":"#ff5722"},"font_family":"Outfit, sans-serif","layout":"two_column","is_premium":false,"template_file":"resume_10_marketing.html","sections":["summary","experience","skills","education","certifications"],"tags":["marketing","branding","dynamic","modern"],"render_url":"/api/templates/10/render","preview_url":"/api/templates/10/preview"},
      {"id":11,"slug":"photo-classic","name":"Photo Classic","description":"Traditional resume with a circular profile photo at the top. Timeless and professional.","category":"classic","thumbnail":"/static/templates/thumb/11.png","color_scheme":{"primary":"#2c3e50","secondary":"#ecf0f1","text":"#2c3e50","accent":"#e74c3c"},"font_family":"Lato, sans-serif","layout":"single_column","is_premium":false,"template_file":"resume_11_photo_classic.html","supports_image":true,"sections":["summary","experience","education","skills","certifications"],"tags":["photo","classic","professional","ats-friendly"],"render_url":"/api/templates/11/render","preview_url":"/api/templates/11/preview"},
      {"id":61,"slug":"simple","name":"Simple","description":"Most ATS-friendly: left-aligned header, no photo, skills as comma-separated keywords.","category":"modern","thumbnail":"/static/templates/thumb/61.png","color_scheme":{"primary":"#0f172a","secondary":"#ffffff","text":"#0f172a","accent":"#7c3aed"},"font_family":"Inter, sans-serif","layout":"single_column","is_premium":false,"template_file":"resume_61_simple.html","sections":["summary","experience","education","skills","projects","certifications"],"tags":["simple","ats-friendly","plain","violet"],"render_url":"/api/templates/61/render","preview_url":"/api/templates/61/preview"},
      {"id":62,"slug":"zenith","name":"Zenith","description":"Full-width header with name left and small photo top-right, plus a 65/35 two-column body.","category":"modern","thumbnail":"/static/templates/thumb/62.png","color_scheme":{"primary":"#0f172a","secondary":"#ffffff","text":"#0f172a","accent":"#7c3aed"},"font_family":"Inter, sans-serif","layout":"two_column","is_premium":false,"template_file":"resume_62_zenith.html","supports_image":true,"sections":["summary","experience","projects","skills","education","certifications","languages","awards"],"tags":["zenith","photo","professional","violet"],"render_url":"/api/templates/62/render","preview_url":"/api/templates/62/preview"}
    ]
  }
};

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '62');
  const category = searchParams.get('category');
  const isPremium = searchParams.get('is_premium');
  const search = searchParams.get('search');

  let filtered = [...TEMPLATES.data.templates];

  if (category) {
    filtered = filtered.filter(t => t.category === category);
  }
  if (isPremium !== null) {
    filtered = filtered.filter(t => String(t.is_premium) === isPremium);
  }
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(t =>
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.tags.some(tag => tag.includes(q))
    );
  }

  const total = filtered.length;
  const pages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const paged = filtered.slice(start, start + limit);

  return NextResponse.json({
    ...TEMPLATES,
    data: {
      total,
      page,
      limit,
      pages,
      templates: paged,
    }
  });
}
