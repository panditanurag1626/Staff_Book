'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  FiZap, FiArrowRight, FiTarget, FiEye, FiUsers,
  FiMessageCircle,
  FiCpu, FiHeart, FiStar, FiShield, FiTrendingUp,
  FiCheck, FiCompass, FiMapPin
} from 'react-icons/fi'
import type { IconType } from 'react-icons'

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); observer.unobserve(el) } },
      { threshold }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])
  return [ref, inView] as const
}

function FadeUp({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const [ref, inView] = useInView()
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

function ValueCard({ icon: Icon, title, description, delay }: { icon: IconType; title: string; description: string; delay: number }) {
  return (
    <FadeUp delay={delay}>
      <div className="group relative">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 to-indigo-600/5 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500" />
        <div className="relative bg-white border border-purple-100/50 rounded-2xl p-5 hover:shadow-lg hover:shadow-purple-500/5 transition-all duration-300 hover:-translate-y-1 h-full">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center mb-3 shadow-md shadow-purple-500/20">
            <Icon className="w-4 h-4 text-white" />
          </div>
          <h3 className="text-base font-bold text-gray-900 mb-1.5">{title}</h3>
          <p className="text-xs text-gray-500 leading-relaxed">{description}</p>
        </div>
      </div>
    </FadeUp>
  )
}

export default function AboutPage() {
  const values: { icon: IconType; title: string; description: string }[] = [
    { icon: FiZap, title: 'Innovation', description: 'We push boundaries with AI-driven recruitment technology, constantly evolving to make hiring smarter, faster, and more intuitive for everyone.' },
    { icon: FiShield, title: 'Trust', description: 'Trust is our foundation. We ensure transparent, secure interactions between job seekers and employers, building lasting professional relationships.' },
    { icon: FiEye, title: 'Transparency', description: 'Honest communication, clear processes, and no hidden agendas. We believe in open dialogue between candidates and recruiters.' },
    { icon: FiTrendingUp, title: 'Growth', description: 'We empower professionals to advance their careers and help businesses grow by connecting them with the right talent at the right time.' },
    { icon: FiHeart, title: 'Diversity', description: 'We champion inclusive hiring practices, creating equal opportunities for talents from all backgrounds, cultures, and experiences.' },
    { icon: FiStar, title: 'Excellence', description: 'We strive for excellence in every interaction, delivering premium experiences that exceed expectations for both employers and job seekers.' },
  ]

  const team = [
    { name: 'Amit Verma', role: 'Founder & CEO', avatar: 'https://i.pravatar.cc/100?img=11' },
    { name: 'Neha Gupta', role: 'Chief Technology Officer', avatar: 'https://i.pravatar.cc/100?img=47' },
    { name: 'Rohan Desai', role: 'VP of Product', avatar: 'https://i.pravatar.cc/100?img=12' },
    { name: 'Sneha Reddy', role: 'Head of Design', avatar: 'https://i.pravatar.cc/100?img=32' },
    { name: 'Arjun Nair', role: 'Chief Marketing Officer', avatar: 'https://i.pravatar.cc/100?img=68' },
    { name: 'Priya Mehta', role: 'Head of Operations', avatar: 'https://i.pravatar.cc/100?img=45' },
  ]

  return (
    <div className="min-h-screen bg-[#f3f2ed]">
      {/* ===== 1. Hero Section ===== */}
      <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div className="absolute inset-0 bg-gradient-to-br from-[#ede9fe] via-[#ddd6fe] to-[#c4b5fd]" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[180px]" style={{ background: "rgba(167, 139, 250, 0.25)" }} />
        <div className="absolute -bottom-24 -left-24 w-[400px] h-[400px] rounded-full blur-[160px]" style={{ background: "rgba(196, 181, 253, 0.35)" }} />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="text-center max-w-4xl mx-auto">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/50 backdrop-blur-sm border border-purple-200/50 text-purple-700 text-xs font-medium mb-5">
                <FiZap className="w-3 h-3" />
                India&apos;s First AI-Powered Recruitment Platform
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#18192B] leading-[1.05] tracking-tight">
                Revolutionizing the Way{' '}
                <span className="bg-gradient-to-r from-purple-700 via-fuchsia-600 to-purple-600 bg-clip-text text-transparent">
                  India Hires
                </span>
              </h1>
              <p className="mt-5 text-sm sm:text-base md:text-lg text-[#18192B]/70 max-w-2xl mx-auto leading-relaxed">
                Staff Book is a premium AI-powered recruitment, hiring, professional networking, and career platform
                that connects employers, recruiters, and job seekers through innovative technology and real-time communication.
              </p>
              <div className="mt-8 flex flex-wrap gap-3 justify-center">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:from-purple-800 hover:to-fuchsia-700 shadow-lg shadow-purple-500/30 transition-all duration-300 hover:-translate-y-0.5"
                >
                  Get Started Free
                  <FiArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="#team"
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-sm font-semibold text-[#18192B] bg-white/80 border border-white/70 backdrop-blur-sm hover:bg-white hover:shadow-md transition-all duration-300"
                >
                  <FiUsers className="w-3.5 h-3.5" />
                  Meet the Team
                </Link>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ===== 2. Our Mission ===== */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <FadeUp>
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/80 text-purple-700 text-xs font-semibold uppercase tracking-wider mb-4">
                  <FiTarget className="w-2.5 h-2.5" />
                  Our Mission
                </div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                  Empowering Every Professional to{' '}
                  <span className="bg-gradient-to-r from-purple-700 via-fuchsia-600 to-purple-600 bg-clip-text text-transparent">
                    Find Their Purpose
                  </span>
                </h2>
                <p className="mt-3 text-sm sm:text-base text-gray-500 leading-relaxed">
                  At Staff Book, we are on a mission to democratize access to career opportunities and
                  transform how people connect with their dream jobs. We believe that finding the right
                  job should not be a challenge — it should be a journey of discovery powered by
                  intelligence, empathy, and innovation.
                </p>
                <p className="mt-3 text-sm sm:text-base text-gray-500 leading-relaxed">
                  We leverage cutting-edge AI technology to bridge the gap between talented professionals
                  and forward-thinking employers, creating a seamless ecosystem where careers flourish
                  and businesses thrive.
                </p>
              </div>
            </FadeUp>
            <FadeUp delay={200}>
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-indigo-500/10 rounded-3xl blur-3xl" />
                <div className="relative bg-white/80 backdrop-blur-sm border border-purple-100/50 rounded-3xl p-6 shadow-lg">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center flex-shrink-0">
                      <FiUsers className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-900">500K+ Professionals</p>
                      <p className="text-xs text-gray-500">Connected and growing daily</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {[
                      'AI-powered job matching for precision results',
                      'Real-time chat with recruiters for faster hiring',
                      'Hyperlocal job discovery for nearby opportunities',
                      'ATS-friendly resume builder for career growth',
                    ].map((item, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <FiCheck className="w-3 h-3 text-green-600" />
                        </div>
                        <span className="text-sm text-gray-600">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ===== 3. Our Vision ===== */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-purple-50/50 via-indigo-50/30 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <FadeUp>
              <div className="relative order-2 md:order-1">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-3xl blur-3xl" />
                <div className="relative bg-white/80 backdrop-blur-sm border border-purple-100/50 rounded-3xl p-6 shadow-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <FiCompass className="w-5 h-5 text-purple-600" />
                    <h3 className="text-base font-bold text-gray-900">Our North Star</h3>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed italic">
                    &ldquo;To become the world&apos;s most trusted AI-powered career ecosystem, where every
                    professional finds their true potential and every organization discovers their
                    perfect talent match.&rdquo;
                  </p>
                </div>
              </div>
            </FadeUp>
            <FadeUp delay={200}>
              <div className="order-1 md:order-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuchsia-100/80 text-fuchsia-700 text-xs font-semibold uppercase tracking-wider mb-4">
                  <FiEye className="w-2.5 h-2.5" />
                  Our Vision
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
                  Shaping the Future of{' '}
                  <span className="bg-gradient-to-r from-purple-700 via-fuchsia-600 to-purple-600 bg-clip-text text-transparent">
                    Work and Connection
                  </span>
                </h2>
                <p className="mt-3 text-sm sm:text-base text-gray-500 leading-relaxed">
                  We envision a world where geographical boundaries and traditional hiring barriers no longer
                  limit professional growth. A future where AI empowers every individual to find work that
                  aligns with their skills, passions, and lifestyle.
                </p>
                <p className="mt-3 text-sm sm:text-base text-gray-500 leading-relaxed">
                  Our vision extends beyond job matching — we are building a comprehensive professional
                  ecosystem that nurtures careers from the first resume to executive leadership,
                  fostering lifelong learning, networking, and growth.
                </p>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ===== 5. Why Choose Staff Book ===== */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-purple-50/50 via-indigo-50/30 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-100/80 text-purple-700 text-[10px] font-semibold uppercase tracking-wider mb-3">
                <FiStar className="w-2.5 h-2.5" />
                Why Choose Staff Book
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Built Different. Built Better.</h2>
              <p className="mt-2 text-sm text-gray-500 max-w-2xl mx-auto">
                We are not just another job portal. Here is what makes us the preferred choice for millions.
              </p>
            </div>
          </FadeUp>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: FiCpu, title: 'AI-First Approach', description: 'Our intelligent algorithms learn from every interaction, delivering increasingly accurate matches over time.' },
              { icon: FiMessageCircle, title: 'Real-Time Communication', description: 'Chat directly with recruiters and candidates instantly. No more waiting for email responses.' },
              { icon: FiMapPin, title: 'Hyperlocal Discovery', description: 'Find jobs and candidates near you with our location-based search and mapping technology.' },
              { icon: FiShield, title: 'Verified Profiles', description: 'Every profile is verified to ensure authentic interactions and build trust in the community.' },
              { icon: FiTrendingUp, title: 'Data-Driven Insights', description: 'Get powerful analytics on your profile performance, application status, and market trends.' },
              { icon: FiHeart, title: 'Community Focused', description: 'We are building more than a platform — we are fostering a community of growth and opportunity.' },
            ].map((item, i) => (
              <FadeUp key={i} delay={i * 100}>
                <div className="bg-white border border-purple-100/50 rounded-xl p-4 hover:shadow-lg hover:shadow-purple-500/5 transition-all duration-300 hover:-translate-y-0.5 h-full">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center mb-2">
                    <item.icon className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 mb-1">{item.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{item.description}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 7. Core Values ===== */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-purple-50/50 via-indigo-50/30 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-100/80 text-purple-700 text-[10px] font-semibold uppercase tracking-wider mb-3">
                <FiHeart className="w-2.5 h-2.5" />
                Core Values
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">What We Stand For</h2>
              <p className="mt-2 text-sm text-gray-500 max-w-2xl mx-auto">
                Our values guide every decision, feature, and interaction on our platform.
              </p>
            </div>
          </FadeUp>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {values.map((v, i) => (
              <ValueCard key={i} {...v} delay={i * 100} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== 10. Team Section ===== */}
      <section id="team" className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-100/80 text-purple-700 text-[10px] font-semibold uppercase tracking-wider mb-3">
                <FiUsers className="w-2.5 h-2.5" />
                Leadership Team
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Meet the People Behind Staff Book</h2>
              <p className="mt-2 text-sm text-gray-500 max-w-2xl mx-auto">
                A passionate team dedicated to transforming India&apos;s recruitment landscape.
              </p>
            </div>
          </FadeUp>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {team.map((member, i) => (
              <FadeUp key={i} delay={i * 100}>
                <div className="group bg-white border border-purple-100/50 rounded-2xl p-5 text-center hover:shadow-lg hover:shadow-purple-500/5 transition-all duration-300 hover:-translate-y-1">
                  <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-br from-purple-500 to-fuchsia-500 mx-auto mb-3 group-hover:scale-105 transition-transform duration-300">
                    <Image
                      src={member.avatar}
                      alt={member.name}
                      width={64}
                      height={64}
                      className="w-full h-full rounded-full object-cover border-2 border-white"
                    />
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 group-hover:text-purple-600 transition-colors">{member.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{member.role}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 13. CTA ===== */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#a5b4fc] via-[#d8b4fe] to-[#a5b4fc] p-6 sm:p-10 lg:p-14 text-center">
              <div className="absolute top-0 -right-20 w-72 h-72 bg-white/40 rounded-full blur-3xl" />
              <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-white/30 rounded-full blur-3xl" />
              <div className="relative">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#18192B] leading-tight">
                  Ready to Transform Your Career?
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#18192B]/70 max-w-2xl mx-auto">
                  Join millions of professionals and thousands of employers who trust Staff Book for their hiring and career needs.
                </p>
                <div className="mt-6 flex flex-wrap gap-3 justify-center">
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700 shadow-lg shadow-purple-500/30 transition-all duration-300 hover:-translate-y-0.5"
                  >
                    Get Started Free
                    <FiArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/premium-services"
                    className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full text-sm font-semibold text-[#18192B] bg-white/80 border border-white/70 backdrop-blur-sm hover:bg-white transition-all duration-300"
                  >
                    View Plans
                  </Link>
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

    </div>
  )
}
