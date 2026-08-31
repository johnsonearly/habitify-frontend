export const badgeData = {
  level: 4,
  xpCurrent: 275,
  xpTarget: 400,
  totalPoints: 275,

  badges: [
    {
      id: 1,
      name: "7-day reader",
      description: "Completed reading habit for 7 consecutive days",
      earnedAt: "Day 7",
      unlocked: true,
    },
    {
      id: 2,
      name: "First streak",
      description: "Built your first consistency streak",
      earnedAt: "Day 3",
      unlocked: true,
    },
    {
      id: 3,
      name: "14-day warrior",
      description: "Maintain a 14-day habit streak",
      earnedAt: null,
      unlocked: false,
    },
    {
      id: 4,
      name: "Consistency master",
      description: "Reach 30 days without breaking streak",
      earnedAt: null,
      unlocked: false,
    },
  ],
};