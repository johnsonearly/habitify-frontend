import { SlidersHorizontal } from "lucide-react";

import EmptyState from "../../components/dashboard/ui/EmptyState";
import PageHeader from "../../components/dashboard/ui/PageHeader";
import Panel from "../../components/dashboard/ui/Panel";

// Settings has no backend support yet, so this page says so rather than showing controls that do nothing.
export default function SettingsPage() {
  return (
    <div className="space-y-10">
      <PageHeader title="Settings" subtitle="Make SquadUp work the way you do." />

      <Panel>
        <EmptyState
          icon={SlidersHorizontal}
          title="Nothing to tweak just yet"
          description="Account and notification settings are on the way. Until then, everything runs on its defaults."
        />
      </Panel>
    </div>
  );
}
