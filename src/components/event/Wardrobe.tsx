import { Check, Lock } from "lucide-react";

import AvatarArt from "./AvatarArt";
import { ITEM_NAMES, SLOTS } from "./themes";
import { useDress } from "../../hooks/useLiveEvents";
import type { AvatarItem, AvatarLook, AvatarSlot, EventAvatar, LiveEvent } from "../../types";

interface Props {
  event: LiveEvent;
  avatar: EventAvatar;
  slot: AvatarSlot;
  /** What it takes to unlock one. */
  condition?: (item: EventAvatar["items"][number]) => string;
}

const without = (look: AvatarLook, slot: AvatarSlot): AvatarLook => {
  const rest = { ...look };
  delete rest[slot];
  return rest;
};

/** Everything there is for one slot, worn by their own avatar. What isn't theirs yet says what it takes. */
export function ItemChoices({ event, avatar, slot, condition }: Props) {
  const { dress, wearing, error } = useDress(event.id);
  const { name, none } = SLOTS.find((entry) => entry.slot === slot)!;
  const own = avatar.items.filter((item) => item.slot === slot);
  const pending = wearing?.[slot];
  const worn = pending ? (pending === "NONE" ? undefined : pending) : avatar.look[slot];
  // In front of a place only the place differs, and a hat hides nothing when the hair is what someone is choosing.
  const base: AvatarLook = slot === "HAIR" || slot === "HAIR_COLOR" ? without(avatar.look, "HAT") : avatar.look;

  const tile = (item: AvatarItem | null, label: string, unlocked: boolean, takes?: string) => {
    const on = (item ?? undefined) === worn;
    return (
      <li key={item ?? "none"}>
        <button
          type="button"
          aria-pressed={on}
          disabled={!unlocked}
          onClick={() => dress({ [slot]: item ?? "NONE" })}
          className={`relative flex h-full w-full cursor-pointer flex-col items-center rounded-xl p-2 text-center transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-default ${
            on ? "bg-sun text-night" : unlocked ? "bg-dusk text-white hover:brightness-125" : "bg-dusk/60 text-white"
          }`}
        >
          <AvatarArt look={item ? { ...base, [slot]: item } : without(base, slot)} scene={slot === "BACKDROP"} still className={`h-24 max-w-full sm:h-28 ${unlocked ? "" : "opacity-45"}`} />
          <span className="mt-1.5 text-sm font-bold leading-tight">{label}</span>
          {takes && <span className="mt-1 text-xs leading-snug text-white/90">{takes}</span>}
          {on && <Check className="absolute right-2 top-2 h-5 w-5" strokeWidth={4} aria-hidden="true" />}
          {!unlocked && <Lock className="absolute right-2 top-2 h-4 w-4" aria-label="Locked" />}
        </button>
      </li>
    );
  };

  return (
    <div role="group" aria-label={name}>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {none && tile(null, none, true)}
        {own.map((item) => tile(item.id, ITEM_NAMES[item.id], item.unlocked, item.unlocked ? undefined : condition?.(item)))}
      </ul>
      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-white p-3 font-semibold text-night">
          That wasn't saved. {error.message}
        </p>
      )}
    </div>
  );
}
