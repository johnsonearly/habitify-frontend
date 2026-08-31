import { motion} from "framer-motion";
import type {Variants}  from "framer-motion"
import { Sparkles, ArrowRight, Play } from "lucide-react";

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

const HeroSection = () => {
  return (
    <section className="flex min-h-[85vh] items-center justify-center px-6 py-16 md:py-24">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto max-w-4xl text-center"
      >
        {/* Small Badge */}
        <motion.div variants={itemVariants} className="mb-6 flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-5 py-2 text-sm font-medium text-green-700 transition-transform duration-200 hover:scale-105">
            <Sparkles className="h-4 w-4 animate-pulse text-green-700" />
            <span>Built for people who want to be consistent</span>
          </div>
        </motion.div>

        {/* Main Heading */}
        <motion.h1
          variants={itemVariants}
          className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl md:text-6xl md:leading-tight"
        >
          Build habits with a squad that holds you accountable
        </motion.h1>

        {/* Subtext */}
        <motion.p
          variants={itemVariants}
          className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-600 sm:text-lg sm:leading-8"
        >
          Tell us your goal. We match you with 3 people working toward the same thing. 
          Your AI generated habit plan keeps everyone on track one day at a time.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          variants={itemVariants}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          {/* Primary CTA */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-600 px-8 py-4 text-sm font-semibold text-white shadow-md shadow-green-600/10 transition-colors duration-200 hover:bg-green-700 hover:shadow-lg hover:shadow-green-600/20 sm:w-auto"
          >
            <span>Find my squad</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </motion.button>

          {/* Secondary CTA */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-8 py-4 text-sm font-semibold text-gray-700 transition-colors duration-200 hover:border-gray-400 hover:bg-gray-50 sm:w-auto"
          >
            <Play className="h-4 w-4 fill-current text-gray-700 transition-transform duration-200 group-hover:scale-110" />
            <span>See how it works</span>
          </motion.button>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default HeroSection;