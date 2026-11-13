// Pure conversation logic for the goal chat. No UI, no network.
// The final output is a single plain-text goal description, which is sent
// unchanged to the existing `generate-habits` endpoint as `rawGoalDescription`.

export type Stage = "goal" | "detail" | "frequency" | "confirm" | "generating";

export interface GoalAnswers {
  goal: string;
  detail: string;
  frequency: string;
}

export interface Prompt {
  text: string;
  quickReplies: string[];
}

export const EMPTY_ANSWERS: GoalAnswers = { goal: "", detail: "", frequency: "" };

export const GOAL_OPENER: Prompt = {
  text: "Hey! What would you like to work towards?",
  quickReplies: [
    "Wake up earlier",
    "Read more books",
    "Exercise consistently",
    "Reduce screen time",
    "Journal every morning",
  ],
};

interface Topic {
  match: RegExp;
  ack: string;
  detailQuestion: string;
  detailReplies: string[];
}

const TOPICS: Topic[] = [
  {
    match: /gym|exercis|workout|fitness|run|train|lift|sport|health/i,
    ack: "That's a great place to start!",
    detailQuestion: "Are you thinking about working out at home, going to the gym, or a bit of both?",
    detailReplies: ["At home", "Going to the gym", "A bit of both"],
  },
  {
    match: /read|book/i,
    ack: "Love that.",
    detailQuestion: "Is there a certain kind of reading you want to make time for?",
    detailReplies: ["Fiction", "Self-improvement", "Study material", "Anything really"],
  },
  {
    match: /wake|sleep|morning|early|bed/i,
    ack: "A good routine here changes everything.",
    detailQuestion: "What time would you ideally like to be up or in bed by?",
    detailReplies: ["Up by 6am", "Up by 7am", "In bed by 11pm"],
  },
  {
    match: /study|revis|exam|learn|course|code|coding|language|homework/i,
    ack: "Nice, consistency really pays off with this one.",
    detailQuestion: "What are you studying or learning right now?",
    detailReplies: ["Coding", "A language", "My degree", "A new skill"],
  },
  {
    match: /screen|phone|social media|scroll/i,
    ack: "That's a tough one, and it's worth it.",
    detailQuestion: "What would you rather be doing with that time?",
    detailReplies: ["Reading", "Exercising", "Sleeping better", "Being more present"],
  },
  {
    match: /journal|write|gratitude|reflect|meditat|mindful/i,
    ack: "A small daily habit that adds up fast.",
    detailQuestion: "When in the day would this feel easiest to fit in?",
    detailReplies: ["Morning", "Afternoon", "Evening"],
  },
];

const GENERIC_TOPIC: Topic = {
  match: /./,
  ack: "That's a great place to start!",
  detailQuestion: "What would making progress on that look like for you?",
  detailReplies: [],
};

const FREQUENCY_REPLIES = ["2 days a week", "3 days a week", "5 days a week", "Every day"];
const FREQUENCY_ALREADY_STATED = /every\s*(single\s*)?(day|morning|night|evening)|daily|\b\d+\s*(x|times|days|sessions)\b|(once|twice) a (day|week)|weekly/i;

const topicFor = (goal: string): Topic => TOPICS.find((t) => t.match.test(goal)) ?? GENERIC_TOPIC;

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** Ask a follow-up about the goal only when it's short enough to be unclear. */
export const needsDetail = (goal: string): boolean => wordCount(goal) < 12;

export const needsFrequency = (text: string): boolean => !FREQUENCY_ALREADY_STATED.test(text);

export const detailPrompt = (goal: string): Prompt => {
  const topic = topicFor(goal);
  return {
    text: `${topic.ack} ${topic.detailQuestion}`,
    quickReplies: topic.detailReplies,
  };
};

export const frequencyPrompt = (answers: GoalAnswers): Prompt => ({
  text: answers.detail
    ? "Got it. How many days a week do you realistically think you can commit to?"
    : `${topicFor(answers.goal).ack} How many days a week do you realistically think you can commit to?`,
  quickReplies: FREQUENCY_REPLIES,
});

export const summaryPrompt = (answers: GoalAnswers): Prompt => {
  const lines = [`Goal: ${answers.goal}`];
  if (answers.detail) lines.push(`Details: ${answers.detail}`);
  if (answers.frequency) lines.push(`Commitment: ${answers.frequency}`);
  return {
    text: `Perfect. Here's what I've got:\n\n${lines.join("\n")}\n\nDoes that sound right?`,
    quickReplies: ["Yes, build my plan", "Let me change something"],
  };
};

/** Combine the conversation into the single description the API expects. */
export const toGoalDescription = (answers: GoalAnswers): string => {
  const parts = [answers.goal.trim()];
  if (answers.detail) parts.push(`More detail: ${answers.detail.trim()}`);
  if (answers.frequency) parts.push(`I can realistically commit to: ${answers.frequency.trim()}`);
  return parts.join(". ");
};
