import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import CreateHabitNavbar from "../components/createhabit/CreateHabitNavbar";
import ProgressChecklist from "../components/createhabit/ProgressCheckList";
import SquadMemberCard from "../components/grouppage/SquadMemberCard";
import WhatNextCard from "../components/grouppage/WhatNextCard";
import TransitionLink from "../layout/TransitionLink";

import { getGroup } from "../api/services/squads.service";
import type { GroupTableDTO } from "../types";

/** `others` leaves out the person reading. */
const describeMatch = (others: number) => {
  if (others < 1) return "You're the first one here. Others with similar goals can join you.";
  return `We matched you with ${others} ${others === 1 ? "other person" : "other people"} working toward similar goals.`;
};

const SquadMatchPage = () => {
  const { groupId } = useParams<{ groupId: string }>();

  const [group, setGroup] = useState<GroupTableDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const steps = [
    {
      title: "Your goal",
      completed: true,
    },
    {
      title: "Your habit plan",
      completed: true,
    },
    {
      title: "Meet your squad",
      completed: true,
    },
  ];

  useEffect(() => {
    const loadGroup = async () => {
      if (!groupId) {
        setError("Group ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        setGroup(await getGroup(groupId));
      } catch (error) {
        console.error("Failed to load group:", error);
        setError("Failed to load your squad.");
      } finally {
        setLoading(false);
      }
    };

    loadGroup();
  }, [groupId]);

  return (
    <div className="min-h-screen bg-gray-50">
      <CreateHabitNavbar />

      <div className="mx-auto grid max-w-7xl gap-8 px-8 py-10 lg:grid-cols-3">

        {/* LEFT SIDE */}
        <div className="space-y-8 lg:col-span-2">

          {/* Progress */}
          <ProgressChecklist steps={steps} />

          {/* Squad Intro */}
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-gray-900">
              Your squad is ready
            </h1>

            <p className="mt-4 max-w-2xl text-lg leading-8 text-gray-600">
              {group
                ? describeMatch(group.groupMembers.length - 1)
                : "We're finding people working toward similar goals."}{" "}
              You can share as much or as little as you like.
            </p>
          </div>

          {/* Squad Group Card */}
          <div className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm">

            {/* Loading */}
            {loading && (
              <div className="py-10 text-center">
                <p className="text-gray-500">
                  Finding your squad...
                </p>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="py-10 text-center">
                <p className="text-sm text-red-600">
                  {error}
                </p>
              </div>
            )}

            {/* Group */}
            {!loading && !error && group && (
              <>
                {/* Group Header */}
                <div className="mb-8">
                  <div className="inline-flex rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-700">
                    {group.groupTitle}
                  </div>
                </div>

                {/* Members */}
                <div className="space-y-5">
                  {group.groupMembers.length > 0 ? (
                    group.groupMembers.map((member, index) => (
                      <SquadMemberCard
                        key={index} // names can repeat, and the list never reorders
                        initials={member.initials}
                        name={member.name}
                        description={member.description}
                      />
                    ))
                  ) : (
                    <p className="text-gray-500">
                      No squad members found.
                    </p>
                  )}
                </div>

                {/* Continue */}
                <TransitionLink
                  to="/dashboard"
                  className="mt-8 inline-flex h-14 items-center rounded-2xl bg-green-600 px-8 font-semibold text-white transition hover:bg-green-700"
                >
                  Go to Dashboard
                </TransitionLink>
              </>
            )}
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div>
          <div className="sticky top-8">

            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                What happens next
              </h2>

              <p className="mt-2 text-gray-600">
                What to expect from here.
              </p>
            </div>

            <div className="space-y-5">
              <WhatNextCard
                title="Check in when you're done"
                description="Your squad sees only what you chose to share. You can change that on the squad page."
              />

              <WhatNextCard
                title="Miss a day? Carry on"
                description="You can move a session, do the small version, or simply pick it up next time."
              />

              <WhatNextCard
                title="Unlock milestones"
                description="If you chose to build up gradually, the next stage opens as you complete sessions."
              />
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default SquadMatchPage;