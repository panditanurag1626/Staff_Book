"use client";
import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import MessageWidget from "@/components/shared/MessageWidget";
import MobileBottomNav from "@/components/MobileBottomNav";

// Reads useSearchParams() — must be inside a <Suspense> boundary for pages
// that are statically prerendered (e.g. 404, legal pages).
function LayoutChrome() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isMeetingPage = pathname?.startsWith("/meeting");
  const isLandingPage = pathname === "/" || pathname === "/home";
  const resumeTab = searchParams.get("resumeTab");
  const isResumeBuilder = pathname?.startsWith("/profile/jobs") && (resumeTab === "builder" || resumeTab === "uploadBuilder" || resumeTab === "ats");

  if (isMeetingPage || isResumeBuilder) return null;

  return (
    <>
      {!isLandingPage && <Navbar />}
      {isLandingPage && (
        <div className="fixed top-0 right-0 z-50 p-4">
          <button
            onClick={() => router.push('/signin')}
            className="px-5 py-2 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-purple-700 to-purple-600 hover:from-purple-800 hover:to-purple-700 shadow-lg shadow-purple-300/30 transition-all"
          >
            Sign In
          </button>
        </div>
      )}
      <Footer showMobile={isLandingPage} />
      {!isLandingPage && <MobileBottomNav />}
      {user && <MessageWidget />}
    </>
  );
}

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLandingPage = pathname === "/" || pathname === "/home";

  return (
    <>
      <Suspense fallback={null}>
        <LayoutChrome />
      </Suspense>
      <main className={`min-h-screen ${isLandingPage ? "" : "pb-[80px] lg:pb-0"}`}>
        {children}
      </main>
    </>
  );
}
