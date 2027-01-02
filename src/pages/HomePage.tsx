import { useRef, useState, type ReactNode } from "react";
import { MotionConfig, motion, useScroll, useTransform } from "framer-motion";

import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import ProblemSection from "../components/ProblemSection";
import BenefitsSection from "../components/BenefitsSection";
import GoalsSection from "../components/GoalSection";
import StartSection from "../components/StartSection";
import Footer from "../components/FooterSection";
import EventBanner from "../components/event/EventBanner";
import EventStrip from "../components/event/EventStrip";
import { themeOf } from "../components/event/themes";
import { useHomepageEvent } from "../hooks/useLiveEvents";
import { isOver } from "../utils/events";

/** SquadUp's own page, the same with or without an event. `notice` comes under the menu, if there is something to say. */
const EverydayHome = ({ notice }: { notice: ReactNode }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const topAuraY = useTransform(scrollYProgress, [0, 1], ["0%", "80%"]);
  const bottomAuraY = useTransform(scrollYProgress, [0, 1], ["100%", "20%"]);
  const auraScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1.2, 0.9]);

  return (
    <MotionConfig reducedMotion="user">
    {/* overflow-x-clip prevents horizontal scrolling without breaking vertical sticky! */}
    <div ref={containerRef} className="relative w-full max-w-full overflow-x-clip bg-white text-gray-900">
      
      {/* Top Scroll Progress Bar */}
      <motion.div
        style={{ scaleX: scrollYProgress, transformOrigin: "left" }}
        className="fixed top-0 left-0 right-0 z-50 h-1 bg-green-600"
      />

      {/* Parallax Floating Ambient Background Glows */}
      <motion.div
        style={{ y: topAuraY, scale: auraScale }}
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-green-100/50 blur-[120px]"
      />
      
      <motion.div
        style={{ y: bottomAuraY, scale: auraScale }}
        className="pointer-events-none absolute top-1/2 -right-40 -z-10 h-[500px] w-[500px] rounded-full bg-green-50/70 blur-[100px]"
      />

      <Navbar />
      {notice}

      <main className="relative z-10 flex w-full flex-col">
        <section className="w-full">
          <HeroSection compact={Boolean(notice)} />
        </section>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full"
        >
          <ProblemSection />
        </motion.div>

        {/* Benefits Section */}
        <div className="w-full">
          <BenefitsSection />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full"
        >
          <GoalsSection />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full"
        >
          <StartSection />
        </motion.div>
      </main>

      <Footer />
    </div>
    </MotionConfig>
  );
};

const HomePage = () => {
  const { event, isWaiting, refetch } = useHomepageEvent();
  const theme = themeOf(event?.theme);
  // When the answer comes after the page did, the banner slides open.
  const [isLate, setIsLate] = useState(false);
  if (!isWaiting && !event && !isLate) setIsLate(true);
  const notice = event && theme && (isOver(event) ? <EventStrip event={event} theme={theme} /> : <EventBanner event={event} theme={theme} onChanged={refetch} />);
  if (isWaiting) return <div className="min-h-dvh bg-white"><Navbar /></div>;
  return <EverydayHome notice={notice && <div className={isLate ? "slide-open" : ""}><div className="min-h-0 overflow-hidden">{notice}</div></div>} />;
};

export default HomePage;
