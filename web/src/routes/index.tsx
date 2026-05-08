import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth'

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
      if (user.system_role === 'COLLABORATOR') {
        throw redirect({ to: '/collaborator/overview' })
      }
      if (user.system_role === 'HR' || user.system_role === 'ADMIN') {
        throw redirect({ to: '/hr/overview' })
      }
    }
  },
  component: () => null,
})
