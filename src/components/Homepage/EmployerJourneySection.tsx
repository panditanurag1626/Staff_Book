"use client";

import { useRouter } from "next/navigation";
import { Fragment } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { IconType } from "react-icons";
import {
  FiArrowDown, FiArrowRight, FiBriefcase, FiCalendar, FiCheckCircle, FiCheckSquare, FiChevronRight,
  FiDownload, FiFilm, FiInbox, FiSearch, FiStar, FiTrendingUp, FiUsers, FiZap,
} from "react-icons/fi";
import Reveal3D from "./Reveal3D";
import Tilt3D from "./Tilt3D";

const EMPLOYER_ROWS: { icon: IconType; title: string; desc: string }[][] = [
  [
    { icon: FiBriefcase, title: "Post Jobs", desc: "Single or bulk — publish roles and reach nearby talent in minutes." },
    { icon: FiInbox, title: "View Responses", desc: "Every applicant and every answer lands in one clean dashboard." },
    { icon: FiSearch, title: "Search & Filter", desc: "Find the right candidates by skills, filters, and location instantly." },
  ],
  [
    { icon: FiFilm, title: "Watch Reels & Posts", desc: "See personality, skills, and attitude beyond the resume." },
    { icon: FiCheckSquare, title: "Prescreen & Meet", desc: "Prescreening questions plus video meetings — scheduled in a tap." },
    { icon: FiDownload, title: "Download & Bulk Actions", desc: "Grab resumes or run bulk actions across your whole pipeline." },
  ],
];

const EMPLOYER_AI_SUGGESTIONS: { icon: IconType; text: string; tag: string; tagClass: string }[] = [
  { icon: FiUsers, text: "8 candidates match this role's filters", tag: "+38%", tagClass: "text-sky-300 bg-sky-500/20 border-sky-400/40" },
  { icon: FiCheckCircle, text: "2 prescreen answers need your review", tag: "Review", tagClass: "text-fuchsia-300 bg-fuchsia-500/20 border-fuchsia-400/40" },
  { icon: FiDownload, text: "12 resumes ready for bulk download", tag: "Ready", tagClass: "text-emerald-300 bg-emerald-500/20 border-emerald-400/40" },
];

export default function EmployerJourneySection() {
  const router = useRouter();

  return (
    <section id="employer-journey" className="relative w-full overflow-hidden bg-gradient-to-br from-[#f8f6ff] to-white py-16 md:py-24 min-h-screen flex flex-col justify-center">
      {/* Ambient glows */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full blur-[200px]" style={{ background: "rgba(147, 197, 253, 0.35)" }} />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[180px]" style={{ background: "rgba(199, 210, 254, 0.4)" }} />
      {/* Grid overlay */}
      <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(rgba(59, 130, 246, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.2) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16 items-center">
          {/* LEFT — Copy + Journey */}
          <Reveal3D className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 mb-6">
              <FiBriefcase className="text-blue-600" size={14} />
              <span className="text-xs font-semibold uppercase tracking-widest text-blue-600">For Employers</span>
            </span>

            <h2 className="text-[28px] sm:text-4xl md:text-[44px] font-bold tracking-tight leading-[1.05] text-[#18192B]">
              Hire faster,{" "}
              <span className="bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                from post to offer
              </span>
            </h2>

            <p className="mt-4 text-base text-gray-500 max-w-md mx-auto lg:mx-0 leading-relaxed">
              Post a single job or bulk-upload the job posts, watch responses stream in, filter and meet the best — while prescreening, reels, and bulk tools handle the busywork for you.
            </p>

            <div className="mt-9 space-y-3">
              {EMPLOYER_ROWS.map((row, r) => (
                <Fragment key={r}>
                  <div className="flex flex-col sm:flex-row sm:items-stretch gap-3">
                    {row.map((s, i) => {
                      const Icon = s.icon;
                      return (
                        <Fragment key={s.title}>
                          {i > 0 && (
                            <div className="hidden sm:flex items-center justify-center shrink-0 w-6">
                              <FiChevronRight className="text-blue-400" size={18} />
                            </div>
                          )}
                          <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: (r * 3 + i) * 0.08, duration: 0.5, ease: "easeOut" }}
                            className="relative flex-1 min-w-0 rounded-2xl border border-gray-100 bg-white p-4 text-left shadow-sm hover:shadow-md hover:border-blue-200 transition-all"
                          >
                            <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 text-white text-[10px] font-bold flex items-center justify-center">
                              {r * 3 + i + 1}
                            </span>
                            <span className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                              <Icon className="w-4 h-4 text-blue-600" />
                            </span>
                            <p className="text-sm font-semibold text-gray-900 mt-3">{s.title}</p>
                            <p className="text-[12px] text-gray-500 mt-1 leading-relaxed">{s.desc}</p>
                          </motion.div>
                        </Fragment>
                      );
                    })}
                  </div>
                  {r === 0 && (
                    <div className="flex justify-center py-1">
                      <span className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center">
                        <FiArrowDown className="text-blue-600" size={14} />
                      </span>
                    </div>
                  )}
                </Fragment>
              ))}
            </div>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button
                onClick={() => router.push("/signup")}
                className="group w-full sm:w-auto px-8 py-3.5 rounded-full font-semibold text-sm text-white bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 shadow-lg shadow-blue-500/30 hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
              >
                Post a Job Free
                <FiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </Reveal3D>

          {/* RIGHT — Futuristic Hiring panel */}
          <Reveal3D from="right" delay={0.15}>
            <Tilt3D className="w-full">
              <div className="relative rounded-3xl border border-white/10 bg-gradient-to-br from-[#101b3f] via-[#1c2a5e] to-[#3b1d7a] shadow-[0_0_80px_-20px_rgba(59,130,246,0.55)] overflow-hidden p-6 sm:p-8">
                {/* Grid + glows */}
                <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)", backgroundSize: "34px 34px" }} />
                <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-blue-600/30 blur-[100px]" />
                <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-indigo-600/25 blur-[100px]" />

                <div className="relative">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/40">
                        <FiBriefcase className="text-white" size={18} />
                      </div>
                      <div>
                        <h3 className="text-white font-bold text-sm tracking-wide">Hiring Command</h3>
                        <p className="text-white/50 text-[10px] font-medium uppercase tracking-widest">Powered by StaffBook AI</p>
                      </div>
                    </div>
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold text-sky-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      LIVE
                    </span>
                  </div>

                  {/* Candidate match gauge */}
                  <div className="flex flex-col items-center">
                    <div className="relative" style={{ width: 172, height: 172 }}>
                      <svg width={172} height={172} viewBox="0 0 120 120" className="transform -rotate-90">
                        <defs>
                          <linearGradient id="hiringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#60a5fa" />
                            <stop offset="100%" stopColor="#a78bfa" />
                          </linearGradient>
                        </defs>
                        <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
                        <motion.circle
                          cx="60"
                          cy="60"
                          r="52"
                          fill="none"
                          stroke="url(#hiringGradient)"
                          strokeWidth="10"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          whileInView={{ pathLength: 0.94 }}
                          viewport={{ once: true }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <p className="text-white text-4xl font-black tabular-nums leading-none">94</p>
                        <p className="text-white/50 text-[9px] font-bold uppercase tracking-[0.25em] mt-1">Top Match</p>
                      </div>
                    </div>
                    <span className="mt-5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-sky-400/15 to-indigo-400/15 border border-sky-400/40 text-sky-300 text-[11px] font-bold">
                      Great fit — ready to interview
                    </span>

                    <div className="mt-5 w-full rounded-2xl border border-white/10 bg-white/5 p-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          <Image src="https://i.pravatar.cc/100?img=12" alt="Aarav Singh" width={40} height={40} className="w-10 h-10 rounded-full object-cover border border-white/20" />
                          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-[#1c2a5e]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-white text-xs font-bold truncate">Aarav Singh</p>
                          <p className="text-white/50 text-[10px] truncate">Senior Frontend Developer</p>
                          <p className="flex items-center gap-1 text-sky-300 text-[10px] font-semibold mt-0.5">
                            <FiStar size={9} className="fill-current" />
                            94% match
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => router.push("/signup")}
                          className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white text-[10px] font-bold shadow-lg shadow-blue-500/30 hover:shadow-xl transition-all"
                        >
                          <FiCalendar size={11} />
                          Schedule
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* AI suggestions */}
                  <div className="mt-7">
                    <p className="flex items-center gap-1.5 text-white/50 text-[10px] font-bold uppercase tracking-widest mb-2.5">
                      <FiZap size={11} className="text-sky-300" />
                      AI Suggestions
                    </p>
                    <div className="space-y-2.5">
                      {EMPLOYER_AI_SUGGESTIONS.map((s) => {
                        const Icon = s.icon;
                        return (
                          <div key={s.text} className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 hover:bg-white/10 transition-colors">
                            <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500/30 to-indigo-500/30 border border-blue-400/30 flex items-center justify-center shrink-0">
                              <Icon className="w-3.5 h-3.5 text-sky-200" />
                            </span>
                            <p className="flex-1 min-w-0 text-xs text-white/80 leading-snug">{s.text}</p>
                            <span className={`shrink-0 px-2.5 py-1 rounded-full border text-[10px] font-bold ${s.tagClass}`}>{s.tag}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pipeline progress */}
                  <div className="mt-7">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-white/50 text-[10px] font-bold uppercase tracking-widest">Time to Hire</span>
                      <span className="flex items-center gap-1 text-sky-300 text-[10px] font-bold">
                        <FiTrendingUp size={11} />
                        38% faster
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        initial={{ width: "0%" }}
                        whileInView={{ width: "74%" }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
                        className="h-full rounded-full bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 shadow-[0_0_12px_rgba(129,140,248,0.7)]"
                      />
                    </div>
                    <div className="flex items-center justify-between mt-1.5 text-[9px] text-white/40 font-medium">
                      <span>Post</span>
                      <span>Offer</span>
                    </div>
                  </div>
                </div>
              </div>
            </Tilt3D>
          </Reveal3D>
        </div>
      </div>
    </section>
  );
}
