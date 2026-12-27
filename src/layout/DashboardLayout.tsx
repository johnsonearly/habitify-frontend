import { useEffect, useRef } from "react";
import { MotionConfig } from "framer-motion";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import Sidebar from "../components/dashboard/Sidebar";
import { MobileHeader, MobileTabBar } from "../components/dashboard/MobileNav";
import { useNotifications } from "../hooks/useNotifications";
import { useAuthStore } from "../store/useAuthStore";

export default function DashboardLayout() {
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const { unread } = useNotifications();
  const logoutUser = useAuthStore((state) => state.logoutUser);

  const handleSignOut = async () => {
    await logoutUser();
    navigate("/signin");
  };

  // This element scrolls, not the window, so a new page has to be brought to the top by hand.
  // Links to a section (#cue) scroll there themselves.
  useEffect(() => {
    if (!hash) mainRef.current?.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex h-dvh overflow-hidden bg-canvas text-gray-900">
        {/* Soft green glow, the same device the homepage uses for its background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-48 right-0 h-[480px] w-[480px] rounded-full bg-green-100/60 blur-[120px]"
        />

        <Sidebar onSignOut={handleSignOut} unread={unread} />

        <div className="relative flex min-w-0 flex-1 flex-col">
          <MobileHeader onSignOut={handleSignOut} unread={unread} />

          <main ref={mainRef} className="flex-1 overflow-y-auto px-5 py-8 md:px-10 md:py-12">
            <div className="mx-auto max-w-6xl">
              <Outlet />
            </div>
          </main>

          <MobileTabBar />
        </div>
      </div>
    </MotionConfig>
  );
}
