import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Variants } from "framer-motion";
import {
  BookOpen,
  Dumbbell,
  Sparkles,
  PenTool,
  Code2,
  PiggyBank,
  Languages,
  CheckCircle2,
  ArrowRight,
  Check,
} from "lucide-react";

const goals = [
  {
    id: "read",
    icon: BookOpen,
    title: "Read every day",
    tagline: "30 mins before bed",
    category: "Mindset",
  },
  {
    id: "exercise",
    icon: Dumbbell,
    title: "Exercise consistently",
    tagline: "Movement over intensity",
    category: "Health",
  },
  {
    id: "meditate",
    icon: Sparkles,
    title: "Meditate daily",
    tagline: "10 mins of quiet focus",
    category: "Mindset",
  },
  {
    id: "journal",
    icon: PenTool,
    title: "Journal every morning",
    tagline: "Clear mental clutter",
    category: "Mindset",
  },
  {
    id: "code",
    icon: Code2,
    title: "Learn a new skill",
    tagline: "1 hour dedicated code/craft",
    category: "Career",
  },
  {
    id: "save",
    icon: PiggyBank,
    title: "Save money",
    tagline: "Automate daily micro-habits",
    category: "Finance",
  },
  {
    id: "language",
    icon: Languages,
    title: "Learn a language",
    tagline: "Daily practice over perfection",
    category: "Growth",
  },
  {
    id: "habits",
    icon: CheckCircle2,
    title: "Build better habits",
    tagline: "Small wins compounding daily",
    category: "Growth",
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 110,
      damping: 14,
    },
  },
};

const GoalsSection = () => {
  const [selectedGoalId, setSelectedGoalId] = useState<string>("exercise");
  const targetRef = useRef<HTMLDivElement>(null);

  const currentGoal =
    goals.find((g) => g.id === selectedGoalId) || goals[1];

  return (
    <section ref={targetRef} className="relative overflow-hidden bg-white py-20 md:py-28">
      {/* Background Ambient Glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-green-100/50 blur-3xl" />

      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mx-auto mb-16 max-w-2xl text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-1.5 text-xs font-semibold text-green-700">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Built for Every Goal That Matters</span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
            Whatever your goal, consistency wins.
          </h2>

          <p className="mt-4 text-base text-gray-600 sm:text-lg">
            Select a target habit below to get started.
          </p>
        </motion.div>

        {/* Goals Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {goals.map((goal) => {
            const Icon = goal.icon;
            const isSelected = selectedGoalId === goal.id;

            return (
              <motion.div
                key={goal.id}
                variants={cardVariants}
                onClick={() => setSelectedGoalId(goal.id)}
                whileHover={{ y: -4 }}
                className={`group relative cursor-pointer flex flex-col justify-between rounded-3xl border p-6 transition-all duration-200 ${
                  isSelected
                    ? "border-green-600 bg-green-50/40 ring-2 ring-green-600/20 shadow-lg shadow-green-600/10"
                    : "border-gray-100 bg-white hover:border-green-300 hover:shadow-xl hover:shadow-green-600/5"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-colors ${
                        isSelected
                          ? "bg-green-600 text-white"
                          : "bg-green-100 text-green-700 group-hover:bg-green-600 group-hover:text-white"
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                          isSelected
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-50 text-gray-500 group-hover:bg-green-50 group-hover:text-green-700"
                        }`}
                      >
                        {goal.category}
                      </span>
                      {isSelected && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-600 text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-6 text-xl font-bold text-gray-900">
                    {goal.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-gray-500">
                    {goal.tagline}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Dynamic Single Action Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 overflow-hidden rounded-3xl border border-green-100 bg-gradient-to-r from-green-50/80 via-white to-green-50/80 p-6 sm:p-8 shadow-xl shadow-green-600/5"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentGoal.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center justify-between gap-6 md:flex-row"
            >
              <div className="flex items-center gap-4 text-center md:text-left">
                <div className="hidden h-14 w-14 items-center justify-center rounded-2xl bg-green-600 text-white sm:flex">
                  <currentGoal.icon className="h-7 w-7" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-green-700">
                    Selected Goal
                  </span>
                  <h4 className="text-xl font-bold text-gray-900 sm:text-2xl">
                    {currentGoal.title}
                  </h4>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-green-600 px-8 text-sm font-semibold text-white shadow-lg shadow-green-600/25 transition-colors hover:bg-green-700 sm:w-auto"
              >
                <span>Join a Squad for {currentGoal.title}</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};

export default GoalsSection;