import { useOutletContext } from "react-router-dom";

/** What the dashboard layout hands to the pages inside it. */
export interface DashboardOutlet {
  signOut: () => Promise<void>;
}

export const useDashboardOutlet = () => useOutletContext<DashboardOutlet>();
