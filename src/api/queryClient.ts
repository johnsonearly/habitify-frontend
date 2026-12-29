import { QueryClient } from "@tanstack/react-query";

import { isRetryable } from "./errors";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => failureCount < 1 && navigator.onLine && isRetryable(error),
      refetchOnWindowFocus: false,
      staleTime: 30_000,
      // Without a connection, say so straight away. The default waits silently, which looks like endless loading.
      networkMode: "always",
      refetchOnReconnect: true,
    },
    mutations: { networkMode: "always" },
  },
});
