import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { gameButton } from "./gameStyles";
import type { EventTheme } from "./themes";

const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i % 9) * 0.12,
  turn: i % 2 ? 260 : -320,
  color: ["bg-sun", "bg-lime", "bg-coral", "bg-sky"][i % 4],
}));

interface ScreenProps {
  theme: EventTheme;
  title: string;
  art?: ReactNode;
  children: ReactNode;
  action: string;
  /** What the button does, when that isn't closing. */
  onAction?: () => void;
  busy?: boolean;
  party?: boolean;
  onClose: () => void;
}

/** A moment of its own, over the whole page. The browser's own dialog keeps focus inside and closes on Escape. */
export default function GameScreen({ theme, title, art, children, action, party = false, onClose, onAction = onClose, busy = false }: ScreenProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const still = useReducedMotion();

  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.scrollTop = 0; // focusing the button can move a small screen past the title
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className={`${theme.className} m-0 h-dvh max-h-none w-full max-w-none overflow-x-clip overflow-y-auto bg-night text-center text-white`}
    >
      {party && !still && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {CONFETTI.map(({ left, delay, turn, color }, i) => (
            <motion.span
              key={i}
              className={`absolute -top-6 h-4 w-4 ${color}`}
              style={{ left: `${left}%` }}
              initial={{ y: 0, rotate: 0 }}
              animate={{ y: "110vh", rotate: turn }}
              transition={{ duration: 2.4 + (i % 5) * 0.3, delay, ease: "easeIn" }}
            />
          ))}
        </div>
      )}
      <div className="relative mx-auto flex min-h-full max-w-lg flex-col items-center justify-center px-5 py-10">
        {art}
        <motion.h2
          id={titleId}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 16 }}
          className="game-title mt-6 text-4xl text-sun [--edge:#a85d00] sm:text-5xl"
        >
          {title}
        </motion.h2>
        {children}
        <button type="button" disabled={busy} onClick={onAction} className={`mt-9 w-full max-w-sm ${gameButton("lime", "lg")}`}>
          {action}
        </button>
      </div>
    </dialog>
  );
}
