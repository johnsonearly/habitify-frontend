import { Link } from "react-router-dom";

import { isSignedIn } from "../../utils/session";

const CreateHabitNavbar = () => {
  const home = isSignedIn() ? "/dashboard" : "/";
  return (
    <header className="border-b border-gray-100 bg-white px-5 py-5 sm:px-8">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Link to={home} className="text-xl font-bold">
          Squad<span className="text-green-600">Up</span>
        </Link>
        <Link to={home} className="text-sm font-medium text-gray-600 hover:text-gray-900">
          Close
        </Link>
      </div>
    </header>
  );
};

export default CreateHabitNavbar;
