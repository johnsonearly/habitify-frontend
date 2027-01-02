import { useState } from "react";
import { useNavigate } from "react-router-dom";

import AvatarPlace from "./AvatarPlace";
import BoardPlace from "./BoardPlace";
import Lobby from "./Lobby";
import QuestPlace from "./QuestPlace";
import RewardPlace from "./RewardPlace";
import ReflectionPlace from "./ReflectionPlace";
import { QuestReveal } from "./Reveal";
import type { EventTheme } from "./themes";
import type { ApiError } from "../../api/errors";
import { endCelebration } from "../../hooks/useCelebration";
import { useHabitActions, type HabitActions } from "../../hooks/useHabitActions";
import { useHabits } from "../../hooks/useHabits";
import { useTakePart } from "../../hooks/useLiveEvents";
import { play } from "../../hooks/useSound";
import { useUser } from "../../hooks/useUser";
import { isMilestone } from "../../utils/rewards";
import type { HabitDTO, LiveEvent, Participation, Reward } from "../../types";

interface Props {
  event: LiveEvent;
  participation: Participation;
  theme: EventTheme;
  place: string | undefined;
  /** They came through the gate just now. */
  arrived: boolean;
  onSettled: () => void;
  /** They just planned it, to bring it here. */
  newHabitId?: string;
  onChanged: () => void;
}

/** What every place in the event gets. */
export interface GameProps {
  event: LiveEvent;
  participation: Participation;
  theme: EventTheme;
  /** All of their habits, the ones they play with, and of those the ones for today. */
  habits: HabitDTO[];
  mine: HabitDTO[];
  today: HabitDTO[];
  loading: boolean;
  error: ApiError | null;
  refetch: () => void;
  firstName: string | null;
  actions: HabitActions;
  takePart: ReturnType<typeof useTakePart>;
  onCheckIn: (habit: HabitDTO, minimum?: boolean) => void;
  newHabitId?: string;
  /** They joined just now. */
  arrived: boolean;
  onNewHabitSeen: () => void;
  onChanged: () => void;
}

const PLACES = { avatar: AvatarPlace, quests: QuestPlace, leaderboard: BoardPlace, rewards: RewardPlace, reflection: ReflectionPlace };

let turn = new Date().getDate(); // where in the list of lines to go on

/** Inside the event. Check-ins work the same in every place, and what they bring is shown over it. */
export default function Game({ event, participation, theme, place, arrived, newHabitId, onSettled, onChanged }: Props) {
  const navigate = useNavigate();
  const { habits, isLoading, error, refetch } = useHabits();
  const { user } = useUser();
  const actions = useHabitActions();
  const takePart = useTakePart(event.id);
  const [reveal, setReveal] = useState<{ reward: Reward; message: string } | null>(null);
  const [said, setSaid] = useState("");

  const mine = habits.filter(({ habitId }) => participation.habitIds.includes(habitId));

  const checkIn = async (habit: HabitDTO, minimum = false) => {
    const saved = await actions.checkIn(habit.habitId, minimum);
    if (!saved) return;
    endCelebration(); // the event has its own
    const { reward } = saved;
    if (reward?.event && (reward.event.quests.length > 0 || isMilestone(reward))) {
      setReveal({ reward, message: theme.questDone[turn++ % theme.questDone.length] });
      return;
    }
    play("done");
    setSaid(`${habit.title}: saved. ${reward ? `You earned ${reward.xp} XP.` : ""}`);
  };

  const closeReveal = () => {
    const finished = reveal?.reward.event?.completed;
    setReveal(null);
    if (finished) navigate(`/events/${event.id}/rewards`);
  };

  const Place = PLACES[place as keyof typeof PLACES] ?? Lobby;
  return (
    <>
      <p role="status" className="sr-only">
        {said}
      </p>
      <Place
        event={event}
        participation={participation}
        theme={theme}
        habits={habits}
        mine={mine}
        today={mine.filter(({ plannedToday }) => plannedToday)}
        loading={isLoading}
        error={error}
        refetch={refetch}
        firstName={user?.name?.trim().split(/\s+/)[0] || null}
        actions={actions}
        takePart={takePart}
        onCheckIn={(...args) => void checkIn(...args)}
        newHabitId={newHabitId}
        arrived={arrived}
        onNewHabitSeen={onSettled}
        onChanged={onChanged}
      />
      {reveal && <QuestReveal theme={theme} {...reveal} onClose={closeReveal} />}
    </>
  );
}
