import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useState } from "react"

const QueryProvider = ({ children }: { children: React.ReactNode }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5,
            gcTime: 1000 * 60 * 5,
            retry: (failureCount, error: any) => {
              if (error?.response?.status === 401) {
                return false
              }
              return failureCount < 3
            },
          },
        },
      }),
  )
  return QueryClientProvider({ client: queryClient, children })
}

export default QueryProvider
