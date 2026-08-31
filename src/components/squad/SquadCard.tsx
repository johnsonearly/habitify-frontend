import { useMemo, useState, useEffect } from "react";
import HabitSelector from "../habit/HabitSelector";
import SquadMember from "./SquadMember";
import NudgeButton from "./NudgeButton";
import type { HabitSquad } from "../../types";

interface Props {
  squads: HabitSquad[];
}

export default function SquadCard({ squads }: Props) {
  // 1. Initialize state safely
  const [selectedHabit, setSelectedHabit] = useState<string | undefined>(() => {
    return squads && squads.length > 0 ? squads[0].habitName : undefined;
  });

  // 2. Sync state when async squads data actually arrives
  useEffect(() => {
    if (!selectedHabit && squads && squads.length > 0) {
      setSelectedHabit(squads[0].habitName);
    }
  }, [squads, selectedHabit]);

  // 3. Find the selected squad safely
  const squad = useMemo(() => {
    if (!selectedHabit || !squads) return null;
    return squads.find((s) => s.habitName === selectedHabit) || null;
  }, [selectedHabit, squads]);

  // 4. Fallback UI if data hasn't loaded yet
  if (!squad) {
    return (
      <div className="rounded-2xl bg-white p-6 text-emerald-700/60 text-center border border-emerald-100 shadow-sm animate-pulse font-medium">
        Loading squad data...
      </div>
    );
  }

  // 5. Safely pull members now that we know 'squad' definitely exists
  const memberToNudge = squad.members.find((m) => !m.checkedIn);

  return (
    <div className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100/80 shadow-md shadow-emerald-950/[0.03] transition-all duration-300 hover:shadow-lg hover:border-emerald-200/60">
      
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-emerald-50">
        <div>
          <span className="text-xs font-bold tracking-wider text-emerald-600/75 uppercase">Active Squad</span>
          <div className="flex items-center gap-1 mt-0.5">
            <HabitSelector
              habits={squads.flatMap((s) => s.habitName ? [s.habitName] : [])}
              selected={selectedHabit ?? ""}
              onChange={setSelectedHabit}
            />
          </div>
        </div>
        
        {/* Quick stat indicator badge */}
        <div className="self-start sm:self-center px-3 py-1.5 rounded-full bg-emerald-50 text-xs font-semibold text-emerald-700 border border-emerald-100/70">
          {squad.members.filter(m => m.checkedIn).length}/{squad.members.length} Checked In
        </div>
      </div>

      {/* Members Grid Layout */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-6">
        {squad.members.map((member) => (
          <div 
            key={member.id} 
            className={`p-4 rounded-xl border flex flex-col items-center justify-center transition-all duration-200 
              ${member.checkedIn 
                ? 'bg-emerald-50/[0.3] border-emerald-100/70 hover:bg-emerald-50/[0.6]' 
                : 'bg-slate-50/50 border-slate-100 hover:bg-slate-50'
              }`}
          >
            <SquadMember member={member} />
          </div>
        ))}
      </div>

      {/* Action/Nudge Footer Banner */}
      {memberToNudge && (
        <div className="mt-6 pt-5 border-t border-emerald-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-sm text-slate-500 font-medium">
            Keep the momentum going! Someone hasn't checked in today.
          </p>
          <div className="w-full sm:w-auto">
            <NudgeButton memberName={memberToNudge.name} onClick={() => {}} />
          </div>
        </div>
      )}
    </div>
  );
}