import { create } from "zustand";

/** Chrome, Edge and Samsung Internet send this when the app can be installed. It isn't in TypeScript's own types. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface InstallState {
  /** The browser's own question, kept until someone asks for it. */
  prompt: InstallPromptEvent | null;
  installed: boolean;
}

const runsAsApp = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** iPads say they are Macs, but only iPads have a touch screen. */
const isAppleMobile = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

const useInstallState = create<InstallState>(() => ({ prompt: null, installed: false }));

/** Has to run before React does: the browser sends its event once, early. */
export const watchInstall = (): void => {
  useInstallState.setState({ installed: runsAsApp() });
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // no banner of the browser's own; we ask at a better moment
    useInstallState.setState({ prompt: event as InstallPromptEvent });
  });
  window.addEventListener("appinstalled", () => useInstallState.setState({ prompt: null, installed: true }));
};

/** How this browser installs SquadUp: with its own question, by hand on an iPhone or iPad, or not at all. */
export const useInstall = () => {
  const { prompt, installed } = useInstallState();
  const way: "prompt" | "by-hand" | null = installed ? null : prompt ? "prompt" : isAppleMobile() ? "by-hand" : null;

  const ask = async (): Promise<boolean> => {
    if (!prompt) return false;
    useInstallState.setState({ prompt: null }); // each event can only be used once
    return (await prompt.prompt()).outcome === "accepted";
  };

  return { way, installed, ask };
};
