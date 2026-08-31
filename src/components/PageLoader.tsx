import React from "react";

// Define the shape of the component's props
interface PageLoaderProps {
  isExiting: boolean;
}

const PageLoader: React.FC<PageLoaderProps> = ({ isExiting }) => {
  return (
    <div 
      className={`fixed inset-0 z-50 pointer-events-none flex w-screen h-screen overflow-hidden ${
        isExiting ? "animate-fade-out" : ""
      }`}
    >
      {/* Editorial staggered animation column blocks */}
      <div className="flex-1 bg-green-600 -translate-y-full animate-slide-down" />
      <div className="flex-1 bg-green-500 -translate-y-full animate-slide-down delay-100" />
      <div className="flex-1 bg-green-600 -translate-y-full animate-slide-down delay-200" />
      <div className="flex-1 bg-green-500 -translate-y-full animate-slide-down delay-300" />
      <div className="flex-1 bg-green-700 -translate-y-full animate-slide-down delay-400" />
    </div>
  );
};

export default PageLoader;