import { useEffect, type ReactNode } from "react";
import { motion } from "framer-motion";

import Art from "./Art";
import AvatarArt from "./AvatarArt";
import GameBar from "./GameBar";
import GameScreen from "./GameScreen";
import { ITEM_NAMES, type EventTheme } from "./themes";
import { play } from "../../hooks/useSound";
import { describeQuest } from "../../utils/events";
import type { Reward } from "../../types";

const Pop = ({ children, delay = 0 }: { children: ReactNode; delay?: number }) => (
  <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14, delay }}>
    {children}
  </motion.div>
);

/** What a check-in brought, all of it already saved. */
export function QuestReveal({ theme, reward, message, onClose }: { theme: EventTheme; reward: Reward; message: string; onClose: () => void }) {
  const { quests, completed, done, target, newStage, look, unlocked, achievements } = reward.event!;
  const halfway = quests.some(({ quest }) => quest === "HALFWAY");
  const stage = newStage === null ? null : theme.stages[newStage - 1];
  const sessionXp = reward.xp - quests.reduce((sum, { xp }) => sum + xp, 0);
  const badges = [...achievements, ...reward.achievements.filter(({ title }) => achievements.every((own) => own.title !== title))];
  const lines = quests.length + Math.min(unlocked.length, 3) + badges.length + [sessionXp > 0, reward.newLevel !== null, reward.challengeCompleted].filter(Boolean).length;
  const many = lines > 5;

  useEffect(() => play(completed ? "finish" : stage ? "evolve" : "quest"), [completed, stage]);

  return (
    <GameScreen
      theme={theme}
      title={completed ? theme.finish.title : stage ? `${stage.name}!` : halfway ? "Halfway there." : quests.length > 1 ? `${quests.length} quests completed.` : "Quest completed."}
      action={completed ? "See my results" : "Keep going"}
      party={completed || stage !== null || halfway}
      onClose={onClose}
      art={
        <Pop>
          {stage || completed ? (
            <AvatarArt look={look} mood="cheering" scene className="h-52" />
          ) : halfway ? (
            <Art parts={theme.art.chest(true)} className="h-36" />
          ) : (
            <AvatarArt look={look} mood="cheering" className={many ? "h-32" : "h-44"} />
          )}
        </Pop>
      }
    >
      <div className={`flex items-center gap-3 text-left ${many ? "mt-3" : "mt-5"}`}>
        <Art parts={theme.art.mascot("cheering")} className={many ? "h-14 w-12 shrink-0" : "h-20 w-16 shrink-0"} />
        <p className="rounded-xl bg-white px-4 py-2.5 text-lg font-bold leading-snug text-night">{completed ? theme.finish.text : stage ? `Your character evolved. ${stage.text}` : message}</p>
      </div>
      <ul className={`mt-6 w-full text-left ${many ? "space-y-1.5 *:py-1.5" : "space-y-2"}`}>
        {unlocked.length > 3 ? (
          <Line text={unlocked.map((item) => ITEM_NAMES[item]).join(", ")} value={`${unlocked.length} unlocked`} bright />
        ) : (
          unlocked.map((item, i) => <Line key={item} text={ITEM_NAMES[item]} value="Unlocked" delay={0.1 * i} bright />)
        )}
        {sessionXp > 0 && <Line text="Habit done" value={`+${sessionXp} XP`} />}
        {quests.map(({ quest, xp }, i) => (
          <Line key={quest} text={describeQuest(quest, 1).title} value={`+${xp} XP`} delay={0.1 * (i + 1)} />
        ))}
        {reward.newLevel !== null && <Line text={`Level ${reward.newLevel}${reward.newLevelName ? `: ${reward.newLevelName}` : ""}`} value="Level up" delay={0.4} />}
        {badges.map(({ id, title }) => (
          <Line key={id} text={title} value="Achievement" delay={0.45} />
        ))}
        {reward.challengeCompleted && <Line text="Weekly challenge" value="Done" delay={0.5} />}
      </ul>
      <div className="mt-6 w-full text-left [--event-night:#0a1033]">
        <GameBar done={done} goal={target} label="Days to the finish" fill="bg-sun" />
        <p className="mt-2 text-sm font-semibold text-sky">
          {Math.min(done, target)} of {target} days
        </p>
      </div>
    </GameScreen>
  );
}

const Line = ({ text, value, delay = 0, bright = false }: { text: string; value: string; delay?: number; bright?: boolean }) => (
  <motion.li
    initial={{ opacity: 0, x: -14 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.3, delay, ease: "easeOut" }}
    className={`flex items-center justify-between gap-4 rounded-lg px-4 py-3 ${bright ? "bg-lime text-night" : "bg-dusk"}`}
  >
    <span className="font-semibold">{text}</span>
    <span className={`shrink-0 font-game text-sm ${bright ? "" : "text-lime"}`}>{value}</span>
  </motion.li>
);
