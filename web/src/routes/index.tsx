import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth'
import { getRoleLandingPath } from '@/lib/auth-redirect'

export const Route = createFileRoute('/')({
  staticData: { title: "Redirecting..." },
  beforeLoad: () => {
    const { accessToken, user } = useAuthStore.getState()
    
    if (!accessToken) {
      throw redirect({ to: '/sign-in' })
    }
    
    if (user) {
      if (!user.is_onboarded) {
        throw redirect({ to: '/onboarding' })
      }
      throw redirect({ to: getRoleLandingPath(user.system_role) })
    }
  },
  component: () => null,
})
