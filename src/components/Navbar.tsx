import { useState } from "react";
import { Menu, X } from "lucide-react";

import TransitionLink from "../layout/TransitionLink";
import { isSignedIn } from "../utils/session";

const linkClass = "text-sm font-medium text-gray-700 transition-colors hover:text-black";
const buttonClass =
  "rounded-full bg-green-600 px-5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-green-700";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const signedIn = isSignedIn();

  const links = (
    <>
      <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className={linkClass}>
        How it works
      </a>
      {signedIn ? (
        <TransitionLink to="/dashboard" className={buttonClass}>
          Open dashboard
        </TransitionLink>
      ) : (
        <>
          <TransitionLink to="/signin" className={linkClass}>
            Sign in
          </TransitionLink>
          <TransitionLink to="/get-started" className={buttonClass}>
            Get Started
          </TransitionLink>
        </>
      )}
    </>
  );

  return (
    <nav aria-label="Main" className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <TransitionLink to="/" className="text-xl font-bold tracking-tight">
          <span className="text-black">Squad</span>
          <span className="text-green-600">Up</span>
        </TransitionLink>

        <div className="hidden items-center gap-8 md:flex">{links}</div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="-mr-2 inline-flex cursor-pointer items-center justify-center rounded-lg p-2 text-gray-700 transition hover:bg-gray-100 md:hidden"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileMenuOpen && <div className="flex flex-col gap-5 border-t border-gray-100 px-6 pb-6 pt-5 md:hidden">{links}</div>}
    </nav>
  );
};

export default Navbar;
