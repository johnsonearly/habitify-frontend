import { motion, useReducedMotion } from "framer-motion";

/** Draws itself when a check-in is saved and runs back when it's undone. Already done on arrival, it's just there. */
export default function CheckMark({ shown }: { shown: boolean }) {
  const still = useReducedMotion();
  return (
    <svg viewBox="0 0 24 24" className="absolute h-5 w-5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <motion.path
        d="M4 12l5 5L20 6"
        initial={false}
        animate={{ pathLength: shown ? 1 : 0, opacity: shown ? 1 : 0 }}
        transition={still ? { duration: 0 } : { pathLength: { duration: 0.35, ease: "easeOut" }, opacity: { duration: 0.1, delay: shown ? 0 : 0.25 } }}
      />
    </svg>
  );
}
