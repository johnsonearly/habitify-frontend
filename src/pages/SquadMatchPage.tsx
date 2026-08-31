import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import CreateHabitNavbar from "../components/createhabit/CreateHabitNavbar";
import ProgressChecklist from "../components/createhabit/ProgressCheckList";
import SquadMemberCard from "../components/grouppage/SquadMemberCard";
import WhatNextCard from "../components/grouppage/WhatNextCard";
import TransitionLink from "../layout/TransitionLink";

import api from "../api/axios";
import type { GroupTableDTO, SuccessResponse } from "../types";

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

        const response = await api.get<SuccessResponse<GroupTableDTO>>(
          `/api/v1/group/${groupId}`
        );

        setGroup(response.data.data);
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
                ? `We matched you with ${group.groupMembers.length} ${
                    group.groupMembers.length === 1 ? "person" : "people"
                  } working toward similar goals.`
                : "We're finding people working toward similar goals."}{" "}
              You will keep each other consistent every single day.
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
                    group.groupMembers.map((member) => (
                      <SquadMemberCard
                        key={member.name}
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
                  className="inline-block"
                >
                  <button
                    type="button"
                    className="mt-8 h-14 cursor-pointer rounded-2xl bg-green-600 px-8 font-semibold text-white transition hover:bg-green-700"
                  >
                    Go to Dashboard
                  </button>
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
                Here’s how your accountability journey begins.
              </p>
            </div>

            <div className="space-y-5">
              <WhatNextCard
                title="Check in daily"
                description="Log your progress every day. Your squad can see if you showed up."
              />

              <WhatNextCard
                title="Build your streak"
                description="Every day you check in your streak grows. Miss two days and your squad gets a nudge."
              />

              <WhatNextCard
                title="Unlock milestones"
                description="Complete phases, earn badges, and level up as your habit gets stronger."
              />
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default SquadMatchPage;