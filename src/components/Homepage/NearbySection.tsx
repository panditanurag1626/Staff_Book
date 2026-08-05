"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { IconType } from "react-icons";
import { FiArrowRight, FiBriefcase, FiCalendar, FiCompass, FiMail, FiMapPin, FiPhone, FiSearch, FiUsers, FiX } from "react-icons/fi";
import Tilt3D from "./Tilt3D";

gsap.registerPlugin(ScrollTrigger);

const NearbyMap3D = dynamic(() => import("./NearbyMap3D"), { ssr: false });

interface NearbyCandidate {
  id: number;
  name: string;
  role: string;
  distance: string;
  img: string;
  phone: string;
  email: string;
  top: string;
  left: string;
}

const NEARBY_CANDIDATES: NearbyCandidate[] = [
  { id: 1, name: "Priya Mehta", role: "UI/UX Designer", distance: "1.2 km", img: "https://i.pravatar.cc/100?img=47", phone: "+91 98765 43210", email: "priya.mehta@gmail.com", top: "24%", left: "70%" },
  { id: 2, name: "Rahul Verma", role: "Full Stack Developer", distance: "2.4 km", img: "https://i.pravatar.cc/100?img=12", phone: "+91 91234 56789", email: "rahul.verma@gmail.com", top: "52%", left: "84%" },
  { id: 3, name: "Sneha Iyer", role: "HR Executive", distance: "3.1 km", img: "https://i.pravatar.cc/100?img=32", phone: "+91 99887 76655", email: "sneha.iyer@gmail.com", top: "70%", left: "58%" },
  { id: 4, name: "Arjun Nair", role: "Data Analyst", distance: "4.8 km", img: "https://i.pravatar.cc/100?img=68", phone: "+91 90909 80808", email: "arjun.nair@gmail.com", top: "34%", left: "28%" },
  { id: 5, name: "Kavya Rao", role: "Marketing Lead", distance: "5.6 km", img: "https://i.pravatar.cc/100?img=5", phone: "+91 90000 12345", email: "kavya.rao@gmail.com", top: "78%", left: "22%" },
];

const NEARBY_AUDIENCES: { icon: IconType; title: string; desc: string }[] = [
  { icon: FiUsers, title: "Network Nearby", desc: "Connect with verified professionals within your 100 km radius." },
  { icon: FiBriefcase, title: "Job Seekers", desc: "Spot employers hiring around you and apply in a single tap." },
  { icon: FiSearch, title: "Employers", desc: "Find the right candidate near your office — before your competitors." },
];

interface RevealedContact {
  type: "phone" | "email" | "meeting" | "networking";
  value: string;
}

const HUD_ACTIONS: { key: RevealedContact["type"]; label: string; icon: IconType }[] = [
  { key: "phone", label: "Phone", icon: FiPhone },
  { key: "email", label: "Email", icon: FiMail },
  { key: "meeting", label: "Meeting", icon: FiCalendar },
  { key: "networking", label: "Networking", icon: FiUsers },
];

export default function NearbySection() {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);

  const [radius, setRadius] = useState(60);
  const [activeCandidate, setActiveCandidate] = useState<NearbyCandidate | null>(null);
  const [revealed, setRevealed] = useState<RevealedContact | null>(null);

  // Scroll-triggered reveal + scan beam rotation
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({
        scrollTrigger: { trigger: sectionRef.current, start: "top 72%" },
      })
        .fromTo(".nearby-head", { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" })
        .fromTo(".nearby-map-wrap", { opacity: 0, y: 36, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: "power3.out" }, "-=0.4")
        .fromTo(".nearby-bullet", { opacity: 0, x: -26 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.12, ease: "power2.out" }, "-=0.55");

      gsap.to(scanRef.current, { rotation: 360, duration: 12, repeat: -1, ease: "none" });

      gsap.utils.toArray<HTMLElement>(".nearby-marker").forEach((el, i) => {
        gsap.to(el, { y: -6, duration: 1.7, repeat: -1, yoyo: true, ease: "sine.inOut", delay: i * 0.28 });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Radius circle size follows slider
  useEffect(() => {
    if (circleRef.current) {
      const pct = Math.min((radius / 100) * 86 + 8, 94);
      gsap.to(circleRef.current, { width: `${pct}%`, height: `${pct}%`, duration: 0.5, ease: "power2.out" });
    }
  }, [radius]);

  // Hover card pop
  useEffect(() => {
    if (hudRef.current) {
      gsap.fromTo(hudRef.current, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" });
    }
  }, [activeCandidate]);

  const selectCandidate = (c: NearbyCandidate) => {
    setActiveCandidate(c);
    setRevealed(null);
  };

  const handleReveal = (type: RevealedContact["type"]) => {
    if (!activeCandidate) return;
    let value = "";
    if (type === "phone") value = activeCandidate.phone;
    else if (type === "email") value = activeCandidate.email;
    else if (type === "meeting") value = "Schedule a video interview in one tap — unlock on StaffBook.";
    else value = "Network with verified people near you — unlock on StaffBook.";
    setRevealed((prev) => (prev?.type === type ? null : { type, value }));
  };

  return (
    <section id="nearby" ref={sectionRef} className="relative w-full overflow-hidden bg-gradient-to-br from-[#f8f6ff] to-white py-16 md:py-24 min-h-screen flex flex-col justify-center">
      {/* Ambient glows */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full blur-[200px]" style={{ background: "rgba(196, 181, 253, 0.35)" }} />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[180px]" style={{ background: "rgba(216, 180, 254, 0.35)" }} />
      {/* Grid overlay */}
      <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(rgba(79, 70, 229, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(79, 70, 229, 0.2) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16 items-center">
          {/* LEFT — Copy */}
          <div className="text-center lg:text-left">
            <span className="nearby-head inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-4 py-1.5 mb-6">
              <FiCompass className="text-purple-600" size={14} />
              <span className="text-xs font-semibold uppercase tracking-widest text-purple-600">Nearby Hiring</span>
            </span>

            <h2 className="nearby-head text-[28px] sm:text-4xl md:text-[44px] font-bold tracking-tight leading-[1.05] text-[#18192B]">
              Find the right people{" "}
              <span className="bg-gradient-to-r from-purple-700 via-fuchsia-600 to-purple-600 bg-clip-text text-transparent">
                within 100 km
              </span>
            </h2>

            <p className="nearby-head mt-4 text-base text-gray-500 max-w-md mx-auto lg:mx-0 leading-relaxed">
              Open the map, set your radius, and watch verified candidates around you light up. Then reach them directly — phone, email, or message.
            </p>

            <div className="mt-8 text-left max-w-md mx-auto lg:mx-0">
              <p className="nearby-head text-xs font-bold uppercase tracking-widest text-purple-600 mb-4">
                Who is this for?
              </p>
              <ul className="space-y-5">
                {NEARBY_AUDIENCES.map((f) => {
                  const Icon = f.icon;
                  return (
                    <li key={f.title} className="nearby-bullet flex items-start gap-3.5">
                      <span className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-purple-600" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{f.title}</p>
                        <p className="text-[13px] text-gray-500 mt-0.5">{f.desc}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="nearby-head mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button
                onClick={() => router.push("/signup")}
                className="group w-full sm:w-auto px-8 py-3.5 rounded-full font-semibold text-sm text-white bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:from-purple-800 hover:to-fuchsia-700 shadow-lg shadow-purple-500/30 hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
              >
                Join & Explore Nearby
                <FiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>

          {/* RIGHT — Map box */}
          <div className="nearby-map-wrap w-full max-w-xl mx-auto lg:max-w-none">
            <Tilt3D>
              <div className="relative">
                <NearbyMap3D />

                <div className="relative rounded-3xl border border-gray-100 bg-white shadow-[0_0_50px_-20px_rgba(139,92,246,0.4)]">
                  {/* Header */}
                  <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-xs font-bold uppercase tracking-[0.18em] text-purple-600">Live Nearby Scan</span>
                    </div>
                    <span className="text-xs font-medium text-gray-500">
                      {NEARBY_CANDIDATES.length} people in <span className="text-purple-700 font-bold">{radius} km</span>
                    </span>
                  </div>

                  {/* Map area */}
                  <div className="relative h-[360px] sm:h-[420px] overflow-hidden bg-[#eef1fc]">
                    {/* Schematic map */}
                    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden>
                      <defs>
                        <pattern id="nearbyGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                          <circle cx="1.5" cy="1.5" r="1.5" fill="rgba(139,92,246,0.22)" />
                        </pattern>
                      </defs>
                      <rect width="600" height="400" fill="url(#nearbyGrid)" />
                      <path d="M0 90 C 140 70, 300 150, 600 100" stroke="rgba(99,102,241,0.12)" strokeWidth="14" fill="none" />
                      <path d="M0 240 C 160 210, 380 300, 600 260" stroke="rgba(99,102,241,0.10)" strokeWidth="10" fill="none" />
                      <path d="M180 0 C 160 150, 220 260, 180 400" stroke="rgba(99,102,241,0.10)" strokeWidth="10" fill="none" />
                      <path d="M440 0 C 470 140, 400 280, 450 400" stroke="rgba(99,102,241,0.08)" strokeWidth="8" fill="none" />
                      <path d="M0 340 C 200 300, 380 380, 600 320" stroke="rgba(8,145,178,0.14)" strokeWidth="18" fill="none" />
                      <rect x="80" y="120" width="70" height="46" rx="6" fill="rgba(139,92,246,0.16)" />
                      <rect x="330" y="60" width="90" height="56" rx="6" fill="rgba(217,70,239,0.14)" />
                      <rect x="260" y="230" width="80" height="50" rx="6" fill="rgba(6,182,212,0.14)" />
                      <rect x="480" y="200" width="60" height="44" rx="6" fill="rgba(139,92,246,0.16)" />
                      <rect x="90" y="290" width="60" height="40" rx="6" fill="rgba(217,70,239,0.12)" />
                    </svg>

                    {/* Radar scan beam */}
                    <div
                      ref={scanRef}
                      className="absolute left-1/2 top-1/2 w-[140%] aspect-square -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-40 rounded-full"
                      style={{ background: "conic-gradient(from 0deg, rgba(168,85,247,0.18), transparent 60deg, transparent 360deg)" }}
                    />

                    {/* Radius circle */}
                    <div
                      ref={circleRef}
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-purple-400/50 bg-purple-400/10 rounded-full pointer-events-none"
                      style={{ width: "60%", height: "60%", boxShadow: "0 0 40px rgba(168,85,247,0.12), inset 0 0 40px rgba(168,85,247,0.05)" }}
                    />

                    {/* Center point */}
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                      <div className="absolute -inset-10 rounded-full bg-purple-400/20 animate-ping" style={{ animationDuration: "3.5s" }} />
                      <div className="absolute -inset-5 rounded-full bg-purple-400/20 animate-ping" style={{ animationDuration: "2.5s" }} />
                      <div className="relative w-11 h-11 rounded-full bg-white flex items-center justify-center border-2 border-purple-600 shadow-[0_0_24px_rgba(139,92,246,0.35)]">
                        <FiMapPin className="text-purple-600" size={20} />
                      </div>
                      <div className="absolute top-[52px] left-1/2 -translate-x-1/2 bg-white border border-purple-100 shadow-xl px-4 py-2 rounded-2xl flex items-center gap-2.5 whitespace-nowrap">
                        <div className="w-[3px] h-8 bg-gradient-to-b from-purple-400 to-fuchsia-500 rounded-full" />
                        <div className="flex flex-col">
                          <span className="text-sm font-black text-gray-900 leading-none">{radius} KM</span>
                          <span className="text-[8px] font-bold text-gray-500 leading-tight uppercase tracking-[0.2em] mt-0.5">RADIUS</span>
                          <span className="text-[8px] font-bold text-gray-500 leading-[0.8] uppercase tracking-[0.2em]">SCAN</span>
                        </div>
                      </div>
                    </div>

                    {/* Candidate markers */}
                    {NEARBY_CANDIDATES.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onMouseEnter={() => selectCandidate(c)}
                        onFocus={() => selectCandidate(c)}
                        className="nearby-marker absolute z-20 group cursor-pointer"
                        style={{ top: c.top, left: c.left }}
                        aria-label={`Hover to view ${c.name}`}
                      >
                        <div className={`relative w-11 h-11 rounded-full overflow-hidden border-2 transition-all duration-300 group-hover:scale-110 shadow-md ${activeCandidate?.id === c.id ? "border-purple-500 shadow-[0_0_18px_rgba(168,85,247,0.45)]" : "border-white"}`}>
                          <Image src={c.img} alt={c.name} width={44} height={44} className="object-cover w-full h-full" />
                          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-white" />
                        </div>
                        <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 whitespace-nowrap rounded-full bg-white border border-purple-100 px-2 py-0.5 text-[9px] font-semibold text-purple-700 shadow-sm">
                          {c.distance}
                        </span>
                      </button>
                    ))}

                    {/* Hover HUD card */}
                    {activeCandidate && (
                      <div
                        ref={hudRef}
                        className="absolute bottom-3 left-3 right-3 z-30 rounded-2xl bg-white/95 backdrop-blur-xl border border-gray-100 p-3.5 shadow-2xl"
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative shrink-0">
                            <Image src={activeCandidate.img} alt={activeCandidate.name} width={44} height={44} className="w-11 h-11 rounded-full object-cover border border-gray-100" />
                            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-white" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-gray-900 truncate">{activeCandidate.name}</h4>
                              <span className="shrink-0 text-[9px] font-bold uppercase tracking-widest text-purple-700 bg-purple-100 rounded-full px-2 py-0.5">
                                {activeCandidate.distance}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 truncate">{activeCandidate.role}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveCandidate(null)}
                            className="shrink-0 w-7 h-7 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                            aria-label="Close"
                          >
                            <FiX size={14} />
                          </button>
                        </div>

                        {revealed ? (
                          <div className="mt-3 rounded-xl bg-purple-50 border border-purple-100 px-3.5 py-2.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-gray-800 truncate">
                              {revealed.value}
                            </span>
                            <button
                              type="button"
                              onClick={() => setRevealed(null)}
                              className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-purple-600 hover:text-purple-800 transition-colors"
                            >
                              Done
                            </button>
                          </div>
                        ) : (
                          <div className="mt-3 grid grid-cols-4 gap-1.5">
                            {HUD_ACTIONS.map((action) => {
                              const Icon = action.icon;
                              const isPrimary = action.key === "phone" || action.key === "email";
                              return (
                                <button
                                  key={action.key}
                                  type="button"
                                  onClick={() => handleReveal(action.key)}
                                  className="group flex flex-col items-center gap-1 min-w-0"
                                  aria-label={action.label}
                                >
                                  <span className={`p-[1.5px] rounded-full transition-all duration-300 group-hover:scale-105 shadow-sm ${
                                    isPrimary
                                      ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-purple-500/30"
                                      : "bg-gray-300 group-hover:bg-gradient-to-r group-hover:from-purple-600 group-hover:to-indigo-600"
                                  }`}>
                                    <span className={`w-10 h-10 rounded-full bg-white flex items-center justify-center transition-colors ${
                                      isPrimary ? "text-purple-600" : "text-gray-700"
                                    }`}>
                                      <Icon size={16} />
                                    </span>
                                  </span>
                                  <span className={`text-[9px] font-bold uppercase tracking-normal text-center whitespace-nowrap ${
                                    isPrimary ? "text-purple-600" : "text-gray-700"
                                  }`}>
                                    {action.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Range slider */}
                  <div className="px-5 py-4 border-t border-gray-100">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-semibold uppercase tracking-widest text-gray-500">Search Radius</span>
                      <span className="text-xs font-black text-white bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full px-3 py-1 shadow-md shadow-purple-500/30">
                        {radius} km
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={100}
                      step={1}
                      value={radius}
                      onChange={(e) => setRadius(Number(e.target.value))}
                      className="w-full h-1.5 appearance-none rounded-full cursor-pointer accent-purple-500"
                      style={{
                        background: `linear-gradient(to right, #a78bfa 0%, #e879f9 ${((radius - 1) / 99) * 100}%, #e5e7eb ${((radius - 1) / 99) * 100}%, #e5e7eb 100%)`,
                      }}
                    />
                    <div className="flex justify-between mt-2">
                      <span className="text-[10px] font-medium text-gray-400">1 km</span>
                      <span className="text-[10px] font-medium text-gray-400">100 km</span>
                    </div>
                  </div>
                </div>
              </div>
            </Tilt3D>
          </div>
        </div>
      </div>
    </section>
  );
}
