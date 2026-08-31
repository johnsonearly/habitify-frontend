import { useState } from "react";
import { Menu, X } from "lucide-react";
import TransitionLink from "../layout/TransitionLink.js";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        
        {/* Left Side */}
        <div className="flex-shrink-0">
          <TransitionLink to="/" className="text-xl font-bold tracking-tight">
            <span className="text-black">Squad</span>
            <span className="text-green-600">Up</span>
          </TransitionLink>
        </div>

        {/* Right Side - Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          <TransitionLink
            to="/how-it-works"
            className="text-sm font-medium text-gray-700 transition hover:text-black"
          >
            How it works
          </TransitionLink>

          <TransitionLink
            to="/stories"
            className="text-sm font-medium text-gray-700 transition hover:text-black"
          >
            Stories
          </TransitionLink>

          <TransitionLink
            to="/signin"
            className="text-sm font-medium text-gray-700 transition hover:text-black"
          >
            Sign in
          </TransitionLink>

          <TransitionLink
            to="/get-started"
            className="rounded-full bg-green-600 px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 active:scale-[0.98]"
          >
            Get started
          </TransitionLink>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-gray-700 transition hover:bg-gray-100 md:hidden"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-gray-200 bg-white px-6 pb-6 pt-3 md:hidden">
          <div className="flex flex-col gap-4">
            <TransitionLink
              to="/how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-gray-700 transition hover:text-black"
            >
              How it works
            </TransitionLink>

            <TransitionLink
              to="/stories"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-gray-700 transition hover:text-black"
            >
              Stories
            </TransitionLink>

            <TransitionLink
              to="/signin"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-gray-700 transition hover:text-black"
            >
              Sign in
            </TransitionLink>

            <TransitionLink
              to="/get-started"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 inline-block rounded-full bg-green-600 py-3 text-center text-sm font-semibold text-white transition hover:opacity-90"
            >
              Get started
            </TransitionLink>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;