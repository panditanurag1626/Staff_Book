import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { resumeApiClient, templatePreviewUrl, printTemplate, downloadTemplatePdf, renderTemplateHtml, openHtmlWindow, openHtmlPrintWindow, withResumeApiBase, toJsonResumeFormat, getTemplates, getTemplate, getTemplateCategories } from '@/services/resumeApi';
import { FALLBACK_TEMPLATES } from '@/lib/api/templates-fallback';
import { THEME } from '../../styles/theme';
import Card from '../shared/Card';
import PremiumUpgradeModal from '../shared/PremiumUpgradeModal';
import { FiStar, FiLoader, FiCheck } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';

interface Template {
  id: number;
  name: string;
  description: string;
  category: string;
  is_premium: boolean;
  preview_url: string;
  render_url: string;
  thumbnail: string;
  color_scheme: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
  };
  slug: string;
  tags: string[];
}

interface ResumeTemplatesProps {
  usedTemplateIds?: string[];
}

const ResumeTemplates: React.FC<ResumeTemplatesProps> = ({ usedTemplateIds = [] }) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const uploadId = searchParams.get('upload_id') || searchParams.get('resume_id'); // Fallback if needed
  const templateIdParam = searchParams.get('template_id');

  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const { user } = useAuth();
  const TEMPLATES_PER_PAGE = 12;

  const hasPremiumAccess = user?.user_balance_job_seeker?.premium_designs_available === 1 || (user?.userBalance?.no_of_resume ?? 0) > 0;

  // Resolve a deep-linked template_id, even if it's not on the current page.
  useEffect(() => {
    if (!templateIdParam) return;
    if (selectedTemplate?.id.toString() === templateIdParam) return;

    const found = templates.find((t) => t.id.toString() === templateIdParam);
    if (found) {
      setSelectedTemplate(found);
      return;
    }
    getTemplate(templateIdParam)
      .then((tpl) => { if (tpl) setSelectedTemplate(tpl); })
      .catch(() => { /* fall back to grid */ });
  }, [templates, templateIdParam]);

  const handleTemplateSelect = (template: Template) => {
    if (template.is_premium && !hasPremiumAccess) {
      setShowPremiumModal(true);
      return;
    }
    if (!uploadId) {
      setSelectedTemplate(template);
      const params = new URLSearchParams(searchParams.toString());
      params.set('template_id', template.id.toString());
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    } else {
      setSelectedTemplate(template);
      const params = new URLSearchParams(searchParams.toString());
      params.set('template_id', template.id.toString());
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    }
  };

  const buildGroupedDataFromStorage = (id: string) => {
    try {
      // Prefer the latest builder data so edits (experience, summary, etc.)
      // are reflected in the template preview / download.
      const builderRaw = localStorage.getItem('resume_builder_data_' + id);
      if (builderRaw) {
        const builder = JSON.parse(builderRaw);
        const bd = builder?.data;
        if (bd && bd.personal_information) return bd;
      }
      const raw = localStorage.getItem('rawResumeData_' + id);
      if (!raw) return null;
      const response = JSON.parse(raw);
      const d = response?.data;
      if (!d) return null;

      // Already in grouped format (from UploadResumeCard)
      if (d.personal_information) return d;

      // JSON Resume format — convert to grouped
      const basics = d.basics || {};
      const workExp = (d.work || []).map((w: any) => ({
        job_title: w.position || '',
        company: w.name || '',
        location: w.location || '',
        duration: `${w.startDate || ''} - ${w.endDate || 'Present'}`,
        start_date: w.startDate || '',
        end_date: w.endDate || 'Present',
        responsibilities: w.highlights || (w.summary ? [w.summary] : [])
      }));
      const edu = (d.education || []).map((e: any) => ({
        degree: e.studyType || e.degree || '',
        major: e.area || null,
        institution: e.institution || '',
        location: e.location || '',
        start_year: e.startDate || null,
        end_year: e.endDate || null,
        grade: e.score || null
      }));
      const skills = d.skills?.flatMap?.((s: any) => s.keywords || [s.name]) || [];
      const certs = (d.certificates || []).map((c: any) => ({
        name: c.name || '',
        issuing_organization: c.issuer || '',
        date_obtained: c.date || ''
      }));
      const projects = (d.projects || []).map((p: any) => ({
        name: p.name || '',
        description: p.description || '',
        url: p.url || '',
        start_date: p.startDate || p.start_date || '',
        end_date: p.endDate || p.end_date || '',
        highlights: p.highlights || []
      }));
      const profiles = basics.profiles || [];
      const findProfile = (name: string) => profiles.find((p: any) => p.network?.toLowerCase() === name);

      return {
        personal_information: {
          full_name: basics.name || '',
          email: basics.email || '',
          phone: basics.phone || '',
          location: basics.location || '',
          linkedin_profile: findProfile('linkedin')?.url || null,
          github_profile: findProfile('github')?.url || null,
          portfolio_website: basics.url || null
        },
        professional_summary: basics.summary || '',
        work_experience: workExp,
        education: edu,
        projects,
        hobbies: Array.isArray(d.interests) ? d.interests.map((i: any) => i.name || '') : [],
        skills,
        certifications: certs,
        additional_info: {
          technical_skills: skills,
          soft_skills: [],
          languages: Array.isArray(d.languages) ? d.languages.map((l: any) => l.language || l.name || '') : [],
          achievements: (d.awards || []).map((a: any) => a.title || ''),
          awards: (d.awards || []).map((a: any) => a.title || ''),
          github_url: findProfile('github')?.url || '',
          years_of_experience: 0,
          inferred_job_title: workExp[0]?.job_title || ''
        },
        parsing_info: { accuracy: 100, label: 'high' }
      };
    } catch {
      return null;
    }
  };

  const generateLocalResumeHtml = (data: any): string => {
    const pi = data.personal_information || {};
    const exp = data.work_experience || [];
    const edu = data.education || [];
    const skl = data.skills || [];
    const cert = data.certifications || [];
    const proj = data.projects || [];
    const summary = data.professional_summary || '';

    const addInfo = data.additional_info || {};
    const p = {
      fullName: pi.full_name || '',
      email: pi.email || '',
      phone: pi.phone || '',
      location: pi.location || '',
      linkedin: pi.linkedin_profile || '',
      github: pi.github_profile || addInfo.github_url || '',
      portfolio: pi.portfolio_website || '',
    };

    const esc = (s: string) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    const fmt = (v: any) => v ? esc(String(v)) : '';
    const cleanLine = (s: string) => s.replace(/\/\/.*$/gm, '').replace(/\bundefined\b/gi, '').replace(/\n/g, ' ').replace(/^[-•*]\s*/, '').trim();
    const details = [fmt(p.email), fmt(p.phone), fmt(p.location)].filter(Boolean).join(' | ');
    const links = [fmt(p.linkedin), fmt(p.github), fmt(p.portfolio)].filter(Boolean).join('<br>');

    const sections: string[] = [];
    sections.push(`<table style="width:100%;border-collapse:collapse"><tr><td style="width:70%"><h1 style="font-size:20px;font-weight:700;margin:0">${fmt(p.fullName)}</h1><div style="color:#555;font-size:12px;margin:2px 0">${details}</div></td><td style="width:30%;text-align:right;vertical-align:top;font-size:11px;color:#888">${links}</td></tr></table>`);
    sections.push(`<hr style="border:none;border-top:2px solid #7c3aed;margin:8px 0">`);

    if (summary) sections.push(`<h2 style="font-size:13px;font-weight:600;margin:6px 0 2px;color:#333">Professional Summary</h2><hr style="border:none;border-top:2px solid #333;margin:0 0 6px"><p style="font-size:11px;color:#555;line-height:1.5;margin:0">${esc(cleanLine(summary))}</p>`);

    if (exp.length) {
      sections.push(`<h2 style="font-size:13px;font-weight:600;margin:8px 0 2px;color:#333">Experience</h2><hr style="border:none;border-top:2px solid #333;margin:0 0 6px">`);
      exp.forEach((e: any) => {
        const title = e.job_title || '';
        const company = e.company || '';
        const duration = [fmt(e.start_date), e.end_date === 'Present' ? 'Present' : fmt(e.end_date)].filter(Boolean).join(' – ');
        const loc = e.location ? ' · ' + fmt(e.location) : '';
        const desc = Array.isArray(e.responsibilities) ? e.responsibilities.map((r: string) => `<div style="font-size:11px;color:#555;margin:1px 0 1px 12px">– ${esc(cleanLine(r))}</div>`).join('') : '';
        sections.push(`<div style="margin:4px 0"><div style="font-weight:600;font-size:12px">${fmt(title)}${company ? ' <span style="font-weight:400;color:#666">at '+fmt(company)+'</span>' : ''}</div><div style="color:#888;font-size:10px">${duration}${loc}</div>${desc}</div>`);
      });
    }

    if (edu.length) {
      sections.push(`<h2 style="font-size:13px;font-weight:600;margin:8px 0 2px;color:#333">Education</h2><hr style="border:none;border-top:2px solid #333;margin:0 0 6px">`);
      edu.forEach((e: any) => {
        const degree = cleanLine(e.degree || '');
        const institution = cleanLine(e.institution || '');
        const year = e.end_year || '';
        const gpa = e.grade ? 'GPA: ' + fmt(cleanLine(e.grade)) : '';
        const meta = [fmt(year), gpa].filter(Boolean).join(' · ');
        const label = fmt(degree) || fmt(institution);
        sections.push(`<div style="margin:4px 0"><div style="font-weight:600;font-size:12px">${label}</div><div style="color:#888;font-size:10px">${degree ? fmt(institution) : ''}${meta ? ' · ' + meta : ''}</div></div>`);
      });
    }

    if (skl.length) {
      sections.push(`<h2 style="font-size:13px;font-weight:600;margin:8px 0 2px;color:#333">Skills</h2><hr style="border:none;border-top:2px solid #333;margin:0 0 6px"><div style="font-size:11px;color:#444">${Array.isArray(skl) ? skl.map((s: any) => fmt(cleanLine(s.name || s))).join(' · ') : ''}</div>`);
    }

    if (proj.length) {
      sections.push(`<h2 style="font-size:13px;font-weight:600;margin:8px 0 2px;color:#333">Projects</h2><hr style="border:none;border-top:2px solid #333;margin:0 0 6px">`);
      proj.forEach((pr: any) => {
        const name = pr.name || pr.title || '';
        const dates = [fmt(pr.start_date || pr.startDate), pr.end_date || pr.endDate || 'Present'].filter(Boolean).join(' – ');
        const descLines = (pr.description || '').split('\n').map(cleanLine).filter(Boolean);
        const desc = descLines.length ? descLines.map((l: string) => `<div style="font-size:11px;color:#444;margin:1px 0 1px 0">${esc(cleanLine(l))}</div>`).join('') : '';
        const highlights = !descLines.length ? (pr.highlights||[]).map((h: string) => `<div style="font-size:11px;color:#555;margin:1px 0 1px 12px">– ${esc(cleanLine(h))}</div>`).join('') : '';
        sections.push(`<div style="margin:4px 0"><div style="font-weight:600;font-size:12px">${fmt(name)}</div><div style="color:#888;font-size:10px">${dates}</div>${desc}${highlights}</div>`);
      });
    }

    if (cert.length) {
      sections.push(`<h2 style="font-size:13px;font-weight:600;margin:8px 0 2px;color:#333">Certifications</h2><hr style="border:none;border-top:2px solid #333;margin:0 0 6px">`);
      cert.forEach((c: any) => sections.push(`<div style="font-size:11px;margin:2px 0"><strong>${fmt(c.name)}</strong>${c.issuing_organization ? ' — '+fmt(c.issuing_organization) : ''}${c.date_obtained ? ' · '+fmt(c.date_obtained) : ''}</div>`));
    }

    const innerHtml = sections.join('');
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>@page{size:A4;margin:0}*{margin:0;padding:0;box-sizing:border-box}body{font-family:Inter,sans-serif;color:#222;line-height:1.5;font-size:12px;background:#f3f4f6;display:flex;flex-direction:column;align-items:center;padding:20px 0}@media print{body{background:#fff;padding:0}}@media screen{body>div{width:210mm;min-height:297mm;background:#fff;padding:48px 56px;box-shadow:0 2px 20px rgba(0,0,0,.12)}}</style></head><body><div>${innerHtml}</div></body></html>`;
  };

  const handlePreview = async () => {
    if (!selectedTemplate || !uploadId) return;
    const groupedData = buildGroupedDataFromStorage(uploadId);
    if (!groupedData) { window.open(templatePreviewUrl(selectedTemplate.id, uploadId), '_blank'); return; }
    try {
      const jsonResume = toJsonResumeFormat(groupedData);
      const html = await renderTemplateHtml(selectedTemplate.id, { data: jsonResume });
      openHtmlWindow(html);
    } catch {
      const localHtml = generateLocalResumeHtml(groupedData);
      openHtmlWindow(withResumeApiBase(localHtml));
    }
  };

  const handleDownload = async () => {
    if (!selectedTemplate || !uploadId) return;
    const filename = `${selectedTemplate.name.replace(/\s+/g, '_')}_Resume.pdf`;
    const groupedData = buildGroupedDataFromStorage(uploadId);
    const jsonResume = groupedData ? toJsonResumeFormat(groupedData) : null;
    const body = jsonResume ? { data: jsonResume } : { upload_id: uploadId };
    try {
      await downloadTemplatePdf(selectedTemplate.id, body, filename);
    } catch {
      const localHtml = generateLocalResumeHtml(groupedData);
      openHtmlPrintWindow(withResumeApiBase(localHtml));
    }
  };

  const handleChangeTemplate = () => {
    setSelectedTemplate(null);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('template_id');
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const fetchTemplates = useCallback(async (retries = 2) => {
    try {
      setLoading(true);
      setError(null);
      const payload = await getTemplates(currentPage, TEMPLATES_PER_PAGE);
      if (payload && Array.isArray(payload.templates)) {
        setTemplates(payload.templates);
        setTotalCount(payload.total ?? payload.templates.length);
        setTotalPages(payload.pages ?? 1);
      } else {
        throw new Error('Invalid response format');
      }
    } catch (_err: any) {
      if (retries > 0 && _err?.response?.status === 429) {
        const delay = (3 - retries) * 2000;
        await new Promise(r => setTimeout(r, delay));
        return fetchTemplates(retries - 1);
      }
      setTemplates(FALLBACK_TEMPLATES as any);
      setTotalCount(FALLBACK_TEMPLATES.length);
      setTotalPages(Math.max(1, Math.ceil(FALLBACK_TEMPLATES.length / TEMPLATES_PER_PAGE)));
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchTemplates();
    getTemplateCategories().then(cats => setCategories(cats)).catch(() => {});
  }, [fetchTemplates]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <FiLoader className="text-purple-600 animate-spin" size={40} />
        <p className="text-gray-500 font-medium">Loading templates...</p>
      </div>
    );
  }

  if (selectedTemplate) {
    return (
      <div className={`space-y-6 ${THEME.layout.spacing.xl}`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className={THEME.components.typography.sectionTitle}>
              Selected Template
            </h2>
            <p className={THEME.components.typography.body}>
              {selectedTemplate.name}
            </p>
          </div>
          <button
            onClick={handleChangeTemplate}
            className="px-4 py-2 text-sm font-medium text-purple-600 border border-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
          >
            Change Template
          </button>
        </div>

        <div className="flex flex-col items-center max-w-4xl mx-auto">
          <Card className="w-full flex flex-col h-full" noPadding>
            <div className="relative h-[500px] md:h-[600px] w-full overflow-hidden bg-gray-50 flex justify-center">
              <div
                className="origin-top"
                style={{
                  width: '1000px',
                  height: '1414px',
                  transform: 'scale(0.42)',
                  flexShrink: 0
                }}
              >
                {error ? (
                  <div className="flex flex-col items-center justify-center h-full p-8 text-center" style={{backgroundColor:selectedTemplate.color_scheme?.secondary||'#f3f4f6'}}>
                    <div className="text-5xl font-bold mb-2" style={{color:selectedTemplate.color_scheme?.primary||'#6366f1'}}>{selectedTemplate.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()}</div>
                    <div className="text-base font-semibold" style={{color:selectedTemplate.color_scheme?.text||'#374151'}}>{selectedTemplate.name}</div>
                    <div className="mt-2 text-sm text-gray-400">Template preview unavailable</div>
                  </div>
                ) : (
                  <iframe
                    src={templatePreviewUrl(selectedTemplate.id)}
                    style={{ width: "100%", height: "100%", border: 0 }}
                    title={`${selectedTemplate.name} Preview`}
                    className="pointer-events-none"
                    scrolling="no"
                  />
                )}
              </div>

              <PremiumUpgradeModal
                isOpen={showPremiumModal}
                onClose={() => setShowPremiumModal(false)}
                title="Unlock Premium Templates"
                description="Premium templates are available exclusively for Premium members. Upgrade to access professional designs that make your resume stand out."
              />
            </div>

            {uploadId && (
              <div className="p-6 border-t border-gray-100 flex flex-col sm:flex-row justify-center gap-4 bg-white">
                <button
                  onClick={handlePreview}
                  className="px-3 py-2 bg-white border-2 border-purple-600 text-purple-600 font-bold rounded-xl hover:bg-purple-50 transition-colors"
                >
                  Preview with Data
                </button>
                <button
                  onClick={handleDownload}
                  className="px-3 py-2 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 transition-colors shadow-sm"
                >
                  Download PDF
                </button>
                <button
                  onClick={async () => {
                    if (!selectedTemplate || !uploadId) return;
                    const groupedData = buildGroupedDataFromStorage(uploadId);
                    const jsonResume = groupedData ? toJsonResumeFormat(groupedData) : null;
                    const body = jsonResume ? { data: jsonResume } : { upload_id: uploadId };
                    try {
                      await printTemplate(selectedTemplate.id, body);
                    } catch { toast.error('Print failed'); }
                  }}
                  className="px-3 py-2 bg-white border-2 border-purple-600 text-purple-600 font-bold rounded-xl hover:bg-purple-50 transition-colors"
                >
                  Print
                </button>
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${THEME.layout.spacing.xl}`}>
      <div className="flex items-center justify-between">
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setSelectedCategory('')} className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${!selectedCategory ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>All</button>
            {categories.map(cat => (
              <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${selectedCategory === cat ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{cat}</button>
            ))}
          </div>
        )}
        <div className="text-sm text-gray-500 ml-auto">
          Total: {totalCount}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {templates.map((template) => (
          <Card
            key={template.id}
            hoverEffect
            className="group cursor-pointer overflow-hidden flex flex-col h-full"
            noPadding
            onClick={() => handleTemplateSelect(template)}
          >
            {/* Preview Section - Compact (lazy loaded) */}
            <div className="relative h-[260px] w-full overflow-hidden bg-gray-50 border-b border-gray-100 flex justify-center">
              <div
                className="origin-top"
                style={{
                  width: '1000px',
                  height: '1414px',
                  transform: 'scale(0.22)',
                  flexShrink: 0
                }}
              >
                <LazyIframe
                  src={templatePreviewUrl(template.id)}
                  title={`${template.name} Preview`}
                  colorScheme={template.color_scheme}
                />
              </div>

              {template.is_premium && (
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-[10px] font-bold text-yellow-600 shadow-lg flex items-center gap-1 z-10">
                  <FiStar size={10} fill="currentColor" /> Premium
                </div>
              )}
              {usedTemplateIds.includes(String(template.id)) && (
                <div className="absolute top-3 left-3 bg-purple-600/90 backdrop-blur-sm px-2 py-1 rounded-full text-[10px] font-bold text-white shadow-lg flex items-center gap-1 z-10">
                  <FiCheck size={10} /> Current Design
                </div>
              )}

              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 pointer-events-none" />
            </div>

            <div className="p-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900 group-hover:text-purple-600 transition-colors truncate">
                {template.name}
              </h3>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleTemplateSelect(template);
                }}
                className={`flex-shrink-0 text-[10px] font-bold transition-colors ${usedTemplateIds.includes(String(template.id)) ? 'text-green-600' : 'text-purple-600 hover:text-purple-700'}`}
              >
                {usedTemplateIds.includes(String(template.id)) ? 'Applied' : 'Use'}
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-6">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`w-9 h-9 text-sm font-medium rounded-lg transition-colors ${currentPage === page
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-gray-600 bg-white border border-gray-200 hover:bg-gray-50'
                }`}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

function LazyIframe({ src, title, colorScheme, previewFailed: _pf }: { src: string; title: string; colorScheme?: { primary: string; secondary: string; accent: string; text: string; }; previewFailed?: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoaded(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const showPlaceholder = (loaded && iframeError) || _pf;

  return (
    <div ref={ref} style={{ width: '100%', height: '100%' }}>
      {showPlaceholder ? (
        <div
          className="flex flex-col items-center justify-center h-full p-4 text-center"
          style={{ backgroundColor: colorScheme?.secondary || '#f3f4f6' }}
        >
          <div className="text-3xl font-bold mb-1" style={{ color: colorScheme?.primary || '#6366f1' }}>
            {title.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div className="text-xs font-semibold" style={{ color: colorScheme?.text || '#374151' }}>
            {title}
          </div>
          <div className="mt-2 text-[10px] text-gray-400">Preview unavailable</div>
        </div>
      ) : loaded ? (
        <iframe
          src={src}
          onError={() => setIframeError(true)}
          style={{ width: '100%', height: '100%', border: 0 }}
          title={title}
          className="pointer-events-none"
          scrolling="no"
        />
      ) : (
        <div className="flex items-center justify-center h-full">
          <FiLoader className="animate-spin text-purple-400" size={20} />
        </div>
      )}
    </div>
  );
}

export default ResumeTemplates;
