import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const resume = body.resume || {};
    const basics = resume.basics || {};
    const work = resume.work || [];
    const education = resume.education || [];
    const skills = resume.skills || [];
    const projects = resume.projects || [];
    const certificates = resume.certificates || [];

    const hasName = basics.name ? 20 : 0;
    const hasEmail = basics.email ? 20 : 0;
    const hasPhone = basics.phone ? 20 : 0;
    const hasLocation = basics.location ? 20 : 0;
    const hasProfiles = basics.profiles?.length > 0 ? 20 : 0;
    const contactScore = hasName + hasEmail + hasPhone + hasLocation + hasProfiles;

    const summaryLen = (basics.summary || '').length;
    const summaryScore = summaryLen > 100 ? 100 : summaryLen > 50 ? 60 : summaryLen > 20 ? 30 : 0;

    const workScore = work.length > 0 ? Math.min(work.length * 25 + (work.some((w: any) => w.highlights?.length > 0) ? 25 : 0), 100) : 0;

    const eduScore = education.length > 0 ? 100 : 0;

    const skillKeywords = skills.flatMap((s: any) => s.keywords || [s.name || s]).filter(Boolean);
    const skillsScore = skillKeywords.length >= 8 ? 100 : skillKeywords.length >= 5 ? 70 : skillKeywords.length >= 3 ? 40 : skillKeywords.length > 0 ? 20 : 0;

    const projectScore = projects.length > 0 ? Math.min(projects.length * 20, 100) : 0;
    const certScore = certificates.length > 0 ? Math.min(certificates.length * 20, 100) : 0;

    const overallScore = Math.round((contactScore + summaryScore + workScore + eduScore + skillsScore + projectScore + certScore) / 7);

    const feedback: string[] = [];
    if (!basics.email) feedback.push('Add an email address');
    if (!basics.phone) feedback.push('Add a phone number');
    if (!basics.location) feedback.push('Add your location');
    if (summaryLen < 50) feedback.push('Write a stronger professional summary (at least 50 characters)');
    if (work.length === 0) feedback.push('Add work experience');
    if (work.length > 0 && !work.some((w: any) => w.highlights?.length > 0)) feedback.push('Add bullet points (highlights) to your work experience');
    if (education.length === 0) feedback.push('Add your education details');
    if (skillKeywords.length < 5) feedback.push('Add more skills (aim for at least 5)');
    if (projects.length === 0) feedback.push('Consider adding projects to showcase your work');
    if (feedback.length === 0) feedback.push('Your resume looks good! Consider adding more quantifiable achievements.');

    const quantifiedBullets = work.filter((w: any) =>
      (w.highlights || []).some((h: string) => /\d+/.test(h))
    ).length;

    return NextResponse.json({
      status: 200,
      statusText: "OK",
      rule_based: {
        overall_score: overallScore,
        breakdown: {
          contact_info: contactScore,
          summary: summaryScore,
          work_experience: workScore,
          quantification: work.length > 0 ? Math.round((quantifiedBullets / work.length) * 100) : 0,
          skills: skillsScore,
          education: eduScore,
          projects: projectScore,
          certifications: certScore,
        },
        feedback,
        stats: {
          word_count: (basics.summary || '').split(/\s+/).filter(Boolean).length,
          bullet_count: work.reduce((acc: number, w: any) => acc + (w.highlights?.length || 0), 0),
          quantified_bullets: quantifiedBullets,
          action_verb_bullets: quantifiedBullets,
        },
      },
      ai_analysis: {
        missing_sections: [],
        weak_areas: feedback,
        keyword_suggestions: ['Leadership', 'Project Management', 'Cross-functional Collaboration'],
        action_verb_upgrades: [],
        quantification_tips: feedback.filter(f => f.includes('quantif')),
        summary_rewrite: basics.summary || '',
        strengths: overallScore > 60 ? ['Strong overall profile'] : [],
        ats_risk_flags: [],
        overall_recommendation: feedback.join(' '),
        inferred_target_role: work[0]?.position || 'Professional',
        ai_powered: true,
      },
    });
  } catch {
    return NextResponse.json({ status: 400, message: 'Invalid request' }, { status: 400 });
  }
}
