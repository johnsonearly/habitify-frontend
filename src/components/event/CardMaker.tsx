import { useEffect, useId, useRef, useState } from "react";
import { Download, Share2 } from "lucide-react";
import toast from "react-hot-toast";

import { avatarScene } from "./art/avatar";
import { CARD, cardAlt, drawCard, toPng, type CardText } from "./drawCard";
import { gameButton } from "./gameStyles";
import type { EventTheme } from "./themes";
import { recordEvent } from "../../api/services/notifications.service";
import { cardHeadlines, describeDates, formatPercent } from "../../utils/events";
import type { LiveEvent, Participation } from "../../types";

const MAX_LENGTH = 60;

interface Props {
  theme: EventTheme;
  event: LiveEvent;
  participation: Participation;
  /** Which story to start with. */
  initialStory: string;
  /** Only put on the card when they ask for it. */
  firstName: string | null;
}

const canShare = (file: File) => typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });

const choice = "min-h-11 cursor-pointer rounded-lg px-4 py-2 text-left text-sm font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";

/** A card to keep or share. It never names a habit: the words are picked here, or typed by the person themselves. */
export default function CardMaker({ theme, event, participation, initialStory, firstName }: Props) {
  const ids = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headlines = cardHeadlines(event.name, participation, theme.stages.map(({ name }) => name));
  const [headline, setHeadline] = useState(headlines[0]);
  const [story, setStory] = useState(() => theme.stories.find(({ id }) => id === initialStory) ?? theme.stories[0]);
  const [withStory, setWithStory] = useState(true);
  const [me, setMe] = useState(story.me);
  const [withName, setWithName] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [failed, setFailed] = useState(false);

  const text: CardText = {
    headline,
    eventName: event.name,
    dates: describeDates(event),
    stage: theme.stages[participation.avatar.stage - 1].name,
    numbers: [
      { value: participation.done, label: participation.done === 1 ? "day" : "days" },
      ...(participation.score.percent === null ? [] : [{ value: formatPercent(participation.score.percent), label: "consistent" }]),
      { value: participation.questsCompleted, label: participation.questsCompleted === 1 ? "quest" : "quests" },
    ],
    story: withStory ? { others: story.others, me: me.trim() || story.me } : null,
    cheer: theme.cheer,
    name: withName ? firstName : null,
  };
  const alt = cardAlt(text);
  const badge = participation.status === "COMPLETED" ? theme.badge : null;
  const filename = `squadup-${event.id}.png`;

  // Drawn again after every change. The file is ready before anyone taps Share: iPhones only allow sharing straight from a tap.
  useEffect(() => {
    let current = true;
    const canvas = canvasRef.current!;
    const scratch = document.createElement("canvas");
    drawCard(scratch, text, { world: avatarScene(participation.avatar.look, "cheering"), badge })
      .then(() => toPng(scratch))
      .then((blob) => {
        if (!current) return;
        canvas.width = CARD.width;
        canvas.height = CARD.height;
        canvas.getContext("2d")!.drawImage(scratch, 0, 0);
        setFile(new File([blob], filename, { type: "image/png" }));
        setFailed(false);
      })
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `alt` changes whenever anything in `text` does, and the look by what is in it
  }, [alt, theme, badge, filename, JSON.stringify(participation.avatar.look)]);

  const download = (picture: File) => {
    const url = URL.createObjectURL(picture);
    const link = document.createElement("a");
    link.href = url;
    link.download = picture.name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    recordEvent("LIVE_EVENT_CARD_MADE");
  };

  const share = async (picture: File) => {
    try {
      await navigator.share({ files: [picture] });
      recordEvent("LIVE_EVENT_CARD_MADE");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return; // they changed their mind
      toast.error("Sharing didn't work here. You can download the card instead.");
    }
  };

  return (
    <div className="flex flex-col gap-8 md:flex-row md:gap-12">
      <canvas ref={canvasRef} width={CARD.width} height={CARD.height} role="img" aria-label={alt} className="aspect-9/16 w-64 shrink-0 self-center bg-dusk md:w-80 md:self-start" />
      <div className="min-w-0 flex-1 space-y-7">
        <Choices label="Your headline" options={headlines} chosen={headline} onChoose={setHeadline} />
        <div>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
            <input type="checkbox" checked={withStory} onChange={() => setWithStory((on) => !on)} className="h-5 w-5 accent-lime" />
            Tell them what you were doing
          </label>
          {withStory && (
            <div className="mt-3 space-y-4">
              <Choices
                label="Pick your story"
                options={theme.stories.map(({ label }) => label)}
                chosen={story.label}
                onChoose={(label) => {
                  const picked = theme.stories.find((option) => option.label === label)!;
                  setStory(picked);
                  setMe(picked.me);
                }}
              />
              <div>
                <label htmlFor={`${ids}-me`} className="font-semibold">
                  In your own words
                </label>
                <input
                  id={`${ids}-me`}
                  value={me}
                  onChange={(e) => setMe(e.target.value)}
                  maxLength={MAX_LENGTH}
                  placeholder={story.me}
                  className="mt-2 h-12 w-full rounded-lg bg-white px-4 text-base text-night outline-none placeholder:text-gray-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-lime"
                />
              </div>
            </div>
          )}
        </div>
        {firstName && (
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
            <input type="checkbox" checked={withName} onChange={() => setWithName((on) => !on)} className="h-5 w-5 accent-lime" />
            Put my first name on it
          </label>
        )}
        {failed ? (
          <p role="alert">We couldn't make the card in this browser.</p>
        ) : (
          <div className="flex flex-wrap gap-4">
            {file && canShare(file) && (
              <button type="button" onClick={() => void share(file)} className={gameButton("lime")}>
                <Share2 className="h-5 w-5" aria-hidden="true" />
                Share
              </button>
            )}
            <button type="button" disabled={!file} onClick={() => file && download(file)} className={gameButton(file && canShare(file) ? "white" : "lime")}>
              <Download className="h-5 w-5" aria-hidden="true" />
              Download
            </button>
          </div>
        )}
        <p className="text-sm text-white/80">Made on your device. It only leaves it if you share it, and it never names your habits.</p>
      </div>
    </div>
  );
}

function Choices({ label, options, chosen, onChoose }: { label: string; options: string[]; chosen: string; onChoose: (option: string) => void }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="font-semibold">
        {label}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={option === chosen} onClick={() => onChoose(option)} className={`${choice} ${option === chosen ? "bg-sun text-night" : "bg-dusk text-white hover:brightness-125"}`}>
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
