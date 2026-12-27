import { motion } from "framer-motion";
import type  { Variants } from "framer-motion";
import { BookOpen, Dumbbell, GraduationCap, PiggyBank, AlertCircle } from "lucide-react";

const painPoints = [
  {
    icon: BookOpen,
    tag: "Reading",
    title: "You start excited, then life gets busy.",
    description: "A few good days, one late night, and the book stays on your nightstand.",
  },
  {
    icon: Dumbbell,
    tag: "Fitness",
    title: "One missed day turns into two.",
    description: "The plan had no room for a bad day, so a bad day ended the plan.",
  },
  {
    icon: GraduationCap,
    tag: "Studying",
    title: "The goal is big. The next step isn't clear.",
    description: "“Study more” is hard to start. Thirty minutes after dinner is easier.",
  },
  {
    icon: PiggyBank,
    tag: "Saving",
    title: "It's always easier to start on Monday.",
    description: "Without a day and a time, it keeps moving to next week.",
  },
];

// Container for staggering cards on scroll
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

// Card pop-in & slide-up animation
const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 90,
      damping: 16,
    },
  },
};

const ProblemSection = () => {
  return (
    <section className="bg-white px-6 py-20 md:py-28 overflow-hidden">
      <div className="mx-auto max-w-7xl">
        
        {/* Header with Scroll Animation */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mx-auto mb-16 max-w-2xl text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-1.5 text-xs font-semibold text-green-700">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Sound familiar?</span>
          </div>

          <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
            Starting is easy. Keeping going is the hard part.
          </h2>

          <p className="mt-4 text-base text-gray-600 sm:text-lg">
            You don't need another reminder to become a better version of yourself. You need a realistic way to keep showing up.
          </p>
        </motion.div>

        {/* Cards Grid with Scroll Stagger */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {painPoints.map((point, index) => {
            const Icon = point.icon;

            return (
              <motion.div
                key={index}
                variants={cardVariants}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="group relative flex flex-col justify-between rounded-3xl border border-gray-100 bg-white p-7 transition-shadow duration-200 hover:border-gray-200 hover:shadow-xl hover:shadow-gray-100/80"
              >
                <div>
                  {/* Top Bar: Icon + Category Badge */}
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 transition-colors duration-200 group-hover:bg-green-600">
                      <Icon className="h-5 w-5 text-green-700 transition-colors duration-200 group-hover:text-white" />
                    </div>

                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                      {point.tag}
                    </span>
                  </div>

                  {/* Card Title */}
                  <h3 className="mt-6 text-lg font-bold text-gray-900 leading-snug">
                    {point.title}
                  </h3>

                  {/* Description */}
                  <p className="mt-3 text-sm leading-relaxed text-gray-600">
                    {point.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

      </div>
    </section>
  );
};

export default ProblemSection;
