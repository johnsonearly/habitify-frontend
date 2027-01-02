import { create } from "zustand";

const KEY = "squadup:event-sound";

type Jingle = "on" | "enter" | "done" | "quest" | "evolve" | "finish";

/** Notes in Hz, one after the other. Made on the spot, so there is nothing to download. */
const JINGLES: Record<Jingle, number[]> = {
  on: [660],
  enter: [392, 523, 659],
  done: [523, 659],
  quest: [523, 659, 784, 1047],
  evolve: [392, 523, 659, 523, 659, 784, 1047],
  finish: [523, 523, 523, 659, 784, 659, 784, 1047],
};
const NOTE_SECONDS = 0.11;
const VOLUME = 0.05;

/** Off until someone turns it on. */
export const useSound = create<{ on: boolean }>(() => ({ on: localStorage.getItem(KEY) === "on" }));

let context: AudioContext | null = null;

export const play = (jingle: Jingle): void => {
  if (!useSound.getState().on) return;
  try {
    context ??= new AudioContext();
    void context.resume();
    const start = context.currentTime + 0.02;
    JINGLES[jingle].forEach((frequency, i) => {
      const at = start + i * NOTE_SECONDS;
      const note = context!.createOscillator();
      const volume = context!.createGain();
      note.type = "triangle";
      note.frequency.value = frequency;
      volume.gain.setValueAtTime(VOLUME, at);
      volume.gain.exponentialRampToValueAtTime(0.0001, at + NOTE_SECONDS * 1.8);
      note.connect(volume).connect(context!.destination);
      note.start(at);
      note.stop(at + NOTE_SECONDS * 2);
    });
  } catch {
    // No sound in this browser. Nothing depends on it.
  }
};

export const toggleSound = (): void => {
  const on = !useSound.getState().on;
  localStorage.setItem(KEY, on ? "on" : "off");
  useSound.setState({ on });
  play("on");
};
