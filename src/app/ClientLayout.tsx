"use client";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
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
  const { hideChrome } = useChromeState();

  if (hideChrome) return null;

  return <Navbar />;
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
