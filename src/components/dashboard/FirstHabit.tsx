import { Link } from "react-router-dom";
import { Sprout } from "lucide-react";

import EmptyState from "./ui/EmptyState";
import { buttonClass } from "./ui/buttonStyles";

export default function FirstHabit() {
  return (
    <EmptyState
      icon={Sprout}
      title="Nothing on your habit list yet"
      description="Let's start with one small win. Pick something you could manage even on a busy day."
      action={
        <Link to="/create-habit" data-tour="first-habit" className={buttonClass("primary")}>
          Plan my first habit
        </Link>
      }
    />
  );
}
