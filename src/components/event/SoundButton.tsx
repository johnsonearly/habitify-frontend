import { Volume2, VolumeX } from "lucide-react";

import { toggleSound, useSound } from "../../hooks/useSound";

export default function SoundButton() {
  const on = useSound((state) => state.on);
  const Icon = on ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={on}
      className="flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-dusk px-3 text-sm font-semibold text-white transition hover:brightness-125 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
      <span className="max-lg:sr-only">Sound {on ? "on" : "off"}</span>
    </button>
  );
}
