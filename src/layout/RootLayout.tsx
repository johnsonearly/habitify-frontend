import React, { useState, useEffect } from "react";
import { Outlet, useNavigation } from "react-router-dom";
import PageLoader from "../components/PageLoader";

const RootLayout: React.FC = () => {
  const navigation = useNavigation();
  const [showLoader, setShowLoader] = useState<boolean>(false);
  const [isExiting, setIsExiting] = useState<boolean>(false);

  useEffect(() => {
    // Listen to standard React Router data-fetching loads
    if (navigation.state === "loading") {
      setIsExiting(false);
      setShowLoader(true);
    } else if (navigation.state === "idle" && showLoader) {
      setIsExiting(true);
      const timeout = setTimeout(() => {
        setShowLoader(false);
        setIsExiting(false);
      }, 300); // Matches your fadeOut animation duration
      
      return () => clearTimeout(timeout);
    }
  }, [navigation.state, showLoader]);

  // --- CRITICAL DISCOVERY FOR YOUR BLANK PAGE BUG ---
  useEffect(() => {
    const handleCustomTransition = () => {
      console.log("[RootLayout] CustomEvent 'trigger-page-transition' intercepted!");
      setIsExiting(false);
      setShowLoader(true);
    };

    window.addEventListener("trigger-page-transition", handleCustomTransition);
    return () => window.removeEventListener("trigger-page-transition", handleCustomTransition);
  }, []);
  // --------------------------------------------------

  return (
    <>
      {showLoader && <PageLoader isExiting={isExiting} />}
      
      {/* The rest of your app renders here */}
      <main>
        <Outlet />
      </main>
    </>
  );
};

export default RootLayout;