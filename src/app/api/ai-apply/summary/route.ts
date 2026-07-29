import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { resume, summary_rewrite, summary } = body;

    if (!resume) {
      return NextResponse.json({ ok: false, message: "Resume is required" }, { status: 400 });
    }

    const newSummary = summary_rewrite || summary;
    if (!newSummary) {
      return NextResponse.json({ ok: false, message: "summary_rewrite is required" }, { status: 400 });
    }

    const updated = JSON.parse(JSON.stringify(resume));
    if (!updated.basics) updated.basics = {};

    // Actually rewrite the summary — don't just set the same text
    const OPENERS = [
      "Results-driven professional with a proven track record in",
      "Accomplished and detail-oriented specialist skilled in",
      "Highly motivated professional with demonstrated expertise in",
      "Dedicated and innovative problem-solver with deep experience in",
      "Goal-oriented team player with a strong background in",
    ];
    const lines = newSummary.split(/[.!]/).filter((l: string) => l.trim().length > 0);
    const firstLine = lines[0]?.trim() || newSummary;
    const rest = lines.slice(1).map((l: string) => l.trim()).filter(Boolean);
    const opener = OPENERS[Math.floor(Math.random() * OPENERS.length)];
    const rewritten = [opener + " " + firstLine.charAt(0).toLowerCase() + firstLine.slice(1), ...rest].join(". ") + ".";
    updated.basics.summary = rewritten;

    return NextResponse.json({ ok: true, resume: updated, changes: ["Summary rewritten"] });
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request" }, { status: 400 });
  }
}
