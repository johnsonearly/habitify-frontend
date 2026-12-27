import { Link } from "react-router-dom";

import { isSignedIn } from "../utils/session";

const linkClass = "text-sm text-gray-600 transition-colors hover:text-black";

const Footer = () => {
  const signedIn = isSignedIn();
  return (
    <footer className="border-t border-gray-200 bg-white px-6 py-12">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6">
        <Link to="/" className="text-xl font-bold text-black">
          Squad<span className="text-green-600">Up</span>
        </Link>
        <div className="flex items-center gap-8">
          <a href="#how-it-works" className={linkClass}>
            How it works
          </a>
          <Link to={signedIn ? "/dashboard" : "/signin"} className={linkClass}>
            {signedIn ? "Dashboard" : "Sign in"}
          </Link>
        </div>
        <p className="text-sm text-gray-600">© {new Date().getFullYear()} SquadUp</p>
      </div>
    </footer>
  );
};

export default Footer;
