import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Contractor, TradeType } from '../lib/types'

const CONTRACTORS_KEY = ['contractors'] as const

interface CreateContractorPayload {
  full_name: string
  email: string
  password: string
  phone?: string
  trade_type: TradeType
  company_name?: string
}

export const useContractorsList = () =>
  useQuery({
    queryKey: [...CONTRACTORS_KEY, 'list'],
    queryFn: async (): Promise<Contractor[]> => {
      const res = await supabase.from('contractors').select('*').order('created_at', { ascending: false })
      if (res.error) throw new Error(res.error.message)
      return (res.data ?? []) as Contractor[]
    },
  })

export const useActiveContractors = () =>
  useQuery({
    queryKey: [...CONTRACTORS_KEY, 'active'],
    queryFn: async (): Promise<Contractor[]> => {
      const res = await supabase
        .from('contractors')
        .select('*')
        .eq('active', true)
        .order('full_name', { ascending: true })
      if (res.error) throw new Error(res.error.message)
      return (res.data ?? []) as Contractor[]
    },
  })

export const useCreateContractor = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateContractorPayload): Promise<{ success: boolean }> => {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError) throw new Error(sessionError.message)
      if (!session) throw new Error('Not authenticated')

      const response = await fetch(`${import.meta.env.VITE_EDGE_FUNCTION_URL}/create-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ role: 'contractor', ...payload }),
      })
      const body = (await response.json()) as { success?: boolean; error?: string }
      if (!response.ok) throw new Error(body.error ?? 'Failed to create contractor')
      return { success: Boolean(body.success) }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CONTRACTORS_KEY })
    },
  })
}

export const useUpdateContractor = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      id: string
      full_name: string
      phone: string | null
      company_name: string | null
      trade_type: TradeType
    }): Promise<Contractor> => {
      const res = await supabase
        .from('contractors')
        .update({
          full_name: input.full_name,
          phone: input.phone,
          company_name: input.company_name,
          trade_type: input.trade_type,
        })
        .eq('id', input.id)
        .select('*')
        .single()
      if (res.error) throw new Error(res.error.message)
      return res.data as Contractor
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CONTRACTORS_KEY })
    },
  })
}

export const useToggleContractorActive = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }): Promise<Contractor> => {
      const res = await supabase.from('contractors').update({ active }).eq('id', id).select('*').single()
      if (res.error) throw new Error(res.error.message)
      return res.data as Contractor
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CONTRACTORS_KEY })
    },
  })
}
