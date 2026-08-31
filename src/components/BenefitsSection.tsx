import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Users2,
  UserCheck,
  CalendarCheck2,
  ShieldCheck,
  TrendingUp,
  MessageCircleHeart,
  CheckCircle2,
} from "lucide-react";

const benefits = [
  {
    icon: Users2,
    badge: "Smart Pairing",
    title: "AI Matching",
    subtitle: "You're paired with people who actually fit your goals.",
    description:
      "Our matching algorithm looks at your habit type, routine, and timezone so you get squadmates whose daily rhythm aligns with yours.",
  },
  {
    icon: UserCheck,
    badge: "Optimal Size",
    title: "Small Groups",
    subtitle: "Maximum four people keeps everyone engaged.",
    description:
      "Large groups turn into ghost towns. Four-person squads create intimate accountability where every single contribution is seen and felt.",
  },
  {
    icon: CalendarCheck2,
    badge: "Bite-Sized Action",
    title: "Daily Check-ins",
    subtitle: "Track your progress one day at a time.",
    description:
      "Focus exclusively on today. Quick, low-friction daily logs keep momentum high without overwhelming your daily schedule.",
  },
  {
    icon: ShieldCheck,
    badge: "Built-In Commitment",
    title: "Accountability",
    subtitle: "When people are counting on you, showing up becomes easier.",
    description:
      "It's easy to snooze your own alarm. Knowing three squadmates are waiting for your check-in transforms internal willpower into external momentum.",
  },
  {
    icon: TrendingUp,
    badge: "Visual Proof",
    title: "Progress Tracking",
    subtitle: "Watch your streaks grow over time.",
    description:
      "Clear visual counters and shared milestones make your consistency feel tangible and rewarding from week one.",
  },
  {
    icon: MessageCircleHeart,
    badge: "Community Spirit",
    title: "Encouragement",
    subtitle: "Celebrate wins and support each other through setbacks.",
    description:
      "Share victories, exchange advice when you hit a wall, and bounce back faster with a group that has your back.",
  },
];

const BenefitsSection = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Tracks scroll progress through the tall container (0 to 1)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    // Height set to 400vh to give enough scroll distance for 6 cards
    <section ref={containerRef} className="relative h-[400vh] bg-white">
      {/* Sticky container stays pinned to screen while scrolling */}
      <div className="sticky top-0 flex min-h-screen flex-col items-center justify-center px-6 py-12 overflow-hidden">
        <div className="mx-auto max-w-4xl w-full text-center">
          
          {/* Section Header */}
          <div className="mb-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-1.5 text-xs font-semibold text-green-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Everything You Need to Stay on Track</span>
            </div>

            <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
              Built to help you stay consistent.
            </h2>
          </div>

          {/* Card Stack Display Container */}
          <div className="relative mx-auto h-[320px] max-w-xl sm:h-[280px]">
            {benefits.map((item, index) => {
              const totalCards = benefits.length;
              const step = 1 / totalCards;
              const start = index * step;
              const end = (index + 1) * step;

              // Card animations tied to exact scroll fraction
              // eslint-react-hooks/rules-of-hooks
              const opacity = useTransform(
                scrollYProgress,
                [start, start + 0.05, end - 0.05, end],
                index === 0 ? [1, 1, 0, 0] : [0, 1, 0, 0]
              );

              // eslint-react-hooks/rules-of-hooks
              const y = useTransform(
                scrollYProgress,
                [start, start + 0.05, end - 0.05, end],
                index === 0 ? [0, 0, -20, -20] : [24, 0, -20, -20]
              );

              // eslint-react-hooks/rules-of-hooks
              const scale = useTransform(
                scrollYProgress,
                [start, start + 0.05, end - 0.05, end],
                [0.95, 1, 0.98, 0.95]
              );

              const Icon = item.icon;

              return (
                <motion.div
                  key={index}
                  style={{ opacity, y, scale }}
                  className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-gray-100 bg-white p-8 shadow-2xl shadow-gray-200/80 text-left"
                >
                  <div>
                    {/* Header: Icon & Badge */}
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100">
                        <Icon className="h-6 w-6 text-green-700" />
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-gray-400">
                          {index + 1} / {totalCards}
                        </span>
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                          {item.badge}
                        </span>
                      </div>
                    </div>

                    {/* Title & Subtitle */}
                    <h3 className="mt-6 text-2xl font-bold text-gray-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-base font-semibold text-green-700">
                      {item.subtitle}
                    </p>

                    {/* Description */}
                    <p className="mt-3 text-sm leading-relaxed text-gray-600 sm:text-base">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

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