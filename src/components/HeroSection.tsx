import { motion} from "framer-motion";
import type {Variants}  from "framer-motion"
import { Sparkles, ArrowRight } from "lucide-react";

import TransitionLink from "../layout/TransitionLink";
import { isSignedIn } from "../utils/session";

// Parent container orchestrates the stagger timing for its children
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15, // Time between each child animation
      delayChildren: 0.1,    // Initial start delay
    },
  },
};

// Child elements share a smooth "slide up and fade in" spring
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 15,
    },
  },
};

/** `compact` when something is above it, so the buttons still fit on the first screen. */
const HeroSection = ({ compact = false }: { compact?: boolean }) => {
  const signedIn = isSignedIn();
  return (
    <section className={`flex items-center justify-center px-6 ${compact ? "py-14 md:py-20" : "min-h-[85vh] py-16 md:py-24"}`}>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto max-w-4xl text-center"
      >
        {/* Small Badge */}
        <motion.div variants={itemVariants} className="mb-6 flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-5 py-2 text-sm font-medium text-green-700 transition-transform duration-200 hover:scale-105">
            <Sparkles className="h-4 w-4 text-green-700" />
            <span>Built for real life, not perfect weeks</span>
          </div>
        </motion.div>

        {/* Main Heading */}
        <motion.h1
          variants={itemVariants}
          className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl md:text-6xl md:leading-tight"
        >
          Build better habits. <span className="block text-green-600">Keep showing up.</span>
        </motion.h1>

        {/* Subtext */}
        <motion.p
          variants={itemVariants}
          className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-600 sm:text-lg sm:leading-8"
        >
          Plan habits around the life you have, and pick them back up after the days that don't go to plan. On your own or
          with a small squad.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          variants={itemVariants}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <TransitionLink
            to={signedIn ? "/dashboard" : "/get-started"}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-600 px-8 py-4 text-sm font-semibold text-white shadow-md shadow-green-600/10 transition duration-200 hover:bg-green-700 hover:shadow-lg hover:shadow-green-600/20 active:scale-[0.98] sm:w-auto"
          >
            <span>{signedIn ? "Open dashboard" : "Get Started"}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </TransitionLink>

          <a
            href="#how-it-works"
            className="inline-flex w-full items-center justify-center rounded-full border border-gray-300 bg-white px-8 py-4 text-sm font-semibold text-gray-700 transition duration-200 hover:border-gray-400 hover:bg-gray-50 active:scale-[0.98] sm:w-auto"
          >
            See How It Works
          </a>
        </motion.div>

        <motion.p variants={itemVariants} className="mt-6 text-sm text-gray-600">
          Curious first?{" "}
          <TransitionLink to="/explore" className="font-semibold text-gray-900 underline underline-offset-4 hover:text-green-700">
            Explore a sample dashboard
          </TransitionLink>
        </motion.p>
      </motion.div>
    </section>
  );
};

export default HeroSection;
