import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-gray-200 bg-white px-6 py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">

        {/* Left Side */}
         <Link
            to="/"
            className="text-xl font-bold text-black"
          ><div>
            Squad<span className="text-green-600">Up</span>
        </div></Link>

        {/* Middle Links */}
        <div className="flex items-center gap-8">
          <Link
            to="/how-it-works"
            className="text-sm text-gray-600 transition hover:text-black"
          >
            How it works
          </Link>

          <Link
            to="/stories"
            className="text-sm text-gray-600 transition hover:text-black"
          >
            Stories
          </Link>

          <Link
            to="/signin"
            className="text-sm text-gray-600 transition hover:text-black"
          >
            Sign in
          </Link>
        </div>

        {/* Right Side */}
        <p className="text-sm text-gray-500">
          © 2026 Squad. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;