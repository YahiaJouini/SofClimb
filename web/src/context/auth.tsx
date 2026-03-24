import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
   createContext,
   useCallback,
   useContext,
   useMemo,
   useState,
} from "react"
import type { AuthState } from "@/types/auth"
import { userExample, type User } from "@/types/user"

export const AuthContext = createContext<AuthState | null>(null)

// localStorage helpers for access_token
const storage = {
   get: (): string | null => {
      try {
         return localStorage.getItem("access_token")
      } catch {
         return null
      }
   },
   set: (token: string): void => {
      try {
         localStorage.setItem("access_token", token)
      } catch (error) {
         console.error("Failed to save token to localStorage:", error)
      }
   },
   clear: (): void => {
      try {
         localStorage.removeItem("access_token")
      } catch (error) {
         console.error("Failed to clear token from localStorage:", error)
      }
   },
}

export default function AuthProvider({
   children,
}: {
   children: React.ReactNode
}) {
   const [accessToken, setAccessTokenState] = useState<string | null>(() =>
      storage.get(),
   )
   const queryClient = useQueryClient()

   const { data: user = null, isLoading } = useQuery<User | null>({
      queryKey: ["user", accessToken],
      queryFn:  () => {
         return userExample
      },
      retry: 2,
   })

   const setAccessToken = useCallback((token: string | null) => {
      if (token) {
         storage.set(token)
         setAccessTokenState(token)
      } else {
         storage.clear()
         setAccessTokenState(null)
      }
   }, [])

   const logout = useCallback(async () => {
   }, [queryClient, setAccessToken])

   const contextValue = useMemo(
      (): AuthState => ({
         accessToken,
         user,
         setAccessToken,
         isLoading: false,
         logout,
      }),
      [
         accessToken,
         user,
         setAccessToken,
         isLoading,
         logout,
      ],
   )

   return (
      <AuthContext.Provider value={contextValue}>
         {children}
      </AuthContext.Provider>
   )
}

export function useAuth() {
   const context = useContext(AuthContext)
   if (!context) {
      throw new Error("useAuth must be used within an AuthProvider")
   }
   return context
}