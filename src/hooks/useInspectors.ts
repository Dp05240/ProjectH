import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Inspector } from '../lib/types'

const INSPECTORS_KEY = ['inspectors'] as const

interface CreateInspectorPayload {
  full_name: string
  email: string
  password: string
  phone?: string
}

export const useInspectorsList = () =>
  useQuery({
    queryKey: [...INSPECTORS_KEY, 'list'],
    queryFn: async (): Promise<Inspector[]> => {
      const res = await supabase.from('inspectors').select('*').order('created_at', { ascending: false })
      if (res.error) throw new Error(res.error.message)
      return (res.data ?? []) as Inspector[]
    },
  })

export const useActiveInspectors = () =>
  useQuery({
    queryKey: [...INSPECTORS_KEY, 'active'],
    queryFn: async (): Promise<Inspector[]> => {
      const res = await supabase.from('inspectors').select('*').eq('active', true).order('full_name', { ascending: true })
      if (res.error) throw new Error(res.error.message)
      return (res.data ?? []) as Inspector[]
    },
  })

export const useCreateInspector = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateInspectorPayload): Promise<{ success: boolean }> => {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError) throw new Error(sessionError.message)
      if (!session) throw new Error('Not authenticated')

      const response = await fetch(`${import.meta.env.VITE_EDGE_FUNCTION_URL}/create-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ role: 'inspector', ...payload }),
      })
      const body = (await response.json()) as { success?: boolean; error?: string }
      if (!response.ok) throw new Error(body.error ?? 'Failed to create inspector')
      return { success: Boolean(body.success) }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: INSPECTORS_KEY })
    },
  })
}

export const useUpdateInspector = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, full_name, phone }: { id: string; full_name: string; phone: string | null }): Promise<Inspector> => {
      const res = await supabase.from('inspectors').update({ full_name, phone }).eq('id', id).select('*').single()
      if (res.error) throw new Error(res.error.message)
      return res.data as Inspector
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: INSPECTORS_KEY })
    },
  })
}

export const useToggleInspectorActive = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }): Promise<Inspector> => {
      const res = await supabase.from('inspectors').update({ active }).eq('id', id).select('*').single()
      if (res.error) throw new Error(res.error.message)
      return res.data as Inspector
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: INSPECTORS_KEY })
    },
  })
}
