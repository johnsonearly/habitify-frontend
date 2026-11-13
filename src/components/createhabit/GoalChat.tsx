import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp } from "lucide-react";

import SuggestionTags from "./SuggestionTags";
import {
  EMPTY_ANSWERS,
  GOAL_OPENER,
  detailPrompt,
  frequencyPrompt,
  needsDetail,
  needsFrequency,
  summaryPrompt,
  toGoalDescription,
  type GoalAnswers,
  type Prompt,
  type Stage,
} from "./goalConversation";

interface Message {
  id: number;
  from: "bot" | "user";
  text: string;
}

interface GoalChatProps {
  /** Called once the user confirms. Resolves true if the habit was created (the page then navigates away). */
  onConfirm: (goalDescription: string) => Promise<boolean>;
}

const TYPING_DELAY_MS = 650;
const CONFIRM_YES = "Yes, build my plan";
const CONFIRM_EDIT = "Let me change something";
const RETRY = "Try again";

const GoalChat = ({ onConfirm }: GoalChatProps) => {
  const [messages, setMessages] = useState<Message[]>([{ id: 0, from: "bot", text: GOAL_OPENER.text }]);
  const [quickReplies, setQuickReplies] = useState<string[]>(GOAL_OPENER.quickReplies);
  const [stage, setStage] = useState<Stage>("goal");
  const [answers, setAnswers] = useState<GoalAnswers>(EMPTY_ANSWERS);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");

  const generating = stage === "generating";
  const nextId = useRef(1);
  const submitting = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing, generating]);

  const push = useCallback((from: Message["from"], text: string) => {
    setMessages((prev) => [...prev, { id: nextId.current++, from, text }]);
  }, []);

  /** Show the typing indicator briefly, then post the bot's next message. */
  const botSays = useCallback(
    (prompt: Prompt, nextStage: Stage) => {
      setQuickReplies([]);
      setTyping(true);
      timer.current = setTimeout(() => {
        setTyping(false);
        push("bot", prompt.text);
        setQuickReplies(prompt.quickReplies);
        setStage(nextStage);
        inputRef.current?.focus();
      }, TYPING_DELAY_MS);
    },
    [push],
  );

  const generate = async (finalAnswers: GoalAnswers) => {
    if (submitting.current) return; // never submit twice while a request is running
    submitting.current = true;

    setStage("generating");
    setQuickReplies([]);

    const ok = await onConfirm(toGoalDescription(finalAnswers));

    // On success the page navigates to the dashboard, so there is nothing left to show here.
    if (ok) return;

    submitting.current = false;
    push(
      "bot",
      "Hmm, I couldn't put your habit together just now. Your answers are saved, so you can try again whenever you're ready.",
    );
    setQuickReplies([RETRY]);
    setStage("confirm");
  };

  const goToFrequencyOrConfirm = (next: GoalAnswers) => {
    if (needsFrequency(`${next.goal} ${next.detail}`)) {
      botSays(frequencyPrompt(next), "frequency");
    } else {
      botSays(summaryPrompt(next), "confirm");
    }
  };

  const handleReply = (rawText: string) => {
    const text = rawText.trim();
    if (!text || typing || stage === "generating") return;

    push("user", text);
    setInput("");

    switch (stage) {
      case "goal": {
        const next = { ...EMPTY_ANSWERS, goal: text };
        setAnswers(next);
        if (needsDetail(text)) botSays(detailPrompt(text), "detail");
        else goToFrequencyOrConfirm(next);
        break;
      }
      case "detail": {
        const next = { ...answers, detail: text };
        setAnswers(next);
        goToFrequencyOrConfirm(next);
        break;
      }
      case "frequency": {
        const next = { ...answers, frequency: text };
        setAnswers(next);
        botSays(summaryPrompt(next), "confirm");
        break;
      }
      case "confirm": {
        if (text === CONFIRM_YES || text === RETRY) {
          void generate(answers);
        } else if (text === CONFIRM_EDIT) {
          setAnswers(EMPTY_ANSWERS);
          botSays(
            { text: "No problem. What would you like to work towards instead?", quickReplies: GOAL_OPENER.quickReplies },
            "goal",
          );
        } else {
          // Free-text in the confirm step is treated as a correction to the goal.
          const next = { ...answers, detail: [answers.detail, text].filter(Boolean).join(", ") };
          setAnswers(next);
          botSays(summaryPrompt(next), "confirm");
        }
        break;
      }
      default:
        break;
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleReply(input);
  };

  const inputDisabled = typing || generating;
  const placeholder =
    stage === "goal" ? "I want to become more consistent with..." : "Type your answer...";

  return (
    <div className="flex flex-col rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
      <div
        className="flex max-h-[28rem] min-h-72 flex-col gap-3 overflow-y-auto pr-1"
        role="log"
        aria-live="polite"
        aria-label="Conversation with SquadUp"
      >
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
            <p
              className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-6 sm:text-base ${
                m.from === "user" ? "bg-green-600 text-white" : "bg-gray-100 text-gray-800"
              }`}
            >
              {m.text}
            </p>
          </div>
        ))}

        {(typing || generating) && (
          <div className="flex justify-start">
            <div
              className="flex items-center gap-2 rounded-2xl bg-gray-100 px-4 py-3 text-sm leading-6 text-gray-800 sm:text-base"
              aria-label={generating ? undefined : "SquadUp is typing"}
            >
              {generating && <span>Putting your habit together</span>}
              <span className="flex items-center gap-1" aria-hidden="true">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {quickReplies.length > 0 && !typing && (
        <SuggestionTags suggestions={quickReplies} onSelect={handleReply} />
      )}

      <form onSubmit={handleSubmit} className="mt-5 flex items-center gap-3">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={inputDisabled}
          placeholder={placeholder}
          maxLength={500}
          aria-label="Your reply"
          className="h-12 w-full rounded-2xl border border-gray-200 px-5 text-sm outline-none transition focus:border-green-500 disabled:opacity-50 sm:text-base"
        />
        <button
          type="submit"
          disabled={inputDisabled || !input.trim()}
          aria-label="Send"
          className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-green-600 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      </form>
    </div>
  );
};

export default GoalChat;
