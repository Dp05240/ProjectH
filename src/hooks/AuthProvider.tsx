import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { JSX, ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type {
  Contractor,
  Inspector,
  Profile,
  TradeType,
  UserProfile,
} from '../lib/types'
import { AuthContext } from './useAuth'
import type { AuthContextValue } from './useAuth'

const PROFILE_NOT_FOUND_MESSAGE = 'Account not configured. Contact your manager.'

async function fetchProfile(authUid: string): Promise<UserProfile | null> {
  // 1. Check profiles → property_manager
  const pmResult = await supabase
    .from('profiles')
    .select('id, full_name, email, phone')
    .eq('id', authUid)
    .maybeSingle<Pick<Profile, 'id' | 'full_name' | 'email' | 'phone'>>()

  if (pmResult.error) {
    throw pmResult.error
  }
  if (pmResult.data) {
    const row = pmResult.data
    return {
      authId: authUid,
      rowId: authUid,
      role: 'property_manager',
      full_name: row.full_name,
      email: row.email,
      phone: row.phone ?? undefined,
    }
  }

  // 2. Check inspectors
  const inspectorResult = await supabase
    .from('inspectors')
    .select('id, full_name, email, phone, active')
    .eq('auth_user_id', authUid)
    .maybeSingle<Pick<Inspector, 'id' | 'full_name' | 'email' | 'phone' | 'active'>>()

  if (inspectorResult.error) {
    throw inspectorResult.error
  }
  if (inspectorResult.data) {
    const row = inspectorResult.data
    return {
      authId: authUid,
      rowId: row.id,
      role: 'inspector',
      full_name: row.full_name,
      email: row.email,
      phone: row.phone ?? undefined,
      active: row.active,
    }
  }

  // 3. Check contractors
  const contractorResult = await supabase
    .from('contractors')
    .select('id, full_name, company_name, email, phone, trade_type, active')
    .eq('auth_user_id', authUid)
    .maybeSingle<
      Pick<Contractor, 'id' | 'full_name' | 'company_name' | 'email' | 'phone' | 'trade_type' | 'active'>
    >()

  if (contractorResult.error) {
    throw contractorResult.error
  }
  if (contractorResult.data) {
    const row = contractorResult.data
    return {
      authId: authUid,
      rowId: row.id,
      role: 'contractor',
      full_name: row.full_name,
      email: row.email,
      phone: row.phone ?? undefined,
      trade_type: row.trade_type as TradeType,
      company_name: row.company_name ?? undefined,
      active: row.active,
    }
  }

  return null
}

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [profileError, setProfileError] = useState<string | null>(null)
  const mountedRef = useRef(true)

  const loadProfileFor = useCallback(async (nextUser: User | null): Promise<void> => {
    if (!nextUser) {
      if (!mountedRef.current) return
      setProfile(null)
      setProfileError(null)
      return
    }
    try {
      const fetched = await fetchProfile(nextUser.id)
      if (!mountedRef.current) return
      if (!fetched) {
        setProfile(null)
        setProfileError(PROFILE_NOT_FOUND_MESSAGE)
      } else {
        setProfile(fetched)
        setProfileError(null)
      }
    } catch (err) {
      if (!mountedRef.current) return
      const message =
        err instanceof Error ? err.message : 'Failed to load profile. Please try again.'
      setProfile(null)
      setProfileError(message)
    }
  }, [])

  useEffect(() => {
    mountedRef.current = true

    const init = async (): Promise<void> => {
      const { data: { session }, error } = await supabase.auth.getSession()
      if (error) {
        if (!mountedRef.current) return
        setUser(null)
        setProfile(null)
        setProfileError(error.message)
        setLoading(false)
        return
      }
      const sessionUser = session?.user ?? null
      if (!mountedRef.current) return
      setUser(sessionUser)
      await loadProfileFor(sessionUser)
      if (!mountedRef.current) return
      setLoading(false)
    }

    void init()

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null
      if (!mountedRef.current) return
      setUser(nextUser)
      void loadProfileFor(nextUser)
    })

    return () => {
      mountedRef.current = false
      subscription.subscription.unsubscribe()
    }
  }, [loadProfileFor])

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ error: string | null }> => {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return { error: error.message }
      return { error: null }
    },
    [],
  )

  const signOut = useCallback(async (): Promise<void> => {
    await supabase.auth.signOut()
    if (!mountedRef.current) return
    setUser(null)
    setProfile(null)
    setProfileError(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, profile, loading, profileError, signIn, signOut }),
    [user, profile, loading, profileError, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
