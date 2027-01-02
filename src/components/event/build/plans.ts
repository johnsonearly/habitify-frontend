import { guessCategory } from "../../createhabit/suggestions";
import { laneFor } from "../../../utils/events";
import type { GameDraft } from "../../../utils/habitDraft";
import type { AvatarItem, AvatarLook, HabitCategory, Lane } from "../../../types";
import { STAGE_LOOKS } from "../art/avatar";

/** Ideas for each lane. The minutes in them move to their own field, where they can be made smaller. */
export const LANE_IDEAS: Record<Lane, string[]> = {
  FITNESS: ["Exercise for 30 minutes", "Go for a walk", "Drink more water", "Stretch for 10 minutes"],
  LEARNING: ["Read for 20 minutes", "Study for 60 minutes", "Practise coding", "Review my notes"],
  PRODUCTIVITY: ["Plan my day", "Work on my project for 30 minutes", "Tidy my desk", "Write down what I spend"],
  GROWTH: ["Write in my journal", "Practise a language for 15 minutes", "Call someone I care about", "Draw for 15 minutes"],
  WELLNESS: ["Meditate for 5 minutes", "Go to bed on time", "Take a walk without my phone", "Breathe for 2 minutes"],
};

const USUAL: Record<Lane, HabitCategory> = {
  FITNESS: "HEALTH_FITNESS",
  LEARNING: "LEARNING_EDUCATION",
  PRODUCTIVITY: "PRODUCTIVITY",
  GROWTH: "LIFESTYLE",
  WELLNESS: "MENTAL_WELLNESS",
};

/** The habit's own category, as long as it's in the lane they picked. */
export const categoryFor = (title: string, lane: Lane): HabitCategory => {
  const guess = guessCategory(title);
  return laneFor(guess) === lane ? guess : USUAL[lane];
};

export const SKINS: AvatarItem[] = ["SKIN_1", "SKIN_2", "SKIN_3", "SKIN_4", "SKIN_5", "SKIN_6"];
export const HAIRS: AvatarItem[] = ["HAIR_SHORT", "HAIR_AFRO", "HAIR_BUN", "HAIR_LONG", "HAIR_LOCS", "HAIR_SCARF", "HAIR_PONYTAIL", "HAIR_BRAIDS", "HAIR_PUFFS"];

/** The looks, each with the hair it starts with. Every hair goes with both. */
export const BODIES: { body: AvatarItem; hair: AvatarItem }[] = [
  { body: "BODY_FEMALE", hair: "HAIR_PONYTAIL" },
  { body: "BODY_MALE", hair: "HAIR_SHORT" },
];

/** Their character on the first day. */
export const starterLook = ({ body, skin, hair }: GameDraft): AvatarLook => ({ ...STAGE_LOOKS[0], BODY: body ?? "BODY_MALE", SKIN: skin, HAIR: hair, HAIR_COLOR: "COLOR_BLACK" });
