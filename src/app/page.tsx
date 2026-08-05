"use client";

import { motion, useInView } from "framer-motion";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import {
  FiArrowRight, FiPlay, FiSearch, FiMessageCircle, FiUsers,
  FiMapPin, FiShield, FiStar, FiZap, FiCheck, FiBriefcase,
  FiVideo, FiClock, FiHeart, FiChevronDown,
} from "react-icons/fi";
import Tilt3D from "../components/Homepage/Tilt3D";
import Reveal3D from "../components/Homepage/Reveal3D";

const Hero3D = dynamic(() => import("../components/Homepage/Hero3D"), { ssr: false });

const POPULAR_SEARCHES = [
  "Frontend Developer", "Data Analyst", "Digital Marketing", "HR Executive",
  "Backend Developer", "Sales Executive", "UI/UX Designer", "Accountant",
  "Customer Support", "Content Writer", "Business Analyst", "Graphic Designer",
];

const SEEKER_FEATURES = [
  "AI Resume & Profile Builder",
  "Nearby job alerts by radius",
  "Direct chat with recruiters",
  "Built-in video interviews",
  "Networking, reels & stories",
];

const EMPLOYER_FEATURES = [
  "Post jobs & reach nearby talent",
  "Live chat with candidates",
  "Schedule & host video interviews",
  "Manually verified profiles",
  "Track applications in one dashboard",
];

const FAQS = [
  {
    q: "Is StaffBook free to use?",
    a: "Yes. Creating a profile, browsing jobs, and connecting with recruiters is completely free. Premium plans add extra reach, contacts, and ATS resume tools when you need them.",
  },
  {
    q: "How does AI matching work?",
    a: "Our AI reads your skills, experience, and location, then recommends jobs and candidates that actually fit. The more complete your profile, the better your matches.",
  },
  {
    q: "How do I get a video interview?",
    a: "Recruiters and seekers can schedule meetings and join built-in video calls right from the platform — no third-party tools or extra sign-ups needed.",
  },
  {
    q: "Is my data safe?",
    a: "Every recruiter and company is manually verified. We keep your profile private until you choose to share it, and never sell your data.",
  },
  {
    q: "Can employers hire for free?",
    a: "Yes. Posting jobs and chatting with candidates is free. Paid plans unlock bulk hiring, more contacts, and premium visibility.",
  },
];

function CountUp({ end, suffix = "", duration = 2000 }: { end: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let startTime: number;
    let raf: number;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isInView, end, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
}

export default function RootPage() {
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-[#0D001A]">
      {/* ===== HERO ===== */}
      <section className="relative min-h-screen flex items-center bg-gradient-to-br from-[#ede9fe] via-[#ddd6fe] to-[#c4b5fd]">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full blur-[200px]" style={{ background: "rgba(167, 139, 250, 0.25)" }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[180px]" style={{ background: "rgba(196, 181, 253, 0.2)" }} />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        <Hero3D />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 lg:pt-24 pb-20">
          <div className="flex flex-col lg:flex-row items-center gap-14 lg:gap-20">
            {/* Left: Text + CTA */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="flex-1 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 bg-white/50 backdrop-blur-sm border border-purple-200/50 rounded-full px-4 py-1.5 mb-6">
                <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                <span className="text-xs font-semibold uppercase tracking-wider text-purple-700">India's First AI-Powered Job Portal</span>
              </div>

              <h1 className="font-['Inter_Tight',system-ui,sans-serif] font-bold leading-[1.02] tracking-[-0.03em] text-[#1a0033]">
                <span className="text-[clamp(2rem,6vw,3.5rem)] block">Find the job that</span>
                <span className="text-[clamp(2rem,6vw,3.5rem)] bg-gradient-to-r from-purple-700 via-fuchsia-600 to-purple-600 text-transparent bg-clip-text">fits your life</span>
                <span className="text-[clamp(1.4rem,4vw,2.4rem)] block text-[#2d0a4e]/80 mt-2 font-semibold">real opportunities near you</span>
              </h1>

              <p className="text-base md:text-lg text-[#2d0a4e]/70 mt-5 max-w-md mx-auto lg:mx-0 leading-relaxed">
                StaffBook connects job seekers and recruiters directly — no middlemen, no spam. AI matching, live chat, and nearby hiring in one app.
              </p>

              {/* Quick search bar mock */}
              <div className="hidden sm:flex items-center gap-2 bg-white/70 backdrop-blur-sm border border-purple-200/60 rounded-full px-4 py-2.5 mt-7 max-w-md mx-auto lg:mx-0 shadow-sm">
                <FiSearch className="w-4 h-4 text-purple-400" />
                <input
                  readOnly
                  placeholder="Search jobs, skills, companies..."
                  className="flex-1 bg-transparent outline-none text-sm text-[#1a0033] placeholder-[#7a4fb0]/50 cursor-default"
                />
                <span className="text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-purple-500 rounded-full px-4 py-1.5">Search</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mt-8">
                <button
                  onClick={() => router.push("/signup")}
                  className="group w-full sm:w-auto px-8 py-3.5 rounded-full font-semibold text-sm text-white bg-gradient-to-r from-purple-700 to-purple-600 hover:from-purple-800 hover:to-purple-700 shadow-lg shadow-purple-300/40 hover:shadow-xl hover:shadow-purple-300/50 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  Get Started Free <FiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
                </button>
                <button
                  onClick={() => router.push("/signin")}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-full font-semibold text-sm text-purple-800 bg-white/70 backdrop-blur-sm border border-purple-200/60 hover:bg-white hover:border-purple-300 shadow-sm transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <FiPlay className="w-4 h-4" /> Sign In
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 mt-10">
                <div className="flex items-center -space-x-2">
                  {[
                    "https://i.pravatar.cc/100?img=32",
                    "https://i.pravatar.cc/100?img=47",
                    "https://i.pravatar.cc/100?img=12",
                    "https://i.pravatar.cc/100?img=68",
                  ].map((src, i) => (
                    <Image
                      key={i}
                      src={src}
                      alt="User avatar"
                      width={32}
                      height={32}
                      className="w-8 h-8 rounded-full border-2 border-white object-cover"
                    />
                  ))}
                  <div className="w-8 h-8 rounded-full border-2 border-white bg-gradient-to-br from-fuchsia-200 to-purple-300 flex items-center justify-center text-[10px] font-bold text-purple-700">+</div>
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-1 justify-center sm:justify-start">
                    {[...Array(5)].map((_, i) => <FiStar key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />)}
                  </div>
                  <span className="text-xs text-purple-600/60 font-medium">Trusted by thousands of job seekers & employers</span>
                </div>
              </div>
            </motion.div>

            {/* Right: Phone mockup */}
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: "easeOut", delay: 0.2 }}
              className="relative w-[240px] h-[490px] sm:w-[280px] sm:h-[570px] flex-shrink-0"
            >
              <Tilt3D className="relative w-full h-full">
                {/* Glow behind phone */}
                <div className="absolute inset-0 bg-gradient-to-b from-purple-500/30 to-blue-500/30 rounded-[3.5rem] blur-2xl" />

                {/* Phone frame */}
                <div className="relative w-full h-full bg-white rounded-[3.5rem] border-[4px] border-gray-200 shadow-2xl overflow-hidden flex flex-col">
                <div className="relative h-7 flex items-center justify-center bg-white">
                  <div className="w-24 h-1.5 bg-gray-300 rounded-full" />
                </div>
                <div className="flex-1 relative bg-black">
                  <video
                    className="w-full h-full object-cover"
                    autoPlay
                    muted
                    loop
                    playsInline
                    src="/Videos/staffbook.mp4"
                  />
                </div>
                <div className="h-1.5 flex items-center justify-center bg-white">
                  <div className="w-28 h-1 bg-gray-200 rounded-full" />
                </div>
              </div>

              {/* Floating: New job match */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -left-8 sm:-left-16 lg:-left-20 top-8 hidden sm:flex items-center gap-2.5 bg-white/90 backdrop-blur-sm border border-purple-100 rounded-2xl px-3.5 py-2.5 shadow-xl shadow-purple-300/20"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center">
                  <FiBriefcase className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-[#1a0033] leading-tight">New Job Match</p>
                  <p className="text-[10px] text-gray-500 leading-tight">Frontend Developer · 2 km away</p>
                </div>
              </motion.div>

              {/* Floating: Recruiter chat */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
                className="absolute -left-6 sm:-left-12 lg:-left-16 bottom-10 hidden sm:flex items-center gap-2.5 bg-white/90 backdrop-blur-sm border border-purple-100 rounded-2xl px-3.5 py-2.5 shadow-xl shadow-purple-300/20"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center">
                  <FiMessageCircle className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-[#1a0033] leading-tight">Recruiter Message</p>
                  <p className="text-[10px] text-gray-500 leading-tight">"Can we schedule an interview?"</p>
                </div>
              </motion.div>
              </Tilt3D>
            </motion.div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent pointer-events-none z-20" />
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 1 }} className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 hidden sm:block">
          <div className="w-6 h-10 rounded-full border-2 border-purple-300/40 flex items-start justify-center p-1">
            <motion.div animate={{ y: [0, 12, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }} className="w-1.5 h-1.5 rounded-full bg-purple-400" />
          </div>
        </motion.div>
      </section>

      {/* ===== STATS BAR ===== */}
      <section className="w-full bg-white py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {[
              { end: 10, suffix: "K+", label: "Active Jobs" },
              { end: 50, suffix: "K+", label: "Professionals" },
              { end: 2, suffix: "K+", label: "Companies" },
              { end: 94, suffix: "%", label: "Satisfaction" },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 60, rotateX: 45, scale: 0.8 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.7, ease: "easeOut" }}
                style={{ transformPerspective: 800 }}
                className="text-center"
              >
                <p className="text-2xl md:text-4xl font-bold bg-gradient-to-r from-purple-700 to-fuchsia-600 bg-clip-text text-transparent">
                  <CountUp end={s.end} suffix={s.suffix} />
                </p>
                <p className="text-sm text-gray-400 mt-1">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== POPULAR SEARCHES MARQUEE ===== */}
      <section className="w-full bg-white py-4 md:py-6 overflow-hidden relative">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-gray-400 mb-6">
          Popular on StaffBook right now
        </p>
        <motion.div
          className="flex w-max"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        >
          {[0, 1].map((half) => (
            <div key={half} className="flex gap-3 pr-3" aria-hidden={half === 1}>
              {POPULAR_SEARCHES.map((s, i) => (
                <span key={i} className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-purple-50 border border-purple-100 text-sm font-medium text-purple-700 whitespace-nowrap hover:scale-110 hover:-rotate-2 hover:shadow-md hover:border-purple-300 transition-all duration-300 cursor-default">
                  <FiSearch className="w-3.5 h-3.5 text-purple-400" />
                  {s}
                </span>
              ))}
            </div>
          ))}
        </motion.div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 md:w-24 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 md:w-24 bg-gradient-to-l from-white to-transparent" />
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="w-full bg-white py-16 md:py-24 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full blur-[160px]" style={{ background: "rgba(196, 181, 253, 0.25)" }} />
        <div className="absolute bottom-0 left-0 w-[350px] h-[350px] rounded-full blur-[140px]" style={{ background: "rgba(186, 230, 253, 0.35)" }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal3D className="text-center mb-14 md:mb-16">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-purple-600 bg-purple-50 px-4 py-1.5 rounded-full mb-4">How It Works</span>
            <h2 className="text-[24px] sm:text-[30px] md:text-[36px] font-medium text-[#101022]">
              From profile to offer in <span className="bg-gradient-to-r from-purple-600 to-indigo-500 text-transparent bg-clip-text">3 simple steps</span>
            </h2>
            <p className="text-base md:text-lg text-gray-500 mt-3">Everything you need to land your next job — no guesswork.</p>
          </Reveal3D>

          <div className="relative max-w-5xl mx-auto">
            {/* Desktop connector line */}
            <div className="absolute hidden md:block top-[30px] left-[16%] right-[16%] border-t-2 border-dashed border-purple-200" />
            {/* Mobile connector line */}
            <div className="absolute md:hidden top-[30px] bottom-[30px] left-[30px] border-l-2 border-dashed border-purple-200" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-6 relative">
              {[
                {
                  num: "01", title: "Create Profile", desc: "Sign up free and build your profile with your skills, experience, and preferences in just 5 minutes.",
                  icon: FiUsers,
                },
                {
                  num: "02", title: "Discover & Connect", desc: "Browse nearby jobs, connect with recruiters via chat, and grow your professional network.",
                  icon: FiMessageCircle,
                },
                {
                  num: "03", title: "Get Hired", desc: "Attend video interviews, negotiate offers, and land the role you deserve — all on StaffBook.",
                  icon: FiVideo,
                },
              ].map((step, i) => {
                const Icon = step.icon;
                return (
                  <motion.div key={step.num} initial={{ opacity: 0, y: 60, rotateX: 40, scale: 0.9 }} whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.15, duration: 0.7, ease: "easeOut" }} style={{ transformPerspective: 800 }} className="relative">
                    <Tilt3D className="flex md:flex-col items-start md:items-center gap-5 md:gap-6 text-left md:text-center">
                      <div className="relative z-10 shrink-0">
                        <div className="w-[60px] h-[60px] rounded-full bg-white border-2 border-purple-100 shadow-lg shadow-purple-100 flex items-center justify-center transition-transform duration-300 hover:scale-110">
                          <Icon className="w-6 h-6 text-purple-600" />
                        </div>
                        <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white text-[10px] font-bold shadow-md">
                          {step.num}
                        </span>
                      </div>
                      <div className="md:pt-2">
                        <h3 className="text-lg font-bold text-[#101022]">{step.title}</h3>
                        <p className="text-sm text-gray-500 leading-relaxed mt-2 md:max-w-xs">{step.desc}</p>
                      </div>
                    </Tilt3D>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ===== FOR SEEKERS & EMPLOYERS ===== */}
      <section className="w-full bg-gradient-to-br from-[#f8f6ff] to-white py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal3D className="text-center mb-14">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-purple-600 bg-purple-50 px-4 py-1.5 rounded-full mb-4">Built For Everyone</span>
            <h2 className="text-[24px] sm:text-[30px] md:text-[36px] font-medium text-[#101022]">
              One platform, <span className="bg-gradient-to-r from-purple-600 to-indigo-500 text-transparent bg-clip-text">two sides of hiring</span>
            </h2>
          </Reveal3D>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {[
              {
                badge: "For Job Seekers",
                title: "Find work closer to home",
                desc: "Discover nearby roles, showcase your skills, and get hired faster with tools made just for you.",
                features: SEEKER_FEATURES,
                btn: "Join as a Seeker",
                gradient: "from-purple-600 to-fuchsia-600",
                icon: FiUsers,
              },
              {
                badge: "For Employers",
                title: "Hire verified talent",
                desc: "Post jobs, chat with candidates, and conduct video interviews — all from one dashboard.",
                features: EMPLOYER_FEATURES,
                btn: "Post a Job Free",
                gradient: "from-blue-600 to-cyan-600",
                icon: FiBriefcase,
              },
            ].map((aud, i) => {
              const Icon = aud.icon;
              return (
                <motion.div key={aud.badge} initial={{ opacity: 0, y: 60, rotateX: 35, scale: 0.9 }} whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.15, duration: 0.7, ease: "easeOut" }} style={{ transformPerspective: 900 }} className="h-full">
                  <Tilt3D className="h-full flex flex-col p-8 rounded-3xl bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center gap-3 mb-5">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${aud.gradient} flex items-center justify-center shadow-md`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-widest text-purple-600">{aud.badge}</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#101022] mb-2">{aud.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed mb-6">{aud.desc}</p>
                  <ul className="space-y-3 mb-8 flex-1">
                    {aud.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-sm text-gray-600">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                          <FiCheck className="w-3 h-3 text-emerald-600" />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => router.push("/signup")}
                    className={`w-full py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r ${aud.gradient} hover:opacity-90 transition-opacity shadow-md`}
                  >
                    {aud.btn}
                  </button>
                  </Tilt3D>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="w-full bg-gradient-to-br from-[#f8f6ff] to-white py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal3D className="text-center mb-14">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-purple-600 bg-purple-50 px-4 py-1.5 rounded-full mb-4">Features</span>
            <h2 className="text-[24px] sm:text-[30px] md:text-[36px] font-medium text-[#101022]">
              Everything you need in <span className="bg-gradient-to-r from-purple-600 to-indigo-500 text-transparent bg-clip-text">one place</span>
            </h2>
            <p className="text-base md:text-lg text-gray-500 mt-3 max-w-2xl mx-auto">Modern tools designed to make job hunting and hiring effortless.</p>
          </Reveal3D>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { icon: FiMapPin, title: "Local Jobs First", desc: "See opportunities within your commute radius. No more wasting time on jobs too far away.", gradient: "from-blue-500 to-cyan-500" },
              { icon: FiMessageCircle, title: "Talk Directly", desc: "Chat with recruiters in real-time. No applications getting lost — just real conversations.", gradient: "from-purple-500 to-fuchsia-500" },
              { icon: FiUsers, title: "Build Your Network", desc: "Connect with professionals, share updates, and grow your community within your industry.", gradient: "from-violet-500 to-purple-500" },
              { icon: FiZap, title: "AI-Powered Matching", desc: "Smart recommendations based on your skills, experience, and what you're looking for.", gradient: "from-amber-500 to-orange-500" },
              { icon: FiShield, title: "Verified & Safe", desc: "Every recruiter and company is manually verified. Zero fake listings, zero spam.", gradient: "from-emerald-500 to-teal-500" },
              { icon: FiClock, title: "Online Availability", desc: "Show when you are free and find ready-to-connect people around you instantly.", gradient: "from-indigo-500 to-purple-500" },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div key={item.title} initial={{ opacity: 0, y: 50, rotateX: 35, scale: 0.9 }} whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.7, ease: "easeOut" }} style={{ transformPerspective: 800 }} className="h-full">
                  <Tilt3D className="group h-full flex items-start gap-4 p-5 rounded-2xl bg-white border border-gray-100 hover:border-purple-200 hover:shadow-lg transition-all duration-300">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.gradient} flex items-center justify-center shrink-0 shadow-md`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#101022] mb-1">{item.title}</h3>
                      <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                    </div>
                  </Tilt3D>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="w-full bg-white py-16 md:py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal3D className="text-center mb-12">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-purple-600 bg-purple-50 px-4 py-1.5 rounded-full mb-4">FAQs</span>
            <h2 className="text-[24px] sm:text-[30px] md:text-[36px] font-medium text-[#101022]">Questions? We've got answers</h2>
          </Reveal3D>
          <div className="space-y-4">
            {FAQS.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 40, rotateX: 30, scale: 0.95 }} whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05, duration: 0.6, ease: "easeOut" }} style={{ transformPerspective: 800 }} className="rounded-2xl border border-gray-100 bg-[#f8f6ff]/60 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="text-[15px] font-semibold text-[#101022]">{f.q}</span>
                  <span className={`shrink-0 w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center transition-transform duration-300 ${openFaq === i ? "rotate-180" : ""}`}>
                    <FiChevronDown className="w-4 h-4 text-purple-600" />
                  </span>
                </button>
                <div className={`grid transition-all duration-300 ${openFaq === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <p className="px-6 pb-5 text-sm text-gray-500 leading-relaxed">{f.a}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="w-full bg-gradient-to-br from-[#a5b4fc] via-[#d8b4fe] to-[#a5b4fc] py-12 md:py-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[200px]" style={{ background: "rgba(255,255,255,0.35)" }} />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full blur-[180px]" style={{ background: "rgba(167, 139, 250, 0.3)" }} />
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 60, rotateX: 25, scale: 0.9 }} whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: "easeOut" }} style={{ transformPerspective: 900 }}>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-purple-500/30 mb-6">
              <FiHeart className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#18192B] leading-tight">Ready to take the next step?</h2>
            <p className="text-[#18192B]/60 mt-4 text-base sm:text-lg max-w-lg mx-auto">Join StaffBook today and find opportunities that match your skills, location, and ambitions.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
              <button
                onClick={() => router.push("/signup")}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full font-semibold text-sm text-white bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700 shadow-lg shadow-purple-500/30 hover:shadow-xl transition-all"
              >
                Create Your Free Account
              </button>
              <button
                onClick={() => router.push("/signin")}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full font-semibold text-sm text-[#18192B] bg-white/80 border border-white/70 backdrop-blur-sm hover:bg-white transition-all"
              >
                Sign In
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
