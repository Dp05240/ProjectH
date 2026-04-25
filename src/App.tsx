import type { JSX, ReactNode } from 'react'
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  useLocation,
} from 'react-router-dom'
import { AuthProvider } from './hooks/AuthProvider'
import { useAuth } from './hooks/useAuth'
import { ToastProvider } from './components/ui/Toast'
import { Spinner } from './components/ui/Spinner'
import { Button } from './components/ui/Button'
import { AppLayout } from './components/layout/AppLayout'
import { PageTransition } from './components/layout/PageTransition'
import { LoginPage } from './pages/auth/LoginPage'
import { Dashboard } from './pages/pm/Dashboard'
import { PropertiesPage } from './pages/pm/Properties/PropertiesPage'
import { PropertyDetailPage } from './pages/pm/Properties/PropertyDetailPage'
import { PLOsPage } from './pages/pm/PLOs/PLOsPage'
import { PLODetailPage } from './pages/pm/PLOs/PLODetailPage'
import { WorkOrderPrintPage } from './pages/pm/PLOs/WorkOrderPrintPage'
import { WorkOrdersPage } from './pages/pm/WorkOrders/WorkOrdersPage'
import { WorkOrderDetailPage } from './pages/pm/WorkOrders/WorkOrderDetailPage'
import { InspectorsPage } from './pages/pm/Users/InspectorsPage'
import { ContractorsPage } from './pages/pm/Users/ContractorsPage'
import { InspectorDashboard } from './pages/inspector/InspectorDashboard'
import { InspectionPage } from './pages/inspector/InspectionPage'
import { CompleteInspectionPage } from './pages/inspector/CompleteInspectionPage'
import { ContractorDashboard } from './pages/contractor/ContractorDashboard'
import { ContractorWorkOrdersPage } from './pages/contractor/ContractorWorkOrdersPage'
import { ContractorWorkOrderDetailPage } from './pages/contractor/ContractorWorkOrderDetailPage'
import { ContractorPLODetailPage } from './pages/contractor/ContractorPLODetailPage'
import { QRScanPage } from './pages/shared/QRScanPage'
import { NotFoundPage } from './pages/shared/NotFoundPage'
import { getRoleHome } from './lib/utils'
import type { UserRole } from './lib/types'


function FullPageSpinner(): JSX.Element {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] text-[#4A5568]">
      <Spinner size="lg" />
    </div>
  )
}

function ProfileErrorScreen({ message }: { message: string }): JSX.Element {
  const { signOut } = useAuth()
  return (
    <PageTransition>
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#F5F7FA]">
        <div className="w-full max-w-[420px] bg-white border border-[#E4E7EC] rounded-xl shadow-sm p-8 text-center">
          <h1 className="text-lg font-semibold text-[#0F1117] mb-2">Account not configured</h1>
          <p className="text-sm text-[#4A5568] mb-6">{message}</p>
          <Button variant="secondary" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </div>
    </PageTransition>
  )
}

interface RequireAuthProps {
  role: UserRole
  children: ReactNode
}

function RequireAuth({ role, children }: RequireAuthProps): JSX.Element {
  const { user, profile, loading, profileError } = useAuth()

  if (loading) {
    return <FullPageSpinner />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!profile) {
    // Authenticated but no matching row in profiles/inspectors/contractors.
    // Per spec: show error, do NOT redirect to login.
    const message = profileError ?? 'Account not configured. Contact your property manager.'
    return <ProfileErrorScreen message={message} />
  }

  if (profile.role !== role) {
    return <Navigate to={getRoleHome(profile.role)} replace />
  }

  return <>{children}</>
}

function PMShell(): JSX.Element {
  return (
    <RequireAuth role="property_manager">
      <AppLayout role="property_manager" />
    </RequireAuth>
  )
}

function InspectorShell(): JSX.Element {
  return (
    <RequireAuth role="inspector">
      <AppLayout role="inspector" />
    </RequireAuth>
  )
}

function ContractorShell(): JSX.Element {
  return (
    <RequireAuth role="contractor">
      <AppLayout role="contractor" />
    </RequireAuth>
  )
}

// /inspect/* and /scan are accessible to inspector OR contractor; no AppLayout shell.
function InspectorOrContractorRoute(): JSX.Element {
  const location = useLocation()
  const { user, profile, loading, profileError } = useAuth()
  if (loading) return <FullPageSpinner />
  if (!user) return <Navigate to="/login" replace />
  if (!profile) {
    return (
      <ProfileErrorScreen
        message={profileError ?? 'Account not configured. Contact your property manager.'}
      />
    )
  }
  if (profile.role !== 'inspector' && profile.role !== 'contractor') {
    return <Navigate to={getRoleHome(profile.role)} replace />
  }
  return (
    <PageTransition key={location.pathname}>
      <Outlet />
    </PageTransition>
  )
}


const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <LoginPage /> },

  // Property Manager
  {
    element: <PMShell />,
    children: [
      { path: '/pm/dashboard', element: <Dashboard /> },
      { path: '/pm/properties', element: <PropertiesPage /> },
      { path: '/pm/properties/:id', element: <PropertyDetailPage /> },
      { path: '/pm/plos', element: <PLOsPage /> },
      { path: '/pm/plos/:id', element: <PLODetailPage /> },
      { path: '/pm/plos/:id/print', element: <WorkOrderPrintPage /> },
      { path: '/pm/work-orders', element: <WorkOrdersPage /> },
      { path: '/pm/work-orders/:id', element: <WorkOrderDetailPage /> },
      { path: '/pm/users/inspectors', element: <InspectorsPage /> },
      { path: '/pm/users/contractors', element: <ContractorsPage /> },
    ],
  },

  // Inspector
  {
    element: <InspectorShell />,
    children: [
      { path: '/inspector/dashboard', element: <InspectorDashboard /> },
    ],
  },

  // Contractor
  {
    element: <ContractorShell />,
    children: [
      { path: '/contractor/dashboard', element: <ContractorDashboard /> },
      { path: '/contractor/work-orders', element: <ContractorWorkOrdersPage /> },
      { path: '/contractor/work-orders/:id', element: <ContractorWorkOrderDetailPage /> },
      { path: '/contractor/plos/:id', element: <ContractorPLODetailPage /> },
    ],
  },

  // Shared (inspector + contractor) — no AppLayout shell
  {
    element: <InspectorOrContractorRoute />,
    children: [
      { path: '/inspect/:plo_id', element: <InspectionPage /> },
      { path: '/inspect/:plo_id/complete', element: <CompleteInspectionPage /> },
      { path: '/scan', element: <QRScanPage /> },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
])

export default function App(): JSX.Element {
  return (
    <AuthProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </AuthProvider>
  )
}
