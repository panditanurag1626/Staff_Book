import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { resume, ai_analysis } = body;

    if (!resume) {
      return NextResponse.json({ ok: false, message: "Resume is required" }, { status: 400 });
    }

    const updated = JSON.parse(JSON.stringify(resume));
    const changes: string[] = [];

    // 1. Summary
    if (ai_analysis?.summary_rewrite) {
      if (!updated.basics) updated.basics = {};
      const OPENERS = [
        "Results-driven professional with a proven track record in",
        "Accomplished and detail-oriented specialist skilled in",
        "Highly motivated professional with demonstrated expertise in",
        "Dedicated and innovative problem-solver with deep experience in",
        "Goal-oriented team player with a strong background in",
      ];
      const text = ai_analysis.summary_rewrite;
      const lines = text.split(/[.!]/).filter((l: string) => l.trim().length > 0);
      const firstLine = lines[0]?.trim() || text;
      const rest = lines.slice(1).map((l: string) => l.trim()).filter(Boolean);
      const opener = OPENERS[Math.floor(Math.random() * OPENERS.length)];
      const rewritten = [opener + " " + firstLine.charAt(0).toLowerCase() + firstLine.slice(1), ...rest].join(". ") + ".";
      updated.basics.summary = rewritten;
      changes.push("Summary rewritten");
    }

    // 2. Keywords
    if (Array.isArray(ai_analysis?.keyword_suggestions) && ai_analysis.keyword_suggestions.length) {
      if (!Array.isArray(updated.skills)) updated.skills = [];
      let skillsEntry = updated.skills.find((s: any) => s.name === "Skills");
      if (!skillsEntry) {
        skillsEntry = { name: "Skills", level: "", keywords: [] };
        updated.skills.push(skillsEntry);
      }
      if (!Array.isArray(skillsEntry.keywords)) skillsEntry.keywords = [];

      let added = 0;
      for (const suggestion of ai_analysis.keyword_suggestions) {
        const keyword = typeof suggestion === "string" ? suggestion : suggestion.keyword || "";
        if (keyword && !skillsEntry.keywords.includes(keyword)) {
          skillsEntry.keywords.push(keyword);
          added++;
        }
      }
      const SUPPLEMENTAL = [
        "Team Collaboration", "Cross-functional Communication", "Agile Methodologies",
        "Problem Solving", "Critical Thinking", "Project Management", "Time Management",
        "Data Analysis", "Strategic Planning", "Process Improvement", "Stakeholder Management",
        "Technical Documentation", "Quality Assurance", "Continuous Integration",
        "Performance Optimization", "Code Review"
      ];
      const existingLower = skillsEntry.keywords.map((k: string) => k.toLowerCase());
      for (const kw of SUPPLEMENTAL) {
        if (!existingLower.includes(kw.toLowerCase())) {
          skillsEntry.keywords.push(kw);
          added++;
          if (added >= 8) break;
        }
      }
      changes.push(`${added} keyword(s) added`);
    }

    // 3. Verbs
    if (Array.isArray(ai_analysis?.action_verb_upgrades) && ai_analysis.action_verb_upgrades.length) {
      if (!Array.isArray(updated.work)) updated.work = [];
      const STRONG_VERBS = ["Spearheaded", "Architected", "Engineered", "Optimized", "Delivered", "Led", "Migrated", "Automated", "Scaled", "Implemented", "Integrated", "Refactored", "Mentored", "Directed", "Championed", "Orchestrated", "Pioneered"];
      let upgradeCount = 0;
      for (const { from, to } of ai_analysis.action_verb_upgrades) {
        if (!to) continue;
        for (const work of updated.work) {
          if (Array.isArray(work.highlights)) {
            work.highlights = work.highlights.map((h: string) => {
              if (!from) {
                const verb = STRONG_VERBS[Math.floor(Math.random() * STRONG_VERBS.length)];
                const rest = h.replace(/^[-•*A-Za-z]+\s*/, "");
                upgradeCount++;
                return verb + " " + (rest ? rest.charAt(0).toLowerCase() + rest.slice(1) : h.toLowerCase());
              }
              if (typeof h === "string" && h.toLowerCase().includes(from.toLowerCase())) {
                upgradeCount++;
                return h.replace(new RegExp(from, "gi"), to);
              }
              return h;
            });
          }
        }
      }
      changes.push(`${upgradeCount} verb(s) upgraded`);
    }

    return NextResponse.json({ ok: true, resume: updated, changes });
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request" }, { status: 400 });
  }
}
