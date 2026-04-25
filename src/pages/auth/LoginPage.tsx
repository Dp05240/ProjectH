import { useEffect, useState } from 'react'
import type { FormEvent, JSX } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { PageTransition } from '../../components/layout/PageTransition'
import { getRoleHome } from '../../lib/utils'

export function LoginPage(): JSX.Element {
  const { signIn, profile, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && profile) {
      navigate(getRoleHome(profile.role), { replace: true })
    }
  }, [authLoading, profile, navigate])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    const result = await signIn(email, password)
    setSubmitting(false)
    if (result.error) {
      setError(result.error)
    }
    // On success, the AuthProvider effect updates profile, then the effect above redirects.
  }

  return (
    <PageTransition>
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#F5F7FA]">
        <div className="w-full max-w-[400px] bg-white border border-[#E4E7EC] rounded-xl shadow-sm p-8">
          <div className="text-center mb-6">
            <div className="text-2xl font-semibold text-[#0F1117]">
              Project<span className="text-[#2563EB]">{'{H}'}</span>C
            </div>
            <p className="text-sm text-[#4A5568] mt-1">Inspection &amp; Warranty Management</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              loading={submitting}
              disabled={submitting || !email || !password}
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>

            {error && (
              <p className="text-xs text-[#DC2626] text-center" role="alert">
                {error}
              </p>
            )}
          </form>
        </div>
      </div>
    </PageTransition>
  )
}
