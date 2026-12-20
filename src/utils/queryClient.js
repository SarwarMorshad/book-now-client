import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Try again when the connection fails, but not when the server says no.
      retry: (failures, error) => !error.response && failures < 2,
    },
  },
});
