import type { JSX } from 'react'
import { Home } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { PageTransition } from '../../components/layout/PageTransition'
import { useAuth } from '../../hooks/useAuth'
import { getRoleHome } from '../../lib/utils'

export function NotFoundPage(): JSX.Element {
  const { profile } = useAuth()

  const handleGoHome = () => {
    if (profile?.role) {
      window.location.href = getRoleHome(profile.role)
    } else {
      window.location.href = '/login'
    }
  }

  return (
    <PageTransition>
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#F5F7FA]">
        <div className="text-center max-w-md mx-auto">
          <div className="mb-8">
            <Home size={64} className="text-[#9AA5B4] mx-auto mb-4" />
            <h1 className="text-2xl font-semibold text-[#0F1117] mb-2">Page not found</h1>
            <p className="text-sm text-[#4A5568] mb-6">
              The page you're looking for doesn't exist or you don't have permission to access it.
            </p>
          </div>
          
          <div className="space-y-3">
            <Button onClick={handleGoHome} className="w-full">
              Go to Dashboard
            </Button>
            <Button 
              variant="secondary" 
              onClick={() => window.history.back()}
              className="w-full"
            >
              Go Back
            </Button>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}