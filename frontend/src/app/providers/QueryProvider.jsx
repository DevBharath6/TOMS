import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/**
 * React Query provider — all server state lives here (not Context).
 * @see docs/FRONTEND_ARCHITECTURE_v1.md
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

export default function QueryProvider({ children }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
