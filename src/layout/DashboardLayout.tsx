import { Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";

import AppStatus from "../components/app/AppStatus";
import Sidebar from "../components/dashboard/Sidebar";
import { MobileHeader, MobileTabBar } from "../components/dashboard/MobileNav";
import Button from "../components/dashboard/ui/Button";
import Dialog from "../components/dashboard/ui/Dialog";
import Celebration from "../components/reward/Celebration";
import { sendPending, usePendingCheckIns } from "../hooks/usePendingCheckIns";
import { useNotifications } from "../hooks/useNotifications";
import { useAuthStore } from "../store/useAuthStore";
import { isSignedIn } from "../utils/session";
import type { DashboardOutlet } from "./dashboardOutlet";

export default function DashboardLayout() {
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const { unread } = useNotifications();
  const logoutUser = useAuthStore((state) => state.logoutUser);

  const [startedSignedIn] = useState(isSignedIn);
  const [confirming, setConfirming] = useState(false);
  const unsaved = usePendingCheckIns(({ items }) => items.filter((item) => item.state === "waiting").length);

  const leave = async () => {
    await logoutUser();
    navigate("/signin");
  };

  // Signing out clears this device, so check-ins that never reached the backend would be lost.
  const signOut = async () => {
    await sendPending();
    if (usePendingCheckIns.getState().items.some((item) => item.state === "waiting")) setConfirming(true);
    else await leave();
  };

  // This element scrolls, not the window, so a new page has to be brought to the top by hand.
  // Links to a section (#cue) scroll there themselves.
  useEffect(() => {
    if (!hash) mainRef.current?.scrollTo(0, 0);
  }, [pathname, hash]);

  // The installed app opens here. Without a session there is nothing to show yet.
  if (!startedSignedIn && pathname === "/dashboard") return <Navigate to="/signin" replace />;

  return (
    <div className="relative flex h-dvh overflow-clip bg-canvas text-gray-900">
      {/* Soft green glow, the same device the homepage uses for its background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 right-0 h-[480px] w-[480px] rounded-full bg-green-100/60 blur-[120px]"
      />

      <Sidebar onSignOut={signOut} unread={unread} />

      <div className="relative flex min-w-0 flex-1 flex-col">
        <MobileHeader unread={unread} />
        <AppStatus />

        <main ref={mainRef} className="relative flex-1 overflow-y-auto overscroll-contain px-5 py-8 md:px-10 md:py-12">
          <div className="mx-auto max-w-6xl">
            <Suspense fallback={<p role="status">One moment...</p>}>
              <Outlet context={{ signOut } satisfies DashboardOutlet} />
            </Suspense>
          </div>
        </main>

        <MobileTabBar />
      </div>

      <Celebration />

      <AnimatePresence>
        {confirming && (
          <Dialog
            title="Sign out without saving?"
            onClose={() => setConfirming(false)}
            actions={
              <>
                <Button onClick={() => setConfirming(false)}>Stay signed in</Button>
                <Button variant="danger" onClick={leave}>
                  Sign out anyway
                </Button>
              </>
            }
          >
            <p>
              {unsaved === 1 ? "1 check-in is" : `${unsaved} check-ins are`} still waiting for a connection. Signing out now
              deletes {unsaved === 1 ? "it" : "them"} from this device.
            </p>
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
}
