import { motion } from "framer-motion";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Put the safe choice first: it gets the focus. */
  actions: ReactNode;
}

/** A modal question. Put AnimatePresence around it so it can also leave smoothly. The browser's own dialog keeps focus inside, closes on Escape and gives focus back. */
export default function Dialog({ title, onClose, children, actions }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <motion.dialog
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-[calc(100%-2.5rem)] max-w-md rounded-2xl bg-white text-left backdrop:bg-gray-900/40"
    >
      <div className="p-6">
        <h2 id={titleId} className="text-lg font-bold tracking-tight text-gray-900 [overflow-wrap:anywhere]">
          {title}
        </h2>
        <div className="mt-2 space-y-3 text-sm leading-relaxed text-gray-700">{children}</div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">{actions}</div>
      </div>
    </motion.dialog>
  );
}
