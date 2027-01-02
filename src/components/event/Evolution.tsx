import { Check } from "lucide-react";

import AvatarArt from "./AvatarArt";
import { STAGE_LOOKS } from "./art/avatar";
import type { EventTheme } from "./themes";
import type { AvatarLook } from "../../types";

interface Props {
  theme: EventTheme;
  /** Days each stage takes. */
  goals: number[];
  /** Whose it is. Without it, someone made up. */
  self?: AvatarLook;
  /** How far they are, from 1. */
  reached?: number;
  describe?: (stage: number) => string;
}

/** The same person five times, from the first day to the last stage. */
export default function Evolution({ theme, goals, self = {}, reached, describe }: Props) {
  return (
    <ol className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
      {theme.stages.map(({ name, text }, i) => {
        const has = reached !== undefined && i < reached;
        return (
          <li key={name} className="flex items-center gap-4 lg:block">
            <AvatarArt look={{ ...STAGE_LOOKS[i], ...self }} still className="h-32 w-28 shrink-0 lg:h-52 lg:w-full" />
            <div className="lg:mt-4">
              <h3 className="font-game text-lg uppercase leading-tight xl:text-xl">{name}</h3>
              <p className="mt-1 flex items-center gap-1.5 font-bold">
                {has && i > 0 && <Check className="h-5 w-5" strokeWidth={4} aria-hidden="true" />}
                {i === 0 ? "Where everyone starts" : has ? "Reached" : `${goals[i]} days of showing up`}
              </p>
              <p className="mt-1 text-sm leading-relaxed">{describe?.(i + 1) ?? text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
