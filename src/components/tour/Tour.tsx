import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import Button from "../dashboard/ui/Button";
import { placeCard, visibleBox, type Box } from "./placeCard";
import type { TourStep } from "./tourSteps";

interface Props {
  steps: TourStep[];
  /** Finished or skipped. */
  onClose: () => void;
}

const isShown = (element: Element) => {
  const { width, height } = element.getBoundingClientRect();
  return width > 0 && height > 0;
};

/** The sidebar and the phone's tab bar both exist, but only one of them is ever visible. */
const find = (step: TourStep): Element | null => {
  for (const selector of step.targets) {
    const element = [...document.querySelectorAll(selector)].find(isShown);
    if (element) return element;
  }
  return null;
};

interface Layout {
  target: Box;
  card: { top: number; left: number };
}

const same = (a: Layout | null, b: Layout) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Points at the real parts of the page, one at a time. It isn't modal: the page underneath keeps working, so nobody
 * has to finish this before using the app. Escape closes it.
 */
export default function Tour({ steps: allSteps, onClose }: Props) {
  const [steps, setSteps] = useState<TourStep[] | null>(null);
  const [index, setIndex] = useState(0);
  const [layout, setLayout] = useState<Layout | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const textId = useId();
  const close = useRef(onClose);
  // Spare room below the page, so its last section can also move up and leave space for the card.
  useLayoutEffect(() => {
    const page = document.querySelector("main");
    if (!page) return;
    page.style.paddingBottom = "60vh";
    return () => {
      page.style.paddingBottom = "";
    };
  }, []);

  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  // Only explain what is there. Decided once, so "2 of 5" keeps its meaning.
  const wanted = useRef(allSteps);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const found = wanted.current.filter(find);
      if (found.length === 0) close.current();
      else setSteps(found);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const step = steps?.[index];
  const last = steps !== null && index === steps.length - 1;

  useEffect(() => {
    if (!step) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const element = find(step);
    if (element) {
      // Centred if the card still fits above or below it. Otherwise it goes to the top, with the card underneath.
      const spare = window.innerHeight - element.getBoundingClientRect().height;
      const roomy = spare / 2 > (cardRef.current?.offsetHeight ?? 0) + 24;
      element.scrollIntoView({ block: roomy ? "center" : "start", behavior: calm ? "auto" : "smooth" });
    }
    cardRef.current?.focus({ preventScroll: true });

    // Follow the target through scrolling, resizing and data arriving.
    let frame = 0;
    const follow = () => {
      const target = find(step);
      const card = cardRef.current;
      if (target && card) {
        const screen = { width: window.innerWidth, height: window.innerHeight };
        const box = visibleBox(target.getBoundingClientRect(), screen);
        const next = { target: box, card: placeCard(box, { width: card.offsetWidth, height: card.offsetHeight }, screen) };
        setLayout((current) => (same(current, next) ? current : next));
      }
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [step]);

  useEffect(() => {
    const opener = document.activeElement;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close.current();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  if (!step || !steps) return null;

  const { target, card } = layout ?? { target: null, card: { top: 0, left: 0 } };
  return createPortal(
    <>
      {target && (
        <div
          aria-hidden="true"
          data-testid="tour-spot"
          className="pointer-events-none fixed z-50 rounded-2xl ring-2 ring-green-600 shadow-[0_0_0_200vmax_rgb(17_24_39/0.45)] transition-[top,left,width,height] duration-200 motion-reduce:transition-none"
          style={target}
        />
      )}
      <div
        ref={cardRef}
        role="dialog"
        aria-labelledby={titleId}
        aria-describedby={textId}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" && !last) setIndex(index + 1);
          if (event.key === "ArrowLeft" && index > 0) setIndex(index - 1);
        }}
        className={`fixed z-50 w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl bg-white p-5 shadow-xl outline-none ${layout ? "" : "opacity-0"}`}
        style={card}
      >
        <p className="text-sm text-gray-500">
          {index + 1} of {steps.length}
        </p>
        <h2 id={titleId} className="mt-1 text-base font-bold text-gray-900">
          {step.title}
        </h2>
        <p id={textId} className="mt-1.5 text-sm leading-relaxed text-gray-700">
          {step.text}
        </p>
        <div className="mt-4 flex items-center justify-between gap-2">
          {last ? (
            <span />
          ) : (
            <Button size="sm" className="-ml-3.5 border-transparent" onClick={onClose}>
              Skip tour
            </Button>
          )}
          <div className="flex gap-2">
            {index > 0 && (
              <Button size="sm" onClick={() => setIndex(index - 1)}>
                Back
              </Button>
            )}
            <Button size="sm" variant="primary" onClick={() => (last ? onClose() : setIndex(index + 1))}>
              {last ? "Done" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}
