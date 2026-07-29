# ATS Resume Analyzer — Full Feature Documentation

**Page URL:** `/ats`  
**Main component:** `app/ats/analyzer.tsx` (1472 lines, `"use client"`)  
**Scoring engine:** `lib/ats.ts` (pure TypeScript)  
**AI analysis:** `lib/ai.ts` (Ollama LLM + fallback)  
**Shared display:** `components/ats-score-display.tsx`  
**API:** `POST /api/ats-analyze`, `POST /api/ai-apply/*`, `POST /api/jd-match`

---

## 1. Page Structure (Full Layout)

```
┌─────────────────────────────────────────────────────────────┐
│  Header (site-wide nav)                                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│          ATS Resume Analyzer                                │
│   Score your resume against modern ATS rules and get        │
│   AI-powered suggestions you can apply in one click.        │
│                                                             │
│  ┌─────────────────────────────┬───────────────────────────┐│
│  │  LEFT COLUMN (Input)        │  RIGHT COLUMN (Results)   ││
│  │                             │                           ││
│  │  ┌───────────────────────┐  │  ┌─────────────────────┐  ││
│  │  │ [Upload] [Saved] [Paste]│  │  │ Circular Score     │  ││
│  │  └───────────────────────┘  │  │  │ (green/amber/red) │  ││
│  │                             │  │  └─────────────────────┘  ││
│  │  ┌─ Input Area ──────────┐  │  │  ┌─ AI Suggestions ──┐  ││
│  │  │ Drag & Drop zone      │  │  │  │ Rewritten Summary  │  ││
│  │  │ OR saved <select>     │  │  │  │ [Use This Summary] │  ││
│  │  │ OR JSON <textarea>    │  │  │  │                    │  ││
│  │  └─────────────────────┘  │  │  │  │ Keyword chips     │  ││
│  │                             │  │  │  │ [Add All] [+kw1] │  ││
│  │  [ERROR MESSAGE]           │  │  │  │ [+kw2] [+kw3]    │  ││
│  │                             │  │  │  │                    │  ││
│  │  ┌───────────────────────┐  │  │  │  │ Action Verbs      │  ││
│  │  │   Run Analysis        │  │  │  │  │ weak → strong     │  ││
│  │  └───────────────────────┘  │  │  │  │ weak → strong     │  ││
│  │                             │  │  │  │ [Apply] [Apply]   │  ││
│  │                             │  │  │  │                    │  ││
│  │                             │  │  │  │ [Implement All]   │  ││
│  │                             │  │  │  │ [Move to Builder] │  ││
│  │                             │  │  │  └────────────────────┘  ││
│  │                             │  │                             ││
│  │                             │  │  ┌─ Stats Grid ───────────┐ ││
│  │                             │  │  │ total_highlights: 12   │ ││
│  │                             │  │  │ quantified_hglts: 5    │ ││
│  │                             │  │  │ strong_verb_hglts: 8   │ ││
│  │                             │  │  │ ...                    │ ││
│  │                             │  │  └────────────────────────┘ ││
│  │                             │  │                             ││
│  │                             │  │  ┌─ Category Breakdown ────┐ ││
│  │                             │  │  │ contact_info  ████ 80  │ ││
│  │                             │  │  │ summary       ██ 45    │ ││
│  │                             │  │  │ work_exp      █████ 90 │ ││
│  │                             │  │  │ ...                    │ ││
│  │                             │  │  └────────────────────────┘ ││
│  │                             │  │                             ││
│  │                             │  │  ┌─ JD Match Card ────────┐ ││
│  │                             │  │  │ Match Score Circle      │ ││
│  │                             │  │  │ JD <textarea>           │ ││
│  │                             │  │  │ [Analyze Match]         │ ││
│  │                             │  │  │ [Generate Text]         │ ││
│  │                             │  │  │ Matched/Missing/Tags    │ ││
│  │                             │  │  └────────────────────────┘ ││
│  │                             │  │                             ││
│  │                             │  │  ┌─ Career Hub ────────────┐ ││
│  │                             │  │  │ Senior SWE (High)       │ ││
│  │                             │  │  │ +25% salary boost       │ ││
│  │                             │  │  │ Skills: [Architecture]  │ ││
│  │                             │  │  └────────────────────────┘ ││
│  │                             │  │                             ││
│  │                             │  │  ┌─ Verbs Grid ────────────┐ ││
│  │                             │  │  │ Strong │ Weak            ││
│  │                             │  │  │────────│────────         ││
│  │                             │  │  │ Led    │ responsible     ││
│  │                             │  │  │ Built  │ helped          ││
│  │                             │  │  └────────────────────────┘ ││
│  └─────────────────────────────┴───────────────────────────┘  │
│                                                             │
│  Footer (site-wide)                                          │
└─────────────────────────────────────────────────────────────┘
```

**Layout CSS:** `lg:grid-cols-[1fr_1.3fr]` — Right column is 30% wider.

---

## 2. Input Modes (Left Column)

User selects among 3 modes via tab buttons:

### 2.1 Upload Resume
- **Drag-and-drop zone** with dashed border, visual hover state
- Accepts: `.pdf`, `.docx`, `.txt`, `.png`, `.jpg`, `.jpeg` (max 16 MB)
- States: idle (upload icon) → file selected (filename + size + Remove) → uploading
- On drop/pick: calls `POST /api/upload-resume` → fills `jsonText` with parsed JSON → auto-runs analysis

### 2.2 Use a Saved Resume
- Dropdown (`<select>`) of resumes from `localStorage` (key: `"resumes_v1"`)
- Format: `"{title} (ATS {score})"`
- Empty state: amber warning + link to `/builder`
- On select: loads resume data, auto-runs analysis (via `autoRanRef` guard)

### 2.3 Paste JSON Resume
- Monospace `<textarea>`, 16 rows, spellcheck off
- Pre-filled with Jane Doe sample JSON
- On click "Run Analysis": sends to scoring engine

---

## 3. Analysis Flow (Step-by-Step)

```
1. User clicks "Run Analysis"
2. Client-side: calculateAtsScores(jsonText)
   → Instant result with rule_based (overall_score, breakdown, feedback, stats)
3. React state updates → Score circle + bars + stats visible immediately
4. Background: fetch POST /api/ats-analyze (server)
   → Server re-runs calculateAtsScores() + calls AI (Ollama or fallback)
   → Returns { rule_based, ai_analysis }
5. Client receives ai_analysis → updates result with:
     - rewritten_summary
     - keyword_suggestions
     - action_verb_upgrades
     - missing_sections
     - quick_wins
     - weak_areas
     - career_upgrades
     - strengths, risk_flags, recommendation
6. AI suggestions section appears below score circle
7. Result cached in localStorage for that resume
```

---

## 4. ATS Scoring Algorithm (`lib/ats.ts`)

### 4.1 Category Weights

| Category | Weight | Max Raw | What It Measures |
|----------|--------|---------|-----------------|
| `contact_info` | 10% | 100 | Email, phone, location, profiles, URL |
| `summary` | 10% | 100 | Length + content quality |
| `work_experience` | 25% | 100 | Number of jobs, highlights, dates |
| `quantification` | 15% | 100 | Numbers, percentages, strong/weak verbs |
| `skills` | 15% | 100 | Keyword count, categories, tech relevance |
| `education` | 10% | 100 | Entries, dates, GPA |
| `projects` | 10% | 100 | Count, descriptions, keywords |
| `certifications` | 5% | 100 | Count (0 if none) |

### 4.2 Scoring Rules (Per Category)

#### contact_info (0-100)
| Rule | Points |
|------|--------|
| Has email | +25 |
| Has phone | +25 |
| Has location | +20 |
| Has profiles (LinkedIn, GitHub etc.) | +min(20, count×10) |
| Has `basics.url` | +10 |
| Missing email/phone/location/LinkedIn | → feedback |

#### summary (0-100)
| Condition | Score | Bonus/Penalty |
|-----------|-------|---------------|
| No summary | 0 | + feedback |
| < 20 words | 40 | + feedback |
| **20-120 words** | **100** | Optimal |
| 121-200 words | 80 | |
| > 200 words | 60 | + feedback |
| No number/experience mention | −10 | |

#### work_experience (0-100)
| Rule | Points |
|------|--------|
| Has section | +20 base |
| Per job (up to 3) | +min(20, jobs×7) |
| Coverage with highlights | +floor((jobsWithHl/jobs)×20) |
| Coverage with dates | +floor((jobsWithDates/jobs)×15) |
| Avg highlights ≥ 4 | +25 |
| Avg highlights ≥ 3 | +18 |
| Avg highlights ≥ 2 | +10 |
| Avg < 2 | → feedback |
| Missing dates | → feedback |

#### quantification (0-100)
| Rule | Points |
|------|--------|
| Quantified ratio | +floor(ratio×60) |
| Strong verb ratio | +floor(ratio×30) |
| Weak verb penalty | −floor(ratio×20) |
| Bonus if ≥ 5 quantified highlights | +10 |
| < 40% quantified / < 30% strong / ≥ 2 weak | → feedback |

#### skills (0-100)
| Rule | Points |
|------|--------|
| Has any skills | +20 base |
| ≥ 12 skills | +50 |
| ≥ 8 | +38 |
| ≥ 5 | +24 |
| < 5 | +n×4 + feedback |
| Categories ≥ 3 | +15 |
| Categories = 2 | +8 |
| < 2 categories | → feedback |
| Has tech skill hint (Python, React, AWS...) | +15 |

#### education (0-100)
| Rule | Points |
|------|--------|
| Has section | +50 base |
| Per entry (up to 2) | +min(30, count×15) |
| Has dates | +10 |
| Has GPA | +10 |
| No education | → feedback |

#### projects (0-100)
| Rule | Points |
|------|--------|
| Has section | +40 base |
| Per project (up to 2) | +min(30, count×15) |
| % with descriptions | +floor(ratio×20) |
| Has keyword hints | +10 |
| No projects | → feedback |

#### certifications (0-100)
| Condition | Score |
|-----------|-------|
| No certs | 0 |
| Has certs | +min(100, 50 + count×15) |

### 4.3 Final Score
```
overall = round(
  contact×0.10 + summary×0.10 + work×0.25 + quant×0.15 +
  skills×0.15 + edu×0.10 + proj×0.10 + cert×0.05
)
clamped to 0–100
```

### 4.4 Verb Sets
**WEAK_VERBS (34):** responsible, worked, helped, assisted, involved, participated, tasked, duties, various, handled, did, made, got, etc.

**STRONG_VERBS (34):** led, drove, owned, built, delivered, launched, shipped, designed, architected, implemented, developed, managed, increased, reduced, improved, optimized, scaled, automated, created, founded, spearheaded, executed, etc.

### 4.5 Number Detection Regex
```
(\d+(?:[.,]\d+)?\s*(?:%|k|m|x|hrs?|hours?|users?|customers?|clients?|projects?|...))
| \$\s?\d+ | \d+\+ | \d+x
```

### 4.6 Tech Skill Hints (40 skills)
python, java, javascript, typescript, react, node, sql, aws, docker, kubernetes, git, linux, html, css, go, rust, c++, c#, .net, spring, django, flask, fastapi, postgres, mysql, mongo, redis, kafka, spark, hadoop, tableau, powerbi, excel, figma, photoshop, illustrator

---

## 5. Right-Column Results (After Analysis)

### 5.1 Circular Score Card
- **SVG circular gauge** with conic gradient
- **Green** (`#16a34a`) if score ≥ 80
- **Purple** (`#7c3aed`) if score ≥ 60
- **Amber** (`#f59e0b`) if score < 60
- Animated arc stroke (0.8s ease transition)
- Center: score number + "out of 100"
- Title: "Your ATS score"
- Sub-description text

### 5.2 AI Suggestions Section

Only visible when `result.ai_analysis` exists AND `applied === false`.

#### 5.2.1 Summary Rewrite Card
- **Border card** with `brand-50` background (indigo tint)
- Shows the rewritten summary text from AI
- **Button: "Use This Summary"** → calls `POST /api/ai-apply/summary`
- States: "Use This Summary" → "Applying..." (pulse animation) → "Applied ✓" (green, disabled)

#### 5.2.2 Keyword Suggestions Card
- **Heading:** "Keyword suggestions"
- **"Add All Keywords"** button (applies all at once via API)
- **Individual keyword chips** — each is a clickable button with:
  - Default: `brand-50` bg, indigo text
  - Applying: `⏳` prefix, pulse animation
  - Applied: `✓` prefix, emerald text, disabled
  - Click handler: `POST /api/ai-apply/keywords` (single keyword body)

#### 5.2.3 Action Verb Upgrades Card
- **Heading:** "Action verb upgrades"
- Each row: **strikethrough red** weak verb `→` **bold brand-600** strong verb
- Optional: context text (the full sentence)
- **"Apply" button** per upgrade → calls `POST /api/ai-apply/verbs`
- States: "Apply" → "Applying..." → "Applied ✓"

#### 5.2.4 Bottom Actions Row
- **"Implement All"** — gradient `indigo→purple`, full width
  - Calls `POST /api/ai-apply` with full payload
  - Loading: spinner + "Implementing..."
  - On success: saves to localStorage + redirects `/builder?resumeId=X&updated=1`
- **"Move to Builder"** — outline button
  - Simply navigates to `/builder?resumeId=X`

#### 5.2.5 "AI suggestions applied" State
- When `applied === true`: green success text + "Open in builder" link

### 5.3 Stats Grid
6 key-value pairs in 2-3 column responsive grid:

| Stat | Description |
|------|-------------|
| `total_highlights` | Total work experience bullets |
| `quantified_highlights` | Bullets with numbers/metrics |
| `strong_verb_highlights` | Bullets starting with strong verb |
| `weak_verb_highlights` | Bullets starting with weak verb |
| `num_work` | Number of jobs |
| `num_skills_keywords` | Total skills listed |
| `num_projects` | Number of projects |
| `num_certificates` | Number of certifications |

### 5.4 Category Breakdown Bars
- Horizontal progress bars for each of the 8 categories
- Label (col-span-4), bar (brand-600 fill), numeric value (right-aligned)
- Bar width animates on load (500ms transition)

### 5.5 Job Description Match Card
- **Heading:** "Job Description Match"
- **Description text** explaining purpose
- **JD `<textarea>`** — 6 rows, paste job description
- **"Analyze Match" button** → `POST /api/jd-match`
  - Spinner during loading
  - Error display if fails
- **"✨ Generate Text" button** → `POST /api/ai-generate-text`
  - Shows 3 attempt options (1, 2, 3) + "+ More"
  - Selecting one fills generated text in highlighted area

#### JD Match Results (when `jdResult` exists):
- **Match Score Circle** — green ≥ 70, amber ≥ 40, red < 40
- **"AI-powered"** or **"keyword overlap"** label
- **Matched Keywords** — emerald-50 tag chips
- **Missing Keywords** — red-50 tag chips
- **Missing Sections** — amber bullet list
- **Suggestions** — brand-100 bg, checkmark icon list

### 5.6 AI Career Progression Hub
- **Gradient border card** with indigo glow effects + pulse animation dot
- **Heading:** "AI CAREER PROGRESSION HUB" (gradient text)
- **Description:** "Based on your current experience, our AI has mapped out higher-paying target roles..."
- Per career upgrade:
  - **Target role name** (e.g. "Senior Software Engineer")
  - **Market Demand badge** — emerald: "High" / "Very High"
  - **Estimated Salary Boost badge** — amber: e.g. "+20% to 35%"
  - **"Recommended Skills to Add"** heading
  - **Clickable skill chips** — same `applySingleKeyword()` handler
  - States: `"+ skill"` → `"⏳ skill"` → `"✓ skill"`
- **Loading skeleton** when `aiLoading && !career_upgrades`: pulse-animated placeholder boxes

### 5.7 "What's Missing" Card
- Merges `rule_based.feedback.missing` + `ai_analysis.missing_sections`
- Red `✕` icon + text bullets

### 5.8 Strong / Weak Verbs Grid
- Two-column layout
- **Left: Strong verbs** (emerald-50 tags)
- **Right: Weak verbs** (red-50 tags)
- From `rule_based.feedback.strong_verbs` / `weak_verbs`

### 5.9 Quick Wins Card
- Merges `rule_based.feedback.quick_wins` + `ai_analysis.quick_wins`
- Green checkmark + text bullets

### 5.10 Weak Areas Card
- From `ai_analysis.weak_areas`
- Each item: amber icon + content
- Can be string OR object `{ area, issue, fix }` — fix shown in brand-600 with "Fix:" prefix

---

## 6. AI Apply API Endpoints

### 6.1 `POST /api/ai-apply/summary`
**Body:** `{ resume, summary_rewrite: "..." }`  
**Logic:** Sets `resume.basics.summary = summary`  
**Response:** Updated resume JSON + `["Summary rewritten with AI-optimized version"]`

### 6.2 `POST /api/ai-apply/keywords`
**Body:** `{ resume, keyword_suggestions: ["kw1", "kw2"] }`  
**Logic:**
1. Find skills group named "keywords"/"technical"/"tools"
2. If none, use first skills group
3. If no groups at all, create `{ name: "Technical Skills", keywords: [] }`
4. Add missing keywords (case-insensitive dedup)  
**Response:** Updated resume JSON + `["Added N ATS keywords: kw1, kw2..."]`

### 6.3 `POST /api/ai-apply/verbs`
**Body:** `{ resume, action_verb_upgrades: [{ weak: "responsible for", strong: "Led" }] }`  
**Logic:**
1. Build weak→strong map
2. For each work highlight: if starts with weak verb, replace with strong verb
3. Case-insensitive matching  
**Response:** Updated resume JSON + `["Upgraded N weak action verb(s)"]`

### 6.4 `POST /api/ai-apply` (All at Once)
**Body:** `{ resume, ai_analysis: { summary_rewrite, keyword_suggestions, action_verb_upgrades } }`  
**Logic:** Runs all three above in sequence  
**Response:** Updated resume + changes array (3 items)

---

## 7. AI Analysis Fallback (`lib/ai.ts`)

When `OLLAMA_API_KEY` is not configured or API call fails:

### Missing Sections Detection
- No `basics.summary` → "summary"
- No projects → "projects"
- No certifications → "certifications"
- No profiles → "professional links"

### Summary Rewrite Template
```
"{targetRole} with {N} role(s) of experience [in {firstSkillName}]
[. Educated at {firstEduInstitution}]. Looking to bring measurable impact
through technical excellence and collaborative delivery."
```

### Default Verb Upgrades
| Weak | Strong |
|------|--------|
| "Responsible for" | "Led / Drove / Owned" |
| "Worked on" | "Built / Shipped / Delivered" |
| "Helped with" | "Partnered with / Coordinated" |

### Career Upgrades (Fallback)
1. **Senior {targetRole}** — Very High demand, +20%–35% salary
   - Skills: System Architecture, Team Leadership, Strategic Planning, Project Management
2. **{targetRole} Consultant** — High demand, +15%–25% salary
   - Skills: Client Advisory, Business Analytics, Risk Assessment

### JD Match Fallback
- Extract skills + resume text
- Filter JD words > 3 chars minus 110+ stop words
- Simple overlap: `score = (matched.length / importantJdWords.length) × 100`
- Up to 20 matched + 20 missing keywords

---

## 8. Shared Score Display Component (`ats-score-display.tsx`)

A reusable component used on dashboard/builder pages (not on the main ATS page):

```
┌──────────────────────────────────────┐
│  ┌──────────┐  Category Breakdown    │
│  │  Score    │  contact_info ███ 80  │
│  │  Gauge    │  summary      ██ 45   │
│  │  (SVG)    │  work_exp     ██ 60   │
│  │   78/100  │  ...                  │
│  └──────────┘                        │
│                                      │
│  ┌─ Quick Feedback ─────────────────┐│
│  │  Strong resume meets every...    ││
│  └──────────────────────────────────┘│
│                                      │
│  ┌─ Missing ──────┬─ Weak Areas ────┐│
│  │  X summary     │  area details   ││
│  │  X projects    │  area details   ││
│  └────────────────┴─────────────────┘│
│                                      │
│  ┌─ Keyword Suggestions ────────────┐│
│  │  [react] [aws] [typescript]      ││
│  └──────────────────────────────────┘│
│                                      │
│  ┌─ Action Verb Upgrades ───────────┐│
│  │  responsible → Led               ││
│  │  helped → Built                  ││
│  └──────────────────────────────────┘│
│                                      │
│  ┌─ Summary Rewrite ────────────────┐│
│  │  Copy button + rewritten text    ││
│  └──────────────────────────────────┘│
│                                      │
│  ┌─ Strengths ───┬─ Risk Flags ─────┐│
│  │  ✓ good one   │  ⚠ risk flag    ││
│  └───────────────┴──────────────────┘│
│                                      │
│  ┌─ Recommendation ─────────────────┐│
│  │  ✨ personalized advice text      ││
│  └──────────────────────────────────┘│
└──────────────────────────────────────┘
```

Props interface:
```ts
interface AtsScoreDisplayProps {
  score: number;
  breakdown: Record<string, number>;
  feedback?: string[];
  aiAnalysis?: AtsAnalysis | null;
  className?: string;
}
```

---

## 9. Key Types

```ts
// Main result from analyzer
type Result = {
  rule_based: {
    overall_score: number;
    breakdown?: Record<string, BreakdownItem | number>;
    feedback?: { missing?: string[]; strong_verbs?: string[]; weak_verbs?: string[]; quick_wins?: string[] };
    stats?: Record<string, any>;
  };
  ai_analysis?: {
    missing_sections?: string[];
    weak_areas?: Array<string | { area?: string; issue?: string; fix?: string }>;
    keyword_suggestions?: string[];
    rewritten_summary?: string;
    quick_wins?: string[];
    career_upgrades?: CareerUpgrade[];
    strengths?: string[];
    risk_flags?: string[];
    recommendation?: string;
  };
};

// Career progression
type CareerUpgrade = {
  target_role: string;
  market_demand: "High" | "Very High";
  estimated_salary_boost: string;
  recommended_skills: string[];
};
```

---

## 10. Summary

| Feature | Lines | Location |
|---------|-------|----------|
| Page layout + metadata | 30 | `app/ats/page.tsx` |
| Full UI + 30 state vars + interactions | 1472 | `app/ats/analyzer.tsx` |
| Scoring engine (8 categories, 34+34 verbs) | ~400 | `lib/ats.ts` |
| AI prompts + fallback logic | ~350 | `lib/ai.ts` |
| Reusable score display (9 card types) | ~350 | `components/ats-score-display.tsx` |
| Apply summary/keywords/verbs helpers | ~100 | `app/api/ai-apply/helpers.ts` |
| 6 API route files | varies | `app/api/ats-analyze/` + `app/api/ai-apply/*/` + `app/api/jd-match/` |
