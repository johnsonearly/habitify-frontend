import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { CalendarCheck2, CheckCircle2, ClipboardList, RotateCcw, TrendingUp, Users2 } from "lucide-react";

const benefits = [
  {
    icon: ClipboardList,
    badge: "Plan",
    title: "Make a plan that fits",
    subtitle: "Pick the days, the time and what it follows.",
    description: "Add a small version for difficult days, like one page instead of a chapter. You can change the plan whenever life does.",
  },
  {
    icon: CalendarCheck2,
    badge: "Show up",
    title: "Check in with one tap",
    subtitle: "Can't do it as planned? You have options.",
    description: "Do the small version, move the session to another day, or skip it.",
  },
  {
    icon: RotateCcw,
    badge: "Keep going",
    title: "Pick it back up",
    subtitle: "Missing a day isn't failing.",
    description: "Tell us what got in the way, if you want to, and choose what would make the next attempt easier.",
  },
  {
    icon: TrendingUp,
    badge: "Progress",
    title: "See more than a streak",
    subtitle: "What you did, out of what you planned.",
    description: "Over time we point out what stands out, such as a day that rarely works for you.",
  },
  {
    icon: Users2,
    badge: "Optional",
    title: "Bring a small squad",
    subtitle: "Encouragement, without a leaderboard.",
    description: "Invite friends or get matched with up to three people. Your habits stay private unless you share them.",
  },
];

interface CardProps {
  item: (typeof benefits)[number];
  index: number;
  progress: MotionValue<number>;
}

/** One card of the stack. It fades in for its share of the scroll; the last one stays. */
const BenefitCard = ({ item, index, progress }: CardProps) => {
  const step = 1 / benefits.length;
  const start = index * step;
  const end = start + step;
  const range = [start, start + 0.05, end - 0.05, end];
  const first = index === 0;
  const last = index === benefits.length - 1;

  const opacity = useTransform(progress, range, [first ? 1 : 0, 1, 1, last ? 1 : 0]);
  const y = useTransform(progress, range, [first ? 0 : 24, 0, 0, last ? 0 : -20]);
  const Icon = item.icon;

  return (
    <motion.li
      style={{ opacity, y }}
      className="absolute inset-0 rounded-3xl border border-gray-100 bg-white p-8 text-left shadow-2xl shadow-gray-200/80"
    >
      <div className="flex items-center justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100">
          <Icon className="h-6 w-6 text-green-700" aria-hidden="true" />
        </div>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">{item.badge}</span>
      </div>
      <h3 className="mt-6 text-2xl font-bold text-gray-900">{item.title}</h3>
      <p className="mt-1 text-base font-semibold text-green-700">{item.subtitle}</p>
      <p className="mt-3 text-sm leading-relaxed text-gray-600 sm:text-base">{item.description}</p>
    </motion.li>
  );
};

const BenefitsSection = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Tracks scroll progress through the tall container (0 to 1)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    // The height is the scroll distance the cards share.
    <section ref={containerRef} id="how-it-works" className="relative h-[350vh] bg-white">
      {/* Sticky container stays pinned to screen while scrolling */}
      <div className="sticky top-0 flex min-h-screen flex-col items-center justify-center px-6 py-12 overflow-hidden">
        <div className="mx-auto max-w-4xl w-full text-center">
          
          {/* Section Header */}
          <div className="mb-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-1.5 text-xs font-semibold text-green-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>How it works</span>
            </div>

            <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
              Plan. Show up. Keep going.
            </h2>
          </div>

          {/* Card Stack Display Container */}
          <ul className="relative mx-auto h-[320px] max-w-xl sm:h-[280px]">
            {benefits.map((item, index) => (
              <BenefitCard key={item.title} item={item} index={index} progress={scrollYProgress} />
            ))}
          </ul>

          {/* Progress Indicator Bar at Bottom */}
          <div className="mx-auto mt-12 max-w-xs">
            <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
              <motion.div
                className="h-full bg-green-600 rounded-full"
                style={{ scaleX: scrollYProgress, transformOrigin: "left" }}
              />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
