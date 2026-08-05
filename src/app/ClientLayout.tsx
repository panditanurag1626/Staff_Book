"use client";
import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import MessageWidget from "@/components/shared/MessageWidget";
import MobileBottomNav from "@/components/MobileBottomNav";

// useSearchParams() reads must be inside a <Suspense> boundary so pages that
// are statically prerendered (e.g. 404, legal pages) still build.
function useChromeState() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isMeetingPage = pathname?.startsWith("/meeting");
  const isLandingPage = pathname === "/" || pathname === "/home";
  const resumeTab = searchParams.get("resumeTab");
  const isResumeBuilder = pathname?.startsWith("/profile/jobs") && (resumeTab === "builder" || resumeTab === "uploadBuilder" || resumeTab === "ats");
  const hideChrome = isMeetingPage || isResumeBuilder;
  return { hideChrome, isLandingPage };
}

function LayoutHeader() {
  const { hideChrome, isLandingPage } = useChromeState();
  const router = useRouter();

  if (hideChrome) return null;

  return (
    <>
      {!isLandingPage && <Navbar />}
      {isLandingPage && (
        <div className="fixed top-3 sm:top-4 right-3 sm:right-4 z-50">
          <button
            onClick={() => router.push('/signin')}
            className="px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-purple-700 to-purple-600 hover:from-purple-800 hover:to-purple-700 shadow-md shadow-purple-300/30 transition-all"
          >
            Sign In
          </button>
        </div>
      )}
    </>
  );
}

function LayoutFooter() {
  const { user } = useAuth();
  const { hideChrome, isLandingPage } = useChromeState();

  if (hideChrome) return null;

  return (
    <>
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
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={null}>
        <LayoutHeader />
      </Suspense>
      <main className={`flex-1 w-full ${isLandingPage ? "" : "pb-[80px] lg:pb-0"}`}>
        {children}
      </main>
      <Suspense fallback={null}>
        <LayoutFooter />
      </Suspense>
    </div>
  );
}
