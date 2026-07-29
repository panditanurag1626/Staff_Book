import { NextRequest, NextResponse } from 'next/server';

const TEMPLATES_DATA = [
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
  {"id":61,"slug":"simple","name":"Simple","description":"Most ATS-friendly: left-aligned header, no photo, skills as comma-separated keywords.","category":"modern","thumbnail":"/static/templates/thumb/61.png","color_scheme":{"primary":"#0f172a","secondary":"#ffffff","text":"#0f172a","accent":"#7c3aed"},"font_family":"Inter, sans-serif","layout":"single_column","is_premium":false,"template_file":"resume_61_simple.html","sections":["summary","experience","education","skills","projects","certifications"],"tags":["simple","ats-friendly","plain","violet"]},
  {"id":62,"slug":"zenith","name":"Zenith","description":"Full-width header with name left and small photo top-right, plus a 65/35 two-column body.","category":"modern","thumbnail":"/static/templates/thumb/62.png","color_scheme":{"primary":"#0f172a","secondary":"#ffffff","text":"#0f172a","accent":"#7c3aed"},"font_family":"Inter, sans-serif","layout":"two_column","is_premium":false,"template_file":"resume_62_zenith.html","supports_image":true,"sections":["summary","experience","projects","skills","education","certifications","languages","awards"],"tags":["zenith","photo","professional","violet"]},
];

const CATEGORIES = ['classic', 'modern', 'creative'];

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string[] } },
) {
  const [slug1, slug2] = params.slug;

  if (slug1 === 'categories') {
    return NextResponse.json({ status: 200, data: CATEGORIES });
  }

  if (slug2 === 'preview' || slug2 === 'render') {
    const template = TEMPLATES_DATA.find(t => t.id === Number(slug1) || t.slug === slug1);
    if (!template) {
      return NextResponse.json({ status: 404, message: 'Template not found' }, { status: 404 });
    }
    return NextResponse.json({ status: 200, data: { ...template, html: '<div>Preview not available</div>' } });
  }

  const template = TEMPLATES_DATA.find(t => t.id === Number(slug1) || t.slug === slug1);
  if (!template) {
    return NextResponse.json({ status: 404, message: 'Template not found' }, { status: 404 });
  }
  return NextResponse.json({ status: 200, data: template });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string[] } },
) {
  const [slug1, slug2] = params.slug;

  if (slug2 === 'render') {
    const template = TEMPLATES_DATA.find(t => t.id === Number(slug1) || t.slug === slug1);
    if (!template) {
      return NextResponse.json({ status: 404, message: 'Template not found' }, { status: 404 });
    }
    let body: Record<string, any> = {};
    try { body = await req.json(); } catch {}
    const resumeData = body.data || body.resume || {};
    const html = generateMinimalHtml(template, resumeData);
    return NextResponse.json({ status: 200, data: { html, template } });
  }

  return NextResponse.json({ status: 400, message: 'Invalid path' }, { status: 400 });
}

function generateMinimalHtml(template: typeof TEMPLATES_DATA[0], resume: any): string {
  const basics = resume.basics || resume.personal_information || {};
  const work = resume.work || resume.work_experience || [];
  const education = resume.education || resume.education_details || [];
  const skills = resume.skills || resume.skills_data || [];
  const projects = resume.projects || [];
  const certs = resume.certificates || resume.certifications || [];
  const summaryText = basics.summary || basics.professional_summary || '';

  const { color_scheme, font_family, layout } = template;
  const { primary, secondary, text: textColor, accent } = color_scheme;
  const isTwoCol = layout === 'two_column' || layout === 'sidebar_left';

  const skillList = skills
    .map((s: any) => s.keywords || [s.name || s])
    .flat()
    .filter(Boolean)
    .map((s: string) => `<span style="background:${primary}20;color:${primary};padding:2px 8px;border-radius:4px;font-size:12px;margin:2px 4px 2px 0;display:inline-block">${s}</span>`)
    .join('');

  const workHtml = work.map((w: any) => `
    <div style="margin-bottom:16px">
      <div style="font-weight:600;font-size:14px">${w.position || w.job_title || 'Role'} @ ${w.name || w.company || w.employer || 'Company'}</div>
      <div style="font-size:12px;color:#666">${w.startDate || w.start_date || ''} — ${w.endDate || w.end_date || 'Present'}</div>
      ${w.summary || w.description ? `<div style="font-size:13px;margin-top:4px">${w.summary || w.description}</div>` : ''}
      ${w.highlights?.length ? `<ul style="margin:4px 0;padding-left:16px">${w.highlights.map((h: string) => `<li style="font-size:12px">${h}</li>`).join('')}</ul>` : ''}
    </div>
  `).join('');

  const eduHtml = education.map((e: any) => `
    <div style="margin-bottom:12px">
      <div style="font-weight:600;font-size:14px">${e.institution || e.school || e.college || 'Institution'}</div>
      <div style="font-size:12px;color:#666">${e.studyType || e.degree || e.course || ''} ${e.field || e.field_of_study || e.major || '' ? 'in ' + (e.field || e.field_of_study || e.major) : ''}</div>
      <div style="font-size:12px;color:#666">${e.startDate || e.start_date || ''} — ${e.endDate || e.end_date || ''}</div>
    </div>
  `).join('');

  const leftContent = `
    <div style="margin-bottom:20px">
      <h2 style="font-size:18px;color:${primary};border-bottom:2px solid ${primary};padding-bottom:4px;margin:0 0 12px">Professional Summary</h2>
      <p style="font-size:13px;line-height:1.6;color:${textColor};margin:0">${summaryText || 'No summary provided'}</p>
    </div>
    ${workHtml ? `<div style="margin-bottom:20px"><h2 style="font-size:18px;color:${primary};border-bottom:2px solid ${primary};padding-bottom:4px;margin:0 0 12px">Experience</h2>${workHtml}</div>` : ''}
    ${eduHtml ? `<div style="margin-bottom:20px"><h2 style="font-size:18px;color:${primary};border-bottom:2px solid ${primary};padding-bottom:4px;margin:0 0 12px">Education</h2>${eduHtml}</div>` : ''}
  `;

  const rightContent = skillList ? `
    <div style="margin-bottom:20px">
      <h2 style="font-size:16px;color:${primary};border-bottom:2px solid ${primary};padding-bottom:4px;margin:0 0 12px">Skills</h2>
      <div>${skillList}</div>
    </div>
  ` : '';

  return `
    <!DOCTYPE html>
    <html><head>
      <meta charset="utf-8"/>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=${font_family.replace(/,/g,'&family=').replace(/ /g,'+')}');
        * { margin:0; padding:0; box-sizing:border-box; }
        body { font-family:${font_family}; background:#f0f0f0; padding:40px; }
      </style>
    </head><body>
      <div style="max-width:900px;margin:0 auto;background:${secondary};border-radius:8px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.12)">
        <div style="background:${primary};padding:32px 40px;color:#fff">
          <h1 style="font-size:28px;font-weight:700;margin:0">${basics.name || 'Your Name'}</h1>
          <div style="margin-top:8px;font-size:13px;opacity:.9">
            ${[basics.email, basics.phone, basics.location].filter(Boolean).join(' · ')}
          </div>
        </div>
        <div style="padding:32px 40px;display:${isTwoCol ? 'flex' : 'block'};gap:32px">
          ${isTwoCol ? `<div style="flex:1">${leftContent}</div><div style="width:280px;flex-shrink:0">${rightContent}</div>` : `${leftContent}${rightContent ? `<hr style="margin:20px 0;border:none;border-top:1px solid #eee"/>${rightContent}` : ''}`}
        </div>
        <div style="text-align:center;padding:12px;font-size:11px;color:#999;border-top:1px solid #eee">
          Generated by StaffBook Resume Builder
        </div>
      </div>
    </body></html>
  `;
}
