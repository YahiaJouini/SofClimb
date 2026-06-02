import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { ShieldCross } from 'iconsax-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/auth'

export const Route = createFileRoute('/unauthorized')({
  staticData: { title: "Unauthorized" },
  component: UnauthorizedPage,
})

function UnauthorizedPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const handleReturn = () => {
    if (!user) {
      navigate({ to: '/sign-in' })
      return
    }
    
    if (user.system_role === 'COLLABORATOR') {
      navigate({ to: '/collaborator/overview' })
    } else {
      navigate({ to: '/talent-manager/overview' })
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10 ring-8 ring-destructive/5">
          <ShieldCross size="60" className="text-destructive" variant="Bulk" color="currentColor"/>
        </div>
        
        <h1 className="mb-2 text-2xl font-bold tracking-tight text-foreground">
          Access Denied
        </h1>
        
        <p className="mb-8 text-sm text-muted-foreground leading-relaxed">
          You don't have the required permissions to view this page. This area is restricted by role-based access control. If you believe this is a mistake, please contact your system administrator.
        </p>
        
        <Button 
          onClick={handleReturn}
          size="lg"
          className="w-full sm:w-auto"
        >
          Return to Workspace
        </Button>
      </div>
    </div>
  )
}
