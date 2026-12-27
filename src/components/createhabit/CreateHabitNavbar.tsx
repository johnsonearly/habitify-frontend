import { Link } from "react-router-dom";

const CreateHabitNavbar = () => {
  return (
    <header className="border-b border-gray-100 bg-white px-5 py-5 sm:px-8">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Link to="/dashboard" className="text-xl font-bold">
          Squad<span className="text-green-600">Up</span>
        </Link>
        <Link to="/dashboard" className="text-sm font-medium text-gray-600 hover:text-gray-900">
          Close
        </Link>
      </div>
    </header>
  );
};

export default CreateHabitNavbar;
