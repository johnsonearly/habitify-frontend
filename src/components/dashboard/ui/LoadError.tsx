import { Link } from "react-router-dom";
import { TriangleAlert } from "lucide-react";

import Button from "./Button";
import EmptyState from "./EmptyState";
import { buttonClass } from "./buttonStyles";
import type { ApiError } from "../../../api/errors";

interface Props {
  title: string;
  error: ApiError;
  onRetry?: () => void;
}

export default function LoadError({ title, error, onRetry }: Props) {
  return (
    <EmptyState
      icon={TriangleAlert}
      title={title}
      description={error.message}
      action={
        error.kind === "unauthenticated" ? (
          <Link to="/signin" className={buttonClass("primary")}>
            Sign in
          </Link>
        ) : (
          <Button variant="primary" onClick={onRetry}>
            Try again
          </Button>
        )
      }
    />
  );
}
