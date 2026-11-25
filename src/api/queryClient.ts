import { QueryClient } from "@tanstack/react-query";

import { isRetryable } from "./errors";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => failureCount < 1 && isRetryable(error),
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});
