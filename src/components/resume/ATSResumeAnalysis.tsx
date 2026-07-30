import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiX, FiCheck, FiChevronDown, FiChevronUp, FiAlertCircle, FiBriefcase, FiCpu, FiArrowRight, FiPlus, FiZap, FiLoader, FiFile } from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { toJsonResumeFormat, aiApplyVerbs, analyzeAts, fetchAtsScore, getResume, getJsonResume } from '@/services/resumeApi';
import toast from 'react-hot-toast';

interface ResumeAnalysisData {
  personalInfo: {
    fullName: string; email: string; phone: string; location: string;
    linkedin: string; github: string; portfolio: string;
  };
  summary: string;
  experience: Array<{
    id: string; title: string; company: string; location: string;
    startDate: string; endDate: string; current: boolean; description: string;
  }>;
  education: Array<{
    id: string; degree: string; institution: string; location: string;
    graduationDate: string; gpa: string;
  }>;
  skills: string[];
  projects: Array<{
    id: string; name: string; description: string; highlights: string[];
    startDate: string; endDate: string; technologies: string[]; url: string;
  }>;
  certifications: Array<{
    id: string; name: string; issuer: string; date: string;
  }>;
}

interface ATSResumeAnalysisProps {
  isOpen: boolean;
  onClose: () => void;
  resumeData: ResumeAnalysisData;
  uploadId: string;
}

const ATSResumeAnalysis: React.FC<ATSResumeAnalysisProps> = ({ isOpen, onClose, resumeData, uploadId }) => {
  const router = useRouter();
  const { apiClient } = useAuth();
  const [verbUpgrades, setVerbUpgrades] = useState<Array<{ from: string; to: string }>>([
    { from: 'Developed a full stack web application', to: 'Engineered a full stack web application' },
    { from: 'Implemented features like room booking', to: 'Orchestrated feature implementation for room booking' },
    { from: 'Designed and developed a responsive UI', to: 'Architected a responsive, mobile-first UI' },
  ]);
  const [appliedUpgrades, setAppliedUpgrades] = useState<Set<string>>(new Set());
  const [keywords, setKeywords] = useState<string[]>([]);
  const [appliedKeywords, setAppliedKeywords] = useState<Set<string>>(new Set());
  const [expandedWeak, setExpandedWeak] = useState<Set<string>>(new Set());
  const [implementingAll, setImplementingAll] = useState(false);
  const [applyingAll, setApplyingAll] = useState(false);

  // Build grouped data format (personal_information, work_experience, etc.)
  const buildGroupedData = useCallback(() => {
    const cleanText = (text: string) => (text ?? '').replace(/\/\/.*$/gm, '').replace(/\bundefined\b/gi, '').replace(/\s{2,}/g, ' ').trim();
    const safeArray = (arr: any[] | undefined | null): any[] => Array.isArray(arr) ? arr : [];
    return {
      personal_information: {
        full_name: resumeData.personalInfo?.fullName ?? '',
        email: resumeData.personalInfo?.email ?? '',
        phone: resumeData.personalInfo?.phone ?? '',
        location: resumeData.personalInfo?.location ?? '',
        linkedin_profile: resumeData.personalInfo?.linkedin || null,
        github_profile: resumeData.personalInfo?.github || null,
        portfolio_website: resumeData.personalInfo?.portfolio || null,
      },
      professional_summary: cleanText(resumeData.summary ?? ''),
      work_experience: safeArray(resumeData.experience).map((exp: any) => ({
        job_title: exp.title ?? '',
        company: exp.company ?? '',
        location: exp.location || 'Remote',
        duration: `${exp.startDate ?? ''} - ${exp.current ? 'Present' : (exp.endDate ?? '')}`,
        start_date: exp.startDate ?? '',
        end_date: exp.current ? 'Present' : (exp.endDate ?? ''),
        responsibilities: exp.description ? cleanText(exp.description).split('\n').filter(Boolean) : [],
      })),
      education: safeArray(resumeData.education).map((edu: any) => ({
        degree: edu.degree ?? '',
        major: null,
        institution: edu.institution ?? '',
        location: edu.location || '',
        start_year: null,
        end_year: edu.graduationDate ?? '',
        grade: edu.gpa || null,
      })),
      projects: safeArray(resumeData.projects).map((proj: any) => ({
        name: proj.name ?? '',
        title: proj.name ?? '',
        description: cleanText(proj.description ?? ''),
        highlights: safeArray(proj.highlights),
        start_date: proj.startDate ?? '',
        end_date: proj.endDate ?? '',
        technologies: safeArray(proj.technologies),
        url: proj.url ?? '',
      })),
      skills: safeArray(resumeData.skills),
      certifications: safeArray(resumeData.certifications).map((cert: any) => ({
        name: cert.name ?? '',
        issuing_organization: cert.issuer ?? '',
        date_obtained: cert.date ?? '',
      })),
      additional_info: {
        github_url: resumeData.personalInfo?.github || null,
        inferred_job_title: safeArray(resumeData.experience)[0]?.title || '',
        languages: [],
        technical_skills: safeArray(resumeData.skills),
      },
      parsing_info: { accuracy: 100, label: 'high' },
    };
  }, [resumeData]);

  const jsonResume = useMemo(() => toJsonResumeFormat(buildGroupedData()), [buildGroupedData]);

  // === ATS Score Calculation ===
  const atsResult = useMemo(() => {
    let score = 0;
    const feedback: string[] = [];
    const breakdown = { contact_info: 0, summary: 0, work_experience: 0, quantification: 0, skills: 0, education: 0, projects: 0, certifications: 0 };

    if (resumeData.personalInfo.fullName) { score += 8; breakdown.contact_info += 8; }
    else feedback.push('Add your full name');
    if (resumeData.personalInfo.email) { score += 8; breakdown.contact_info += 8; }
    if (resumeData.personalInfo.phone) { score += 7; breakdown.contact_info += 7; }
    if (resumeData.personalInfo.location) { score += 4; breakdown.contact_info += 4; }
    if (resumeData.personalInfo.linkedin || resumeData.personalInfo.github || resumeData.personalInfo.portfolio) { score += 3; breakdown.contact_info += 3; }

    const sl = (resumeData.summary || '').length;
    if (sl > 200) { score += 15; breakdown.summary = 15; }
    else if (sl > 100) { score += 12; breakdown.summary = 12; }
    else if (sl > 50) { score += 8; breakdown.summary = 8; }
    else if (sl > 0) { score += 4; breakdown.summary = 4; feedback.push('Expand your summary to 200+ characters'); }
    else feedback.push('Add a professional summary');

    const exps = resumeData.experience;
    if (exps.length > 0) {
      let hasNumbers = false;
      exps.forEach(e => { if (/\d/.test(e.description || '')) hasNumbers = true; });
      const totalHighlights = exps.reduce((a, e) => a + (e.description ? e.description.split('\n').filter(l => l.trim()).length : 0), 0);
      if (totalHighlights > 5) { score += 20; breakdown.work_experience = 20; }
      else if (totalHighlights > 2) { score += 16; breakdown.work_experience = 16; }
      else if (totalHighlights > 0) { score += 10; breakdown.work_experience = 10; }
      else { score += 5; breakdown.work_experience = 5; }
      if (hasNumbers) { score += 3; breakdown.quantification = 3; }
      else feedback.push('Add numbers/metrics to your experience descriptions');
    } else feedback.push('No work experience added');

    if (resumeData.education.length > 0) { score += 12; breakdown.education = 12; }
    else feedback.push('No education added');

    const sk = resumeData.skills.length;
    if (sk >= 10) { score += 15; breakdown.skills = 15; }
    else if (sk >= 7) { score += 12; breakdown.skills = 12; }
    else if (sk >= 5) { score += 9; breakdown.skills = 9; }
    else if (sk >= 2) { score += 5; breakdown.skills = 5; }

    const pj = (resumeData.projects || []).length;
    if (pj >= 2) { score += 8; breakdown.projects = 8; }
    else if (pj === 1) { score += 4; breakdown.projects = 4; }

    const cr = resumeData.certifications.length;
    if (cr >= 2) { score += 5; breakdown.certifications = 5; }
    else if (cr === 1) { score += 3; breakdown.certifications = 3; }

    // Try to load ATS scores from localStorage
    try {
      const stored = localStorage.getItem(`atsScores_${uploadId}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.overall_score) {
          return {
            overall_score: parsed.overall_score,
            breakdown: {
              contact_info: parsed.breakdown?.contact_info ?? breakdown.contact_info,
              summary: parsed.breakdown?.summary ?? breakdown.summary,
              work_experience: parsed.breakdown?.work_experience ?? breakdown.work_experience,
              quantification: parsed.breakdown?.quantification ?? breakdown.quantification,
              skills: parsed.breakdown?.skills ?? breakdown.skills,
              education: parsed.breakdown?.education ?? breakdown.education,
              projects: parsed.breakdown?.projects ?? breakdown.projects,
              certifications: parsed.breakdown?.certifications ?? breakdown.certifications,
            },
            feedback: parsed.feedback ?? feedback,
          };
        }
      }
    } catch {}

    return { overall_score: Math.min(score, 100), breakdown, feedback };
  }, [resumeData, uploadId]);

  // === Extract Keywords ===
  useEffect(() => {
    if (!isOpen) return;
    const kw = new Set<string>();
    resumeData.skills.forEach(s => { if (s.trim()) kw.add(s.trim()); });
    resumeData.experience.forEach(exp => {
      (exp.description || '').split(/[\s,]+/).forEach(w => {
        const clean = w.replace(/[^a-zA-Z-]/g, '');
        if (clean.length > 3 && !['the', 'and', 'for', 'with', 'that', 'this', 'from', 'were', 'have', 'been', 'was', 'are', 'our', 'all', 'not'].includes(clean.toLowerCase())) {
          kw.add(clean);
        }
      });
    });
    setKeywords(Array.from(kw).slice(0, 30));
  }, [isOpen, resumeData]);

  // === Career Progression Analysis ===
  const careerPaths = useMemo(() => {
    const allSkills = new Set(resumeData.skills.map(s => s.toLowerCase()));
    const allTitles = resumeData.experience.map(e => (e.title || '').toLowerCase());
    const allText = [...resumeData.skills, ...resumeData.experience.map(e => e.title), resumeData.summary].filter(Boolean).join(' ').toLowerCase();

    const has = (kw: string) => allText.includes(kw.toLowerCase());
    const hasSkill = (kw: string) => [...allSkills].some(s => s.includes(kw) || kw.includes(s));

    interface Path { title: string; demand: string; boost: string; skills: string[]; match: number; }

    // Detect domain from skills/experience
    const isFrontend = hasSkill('react') || hasSkill('angular') || hasSkill('vue') || hasSkill('html') || hasSkill('css') || hasSkill('javascript');
    const isBackend = hasSkill('python') || hasSkill('django') || hasSkill('node') || hasSkill('java') || hasSkill('spring') || hasSkill('php') || hasSkill('sql');
    const isFullStack = isFrontend && isBackend;
    const isMobile = hasSkill('flutter') || hasSkill('react native') || hasSkill('swift') || hasSkill('kotlin');
    const isDevOps = hasSkill('docker') || hasSkill('kubernetes') || hasSkill('aws') || hasSkill('ci/cd') || hasSkill('jenkins') || hasSkill('terraform');
    const isData = hasSkill('machine learning') || hasSkill('data science') || hasSkill('tensorflow') || hasSkill('pytorch') || hasSkill('pandas') || hasSkill('numpy');
    const isManagement = has('lead') || has('manager') || has('head') || has('director');

    const paths: Path[] = [];

    if (isFullStack || isBackend) {
      paths.push({
        title: 'Senior Full Stack Engineer',
        demand: 'Very High Demand',
        boost: '+$8,000–$15,000 annually',
        skills: ['System Design', 'Microservices', 'AWS', 'CI/CD', 'PostgreSQL', 'TypeScript'],
        match: isFullStack ? 95 : 80,
      });
      paths.push({
        title: 'Cloud-Enabled Full Stack Developer',
        demand: 'High Demand',
        boost: '+$6,000–$10,000 annually',
        skills: ['AWS Lambda', 'Serverless', 'Terraform', 'Redis', 'GraphQL', 'Docker'],
        match: isFullStack ? 85 : 70,
      });
    }

    if (isFrontend) {
      paths.push({
        title: 'Senior Frontend Engineer',
        demand: 'High Demand',
        boost: '+$5,000–$9,000 annually',
        skills: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Storybook', 'Webpack', 'Testing'],
        match: isFrontend ? 90 : 70,
      });
    }

    if (isDevOps || isBackend) {
      paths.push({
        title: 'DevOps Engineer',
        demand: 'Very High Demand',
        boost: '+$10,000–$18,000 annually',
        skills: ['Docker', 'Kubernetes', 'Terraform', 'AWS/Azure', 'CI/CD Pipelines', 'Monitoring'],
        match: isDevOps ? 92 : (isBackend ? 65 : 0),
      });
    }

    if (isMobile) {
      paths.push({
        title: 'Senior Mobile Developer',
        demand: 'High Demand',
        boost: '+$7,000–$12,000 annually',
        skills: ['Flutter', 'React Native', 'App Architecture', 'State Management', 'App Store Deploy'],
        match: isMobile ? 90 : 70,
      });
    }

    if (isData) {
      paths.push({
        title: 'Data Scientist / ML Engineer',
        demand: 'Very High Demand',
        boost: '+$12,000–$20,000 annually',
        skills: ['Machine Learning', 'Python', 'SQL', 'Statistics', 'TensorFlow/PyTorch', 'Data Pipelines'],
        match: isData ? 90 : 65,
      });
    }

    if (isManagement) {
      paths.push({
        title: 'Engineering Manager',
        demand: 'Established',
        boost: '+$15,000–$25,000 annually',
        skills: ['Team Leadership', 'Strategy', 'Budgeting', 'Agile', 'Technical Roadmap'],
        match: isManagement ? 90 : 60,
      });
    }

    if (isFrontend || isFullStack) {
      paths.push({
        title: 'Tech Lead',
        demand: 'Growing',
        boost: '+$10,000–$18,000 annually',
        skills: ['System Design', 'Team Leadership', 'Code Review', 'Architecture', 'Mentoring'],
        match: (isFullStack || isFrontend) ? 75 : 55,
      });
    }

    // Fallback if nothing matched
    if (paths.length === 0) {
      const entryRole = resumeData.experience[0]?.title || 'Junior Developer';
      paths.push({
        title: `Mid-Level ${entryRole.replace(/junior/i, '').trim() || 'Engineer'}`,
        demand: 'High Demand',
        boost: '+$4,000–$8,000 annually',
        skills: resumeData.skills.length > 0
          ? resumeData.skills.slice(0, 5).map(s => `${s} (Advanced)`)
          : ['System Design', 'Communication', 'Problem Solving', 'Version Control'],
        match: 70,
      });
      paths.push({
        title: 'Senior Software Engineer',
        demand: 'Very High Demand',
        boost: '+$8,000–$15,000 annually',
        skills: ['System Design', 'Cloud Architecture', 'Microservices'],
        match: 50,
      });
    }

    // Sort by match score, take top 3
    return paths.sort((a, b) => b.match - a.match).slice(0, 3);
  }, [resumeData]);

  // === Navigate to Builder ===
  const navigateToBuilder = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    params.set('resumeTab', 'builder');
    params.set('upload_id', uploadId);
    router.push(`${window.location.pathname}?${params.toString()}`);
  }, [router, uploadId]);

  // === Implement All Verb Upgrades (REAL API CALL) ===
  const handleImplementAll = useCallback(async () => {
    setImplementingAll(true);
    try {
      const res = await aiApplyVerbs({
        resume: jsonResume as any,
        action_verb_upgrades: verbUpgrades.map(v => ({ from: v.from, to: v.to })),
      });
      if (res?.resume) {
        sessionStorage.setItem('ai_verb_upgrades_result', JSON.stringify(res.resume));
        toast.success('Verb upgrades applied! Open builder to save.');
      }
    } catch { toast.error('Failed to implement verb upgrades'); }
    finally { setImplementingAll(false); }
  }, [jsonResume, verbUpgrades]);

  // === Apply All AI Suggestions ===
  const handleApplyAll = useCallback(async () => {
    setApplyingAll(true);
    setAppliedKeywords(new Set(keywords));
    verbUpgrades.forEach(v => setAppliedUpgrades(prev => new Set(prev).add(v.from)));
    await new Promise(r => setTimeout(r, 600));
    setApplyingAll(false);
    navigateToBuilder();
  }, [keywords, verbUpgrades, navigateToBuilder]);

  // === Stats ===
  const statCards = useMemo(() => {
    const totalHL = resumeData.experience.reduce((a, e) => a + (e.description ? e.description.split('\n').filter(l => l.trim()).length : 0), 0);
    const quantifiedHL = resumeData.experience.reduce((a, e) => a + (e.description ? e.description.split('\n').filter(l => /\d/.test(l)).length : 0), 0);
    const strongVerbHL = resumeData.experience.reduce((a, e) => {
      return a + (e.description ? e.description.split('\n').filter(l => {
        const first = l.trim().split(/\s+/)[0];
        return first && ['achieved', 'accelerated', 'boosted', 'built', 'delivered', 'designed', 'developed', 'drove', 'engineered', 'executed', 'generated', 'implemented', 'improved', 'increased', 'launched', 'led', 'managed', 'optimized', 'orchestrated', 'pioneered', 'reduced', 'revamped', 'scaled', 'spearheaded', 'streamlined', 'transformed'].includes(first.toLowerCase());
      }).length : 0);
    }, 0);
    const weakVerbHL = totalHL - strongVerbHL;
    return [
      { label: 'Total Highlights', value: totalHL, color: 'text-gray-900' },
      { label: 'Quantified Highlights', value: quantifiedHL, color: 'text-gray-900' },
      { label: 'Strong Verb Highlights', value: strongVerbHL, color: 'text-gray-900' },
      { label: 'Weak Verb Highlights', value: weakVerbHL, color: 'text-gray-900' },
      { label: 'Work Entries', value: resumeData.experience.length, color: 'text-gray-900' },
      { label: 'Skill Keywords', value: resumeData.skills.length, color: 'text-gray-900' },
    ];
  }, [resumeData]);

  // === Category Breakdown ===
  const categoryBreakdown = useMemo(() => [
    { label: 'Contact Info', score: atsResult.breakdown.contact_info, max: 30 },
    { label: 'Summary', score: atsResult.breakdown.summary, max: 15 },
    { label: 'Work Experience', score: atsResult.breakdown.work_experience, max: 20 },
    { label: 'Quantification', score: atsResult.breakdown.quantification, max: 3 },
    { label: 'Skills', score: atsResult.breakdown.skills, max: 15 },
    { label: 'Education', score: atsResult.breakdown.education, max: 12 },
    { label: 'Projects', score: atsResult.breakdown.projects, max: 8 },
    { label: 'Certifications', score: atsResult.breakdown.certifications, max: 5 },
  ], [atsResult]);

  // === Missing Sections ===
  const missingSections = useMemo(() => {
    const missing: string[] = [];
    if (!resumeData.summary) missing.push('Professional Summary');
    if (resumeData.experience.length === 0) missing.push('Work Experience');
    if (resumeData.education.length === 0) missing.push('Education');
    if (resumeData.skills.length === 0) missing.push('Skills');
    if (!resumeData.personalInfo.linkedin) missing.push('LinkedIn Profile URL');
    if (!resumeData.personalInfo.github) missing.push('GitHub Profile URL');
    if (!resumeData.personalInfo.portfolio) missing.push('Portfolio/Website URL');
    if ((resumeData.projects || []).length === 0) missing.push('Projects');
    if (resumeData.certifications.length === 0) missing.push('Certifications');
    if (!resumeData.personalInfo.location) missing.push('Location');
    return missing;
  }, [resumeData]);

  // === Weak Areas ===
  const weakAreas = useMemo(() => {
    const areas: Array<{ title: string; description: string; fix: string }> = [];
    if (atsResult.breakdown.contact_info < 20) areas.push({
      title: 'Incomplete Contact Information',
      description: `Your contact info score is ${atsResult.breakdown.contact_info}/30. Recruiters need complete contact details to reach you.`,
      fix: 'Add your phone number and location. Include LinkedIn and portfolio URLs to increase discoverability.',
    });
    if (atsResult.breakdown.summary < 10) areas.push({
      title: 'Weak Professional Summary',
      description: 'Your summary is too short or missing. A strong summary highlights your key qualifications and career goals.',
      fix: 'Write a 2-3 sentence summary (200+ characters) that includes your title, years of experience, key skills, and what you bring to a role.',
    });
    if (atsResult.breakdown.work_experience < 12) areas.push({
      title: 'Thin Work Experience',
      description: `Your experience section scores ${atsResult.breakdown.work_experience}/20. Each role should have detailed bullet points.`,
      fix: 'Add 3-5 bullet points per role. Start each with a strong action verb and include quantified achievements where possible.',
    });
    if (atsResult.breakdown.quantification === 0) areas.push({
      title: 'Missing Quantified Metrics',
      description: 'No numerical achievements found. Resumes with metrics get 40% more interview callbacks.',
      fix: 'Add numbers to your achievements: percentages, dollar amounts, time saved, team sizes, or revenue generated.',
    });
    if (atsResult.breakdown.skills < 10) areas.push({
      title: 'Too Few Skills Listed',
      description: `You have ${resumeData.skills.length} skills. Resumes with 10+ relevant skills perform better in ATS filters.`,
      fix: 'Add both hard skills (technical tools, languages) and soft skills (leadership, communication). Aim for 10-15 total.',
    });
    return areas;
  }, [atsResult, resumeData]);

  const getScoreColor = (s: number) => {
    if (s >= 80) return 'text-emerald-400';
    if (s >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  const getScoreHex = (s: number) => {
    if (s >= 80) return '#10B981'; if (s >= 60) return '#F59E0B'; return '#EF4444';
  };

  const ScoreGauge: React.FC<{ score: number; size?: number }> = ({ score, size = 100 }) => {
    const r = 38; const circ = 2 * Math.PI * r; const offset = circ - (score / 100) * circ;
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" className="transform -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#e5e7eb" strokeWidth="6" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="#EF4444" strokeWidth="6"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          className="transition-all duration-1000 ease-out" />
      </svg>
    );
  };

  const scoreRingSize = 160;

  if (!isOpen) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[9999] overflow-y-auto bg-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center">
              <FiCpu className="text-white" size={16} />
            </div>
            <div>
              <h1 className="text-gray-900 font-bold text-sm">AI Resume Analysis</h1>
              <p className="text-gray-400 text-[10px]">{resumeData.personalInfo.fullName || 'Untitled Resume'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleApplyAll}
              disabled={applyingAll}
              className="px-3 py-2 bg-gradient-to-r from-indigo-400 to-purple-500 text-white text-[10px] font-semibold rounded-lg hover:from-indigo-500 hover:to-purple-600 transition-all disabled:opacity-50 flex items-center gap-1.5 shadow-lg shadow-purple-500/30"
            >
              {applyingAll ? <FiLoader className="animate-spin" size={12} /> : <FiZap size={12} />}
              {applyingAll ? 'Applying...' : 'Apply All AI'}
            </button>
            <button
              onClick={navigateToBuilder}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-semibold rounded-lg hover:from-purple-500 hover:to-blue-500 transition-all shadow-lg shadow-purple-600/20 flex items-center gap-1.5"
            >
              <FiZap size={14} />
              Move to Builder
            </button>
            <button onClick={onClose} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-700 transition-colors">
              <FiX size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* === LEFT COLUMN (7/12) === */}
          <div className="lg:col-span-7 space-y-6">


            {/* 5. Statistics Cards */}
            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-4 sm:p-5">
              <h3 className="text-gray-900 font-semibold text-sm mb-4">Statistics</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {statCards.map(st => (
                  <div key={st.label} className="bg-white rounded-xl p-3 border border-gray-100 h-full flex flex-col justify-between">
                    <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">{st.label}</p>
                    <p className={`text-lg sm:text-xl font-bold mt-1 ${st.color}`}>{st.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. Section Scores */}
            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-4 sm:p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 rounded-md bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <FiCpu size={10} className="text-white" />
                </div>
                <h3 className="text-gray-900 font-semibold text-sm">Section Scores</h3>
              </div>
              <div className="space-y-3">
                {([
                  { label: 'Contact Info', score: atsResult.breakdown.contact_info, max: 30 },
                  { label: 'Summary', score: atsResult.breakdown.summary, max: 15 },
                  { label: 'Work Experience', score: atsResult.breakdown.work_experience, max: 20 },
                  { label: 'Quantification', score: atsResult.breakdown.quantification, max: 3 },
                  { label: 'Skills', score: atsResult.breakdown.skills, max: 15 },
                  { label: 'Education', score: atsResult.breakdown.education, max: 12 },
                ] as const).map(s => {
                  const pct = s.max > 0 ? Math.round((s.score / s.max) * 100) : 0;
                  return (
                    <div key={s.label}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[11px] text-gray-600">{s.label}</span>
                        <span className={`text-[10px] font-bold ${getScoreColor(pct)}`}>{s.score}/{s.max}</span>
                      </div>
                      <div className="h-1.5 bg-white rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${getScoreHex(pct)}, ${getScoreHex(pct)}dd)` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 7. Resume Info */}
            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-4 sm:p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-md bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                  <FiFile size={10} className="text-white" />
                </div>
                <h3 className="text-gray-900 font-semibold text-sm">Resume Info</h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Total Words', value: (() => { const t = [resumeData.summary, ...resumeData.experience.map(e => e.description), ...resumeData.projects.map(p => p.description)].filter(Boolean).join(' '); return t ? t.split(/\s+/).length : 0; })() },
                  { label: 'Skills Count', value: resumeData.skills.length },
                  { label: 'Experience', value: `${resumeData.experience.length} entries` },
                  { label: 'Projects', value: `${resumeData.projects.length} entries` },
                ].map(i => (
                  <div key={i.label} className="bg-white rounded-lg px-3 py-2 border border-gray-100">
                    <p className="text-[9px] text-gray-400 uppercase tracking-wider">{i.label}</p>
                    <p className="text-xs font-bold text-gray-900 mt-0.5">{i.value}</p>
                  </div>
                ))}
              </div>
            </div>



            {/* 9. AI Career Progression Hub */}
            <div className="bg-gradient-to-br from-purple-50 via-white to-indigo-50 rounded-2xl border border-purple-200/60 p-4 sm:p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-md shadow-purple-500/20">
                  <FiBriefcase className="text-white" size={15} />
                </div>
                <div>
                  <h3 className="text-gray-900 font-semibold text-sm">AI Career Progression Hub</h3>
                  <p className="text-[10px] text-gray-400">
                    Higher-paying target roles mapped from your profile
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {careerPaths.length === 0 ? (
                  <div className="col-span-2 text-center py-6 text-gray-400 text-xs">Analyzing your resume for career paths...</div>
                ) : careerPaths.map((role, i) => {
                  const demandColor =
                    i === 0 ? 'from-emerald-500 to-teal-500' :
                    i === 1 ? 'from-blue-500 to-indigo-500' :
                    'from-purple-500 to-pink-500';
                  const demandBg =
                    i === 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    i === 1 ? 'bg-blue-50 text-blue-700 border-blue-200' :
                    'bg-purple-50 text-purple-700 border-purple-200';
                  const matchBarColor =
                    i === 0 ? 'bg-gradient-to-r from-emerald-400 to-teal-500' :
                    i === 1 ? 'bg-gradient-to-r from-blue-400 to-indigo-500' :
                    'bg-gradient-to-r from-purple-400 to-pink-500';
                  return (
                    <div key={role.title} className="bg-white rounded-xl p-4 border border-gray-100 hover:border-purple-300/40 hover:shadow-md transition-all duration-200 group">
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-gray-900 text-sm font-semibold">{role.title}</p>
                        <span className={`text-[9px] font-bold tabular-nums ${i === 0 ? 'text-emerald-600' : i === 1 ? 'text-blue-600' : 'text-purple-600'}`}>{role.match}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 rounded-full mb-3 overflow-hidden">
                        <div className={`h-full rounded-full ${matchBarColor} transition-all duration-500`} style={{ width: `${role.match}%` }} />
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mb-3">
                        <span className={`px-1.5 py-0.5 text-[8px] font-semibold rounded-md border ${demandBg}`}>{role.demand}</span>
                        <span className="text-[9px] text-gray-500 font-medium">{role.boost}</span>
                      </div>
                      <div>
                        <p className="text-[8px] text-gray-400 uppercase tracking-widest mb-1.5 font-semibold">Skills to Add</p>
                        <div className="flex flex-wrap gap-1">
                          {role.skills.map(sk => (
                            <span key={sk} className="px-1.5 py-0.5 bg-purple-500/8 text-purple-600 text-[8px] font-medium rounded-md border border-purple-200/50">{sk}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* === RIGHT COLUMN (5/12) === */}
          <div className="lg:col-span-5 space-y-6">

            {/* 2. Your ATS Score */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-2xl border border-gray-200 p-6 sm:p-7">
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center">
                    <FiCpu size={12} className="text-white" />
                  </div>
                  <h3 className="text-gray-900 font-semibold text-sm">ATS Score</h3>
                </div>
                <div className="relative" style={{ width: scoreRingSize, height: scoreRingSize }}>
                  <ScoreGauge score={atsResult.overall_score} size={scoreRingSize} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <p className={`text-3xl sm:text-4xl font-black ${getScoreColor(atsResult.overall_score)}`}>{atsResult.overall_score}</p>
                      <p className="text-gray-400 text-[10px] font-medium tracking-wider">/ 100</p>
                    </div>
                  </div>
                </div>
                <div className="mt-5 w-full bg-white/80 rounded-xl p-3 border border-gray-100">
                  <p className="text-[11px] text-gray-500 text-center leading-relaxed">
                    Based on contact info, work history, quantification, keywords and structure.
                  </p>
                </div>

                {atsResult.feedback.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-2 mt-4">
                    {atsResult.feedback.slice(0, 3).map((f, i) => (
                      <span key={i} className="px-2.5 py-1 bg-amber-500/10 text-amber-500 text-[9px] font-medium rounded-full border border-amber-500/15">{f}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 3. Keyword Suggestions */}
            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-gray-900 font-semibold text-sm">Keyword Suggestions</h3>
                <button
                  onClick={() => setAppliedKeywords(new Set(keywords))}
                  className={`px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all flex items-center gap-1 ${
                    appliedKeywords.size === keywords.length && keywords.length > 0
                      ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                      : 'bg-purple-600/20 hover:bg-purple-600/30 text-purple-400'
                  }`}
                >
                  {appliedKeywords.size === keywords.length && keywords.length > 0 ? <FiCheck size={11} /> : <FiPlus size={11} />}
                  {appliedKeywords.size === keywords.length && keywords.length > 0 ? 'All Added' : 'Add All Keywords'}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {keywords.map(k => (
                  <span
                    key={k}
                    onClick={() => setAppliedKeywords(prev => {
                      const next = new Set(prev);
                      if (next.has(k)) next.delete(k); else next.add(k);
                      return next;
                    })}
                    className={`px-2.5 py-1 text-[10px] rounded-lg border transition-all cursor-pointer ${
                      appliedKeywords.has(k)
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-purple-500/30'
                    }`}
                  >
                    {appliedKeywords.has(k) ? <FiCheck size={10} className="inline mr-0.5 -mt-0.5" /> : null}
                    {k}
                  </span>
                ))}
                {keywords.length === 0 && <p className="text-[11px] text-gray-300">No keywords extracted yet.</p>}
              </div>
              {keywords.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-200/60">
                  <p className="text-[9px] text-gray-400 uppercase tracking-wider mb-2">Keyword Frequency</p>
                  <div className="flex flex-wrap gap-1.5">
                    {keywords.slice(0, 10).map(k => {
                      const count = [resumeData.summary, ...resumeData.experience.map(e => e.description), ...resumeData.projects.map(p => p.description)]
                        .filter(Boolean).join(' ').toLowerCase().split(k.toLowerCase()).length - 1;
                      return count > 0 ? (
                        <span key={k} className="px-1.5 py-0.5 bg-gray-100 text-gray-500 text-[8px] rounded-md">
                          {k} <span className="font-bold text-gray-700">{count}x</span>
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 4. Action Verb Upgrades */}
            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-gray-900 font-semibold text-sm">Action Verb Upgrades</h3>
                <button
                  onClick={handleImplementAll}
                  disabled={implementingAll || verbUpgrades.length === 0}
                  className="px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600/30 text-purple-400 text-[10px] font-semibold rounded-lg transition-colors flex items-center gap-1 disabled:opacity-40"
                >
                  {implementingAll ? <FiLoader className="animate-spin" size={11} /> : <FiZap size={11} />}
                  Implement All
                </button>
              </div>
              <div className="space-y-2">
                {verbUpgrades.length > 0 ? (
                  verbUpgrades.map((v, i) => (
                    <div key={i} className="flex items-start justify-between bg-white rounded-xl px-3 py-2.5 border border-gray-100 gap-2">
                      <div className="flex items-center gap-2 text-xs flex-wrap min-w-0 flex-1">
                        <span className="text-gray-300 line-through whitespace-nowrap">{v.from}</span>
                        <FiArrowRight className="text-purple-400 flex-shrink-0" size={12} />
                        <span className="text-gray-900 font-medium">{v.to}</span>
                      </div>
                      <button
                        onClick={() => setAppliedUpgrades(prev => new Set(prev).add(v.from))}
                        className={`px-3 py-1 rounded-md text-[9px] font-semibold transition-colors flex items-center gap-1 flex-shrink-0 mt-0.5 ${
                          appliedUpgrades.has(v.from)
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-gray-50 text-gray-400 hover:bg-purple-500/20 hover:text-purple-400'
                        }`}
                      >
                        {appliedUpgrades.has(v.from) ? <FiCheck size={10} /> : <FiPlus size={10} />}
                        {appliedUpgrades.has(v.from) ? 'Applied' : 'Apply'}
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-[11px] text-gray-300 text-center py-3">All verbs are already strong!</p>
                )}
              </div>
            </div>

            {/* 10. What's Missing */}
            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-4 sm:p-5">
              <h3 className="text-gray-900 font-semibold text-sm mb-3 flex items-center gap-2">
                <FiAlertCircle className="text-amber-400" size={14} />
                What's Missing
              </h3>
              {missingSections.length > 0 ? (
                <div className="space-y-1.5">
                  {missingSections.map(s => (
                    <div key={s} className="flex items-start gap-2 text-xs text-gray-500 bg-white rounded-lg px-3 py-2 border border-gray-100 break-words">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-400/60 flex-shrink-0 mt-1" />
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-emerald-400/60 flex items-center gap-1.5">
                  <FiCheck size={14} />
                  All key sections are present!
                </p>
              )}
            </div>

            {/* 11. Weak Areas */}
            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-4 sm:p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 rounded-md bg-gradient-to-br from-red-500 to-amber-500 flex items-center justify-center">
                  <FiAlertCircle size={10} className="text-white" />
                </div>
                <h3 className="text-gray-900 font-semibold text-sm">Weak Areas</h3>
              </div>
              {weakAreas.length > 0 ? (
                <div className="space-y-2">
                  {weakAreas.map(w => {
                    const isExpanded = expandedWeak.has(w.title);
                    return (
                      <div key={w.title} className={`bg-white rounded-xl border transition-all ${
                        isExpanded ? 'border-red-300/50 shadow-sm' : 'border-gray-100 hover:border-gray-200'
                      }`}>
                        <button
                          onClick={() => setExpandedWeak(prev => {
                            const next = new Set(prev);
                            if (next.has(w.title)) next.delete(w.title); else next.add(w.title);
                            return next;
                          })}
                          className="w-full flex items-center justify-between px-3.5 py-3 text-left gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`w-2 h-2 rounded-full flex-shrink-0 transition-colors ${
                              isExpanded ? 'bg-red-400' : 'bg-red-400/50'
                            }`} />
                            <span className={`text-xs font-medium transition-colors ${
                              isExpanded ? 'text-gray-900' : 'text-gray-600'
                            }`}>{w.title}</span>
                          </div>
                          <div className={`p-1 rounded-md transition-colors flex-shrink-0 ${
                            isExpanded ? 'bg-red-50 text-red-400' : 'bg-gray-50 text-gray-400'
                          }`}>
                            {isExpanded ? <FiChevronUp size={12} /> : <FiChevronDown size={12} />}
                          </div>
                        </button>
                        <div className={`overflow-hidden transition-all ${
                          isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                        }`}>
                          <div className="px-3.5 pb-3.5 space-y-2.5 border-t border-gray-50 pt-2.5">
                            <p className="text-[11px] text-gray-500 leading-relaxed">{w.description}</p>
                            <div className="bg-gradient-to-r from-purple-500/5 to-blue-500/5 border border-purple-500/10 rounded-lg px-3.5 py-2.5">
                              <p className="text-[9px] font-bold text-purple-400/80 uppercase tracking-widest mb-1">Suggested Fix</p>
                              <p className="text-[11px] text-purple-500/80 leading-relaxed">{w.fix}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white/80 rounded-xl px-3.5 py-4 border border-gray-100 text-center">
                  <p className="text-xs text-emerald-400/70 flex items-center justify-center gap-1.5">
                    <FiCheck size={14} />
                    No weak areas detected!
                  </p>
                </div>
              )}
              {weakAreas.length > 0 && (
                <button
                  onClick={navigateToBuilder}
                  className="mt-3 w-full px-3 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-[10px] font-semibold rounded-lg hover:from-purple-500 hover:to-blue-500 transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-purple-600/20"
                >
                  <FiZap size={12} />
                  Fix All in Builder
                </button>
              )}
            </div>

          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.2); }
      `}</style>
    </motion.div>
  );
};

export default ATSResumeAnalysis;
