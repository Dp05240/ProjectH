import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { PLO, PLOStatus } from '../lib/types'

const PLOS_KEY = ['plos'] as const

export interface CreatePLOInput {
  property_id: string
  inspection_type: PLO['inspection_type']
  assigned_inspector_id: string | null
  scheduled_date: string | null
  scheduled_time: string | null
  notes: string | null
  created_by: string | null
}

const fetchPMPlos = async (): Promise<PLO[]> => {
  const { data: plos, error } = await supabase
    .from('plos')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  if (!plos || plos.length === 0) return []

  const propertyIds = [...new Set(plos.map((p) => p.property_id as string).filter(Boolean))]
  const inspectorIds = [...new Set(plos.map((p) => p.assigned_inspector_id as string).filter(Boolean))]

  const [propertiesRes, inspectorsRes] = await Promise.all([
    supabase.from('properties').select('id, lot_number, homeowner_name').in('id', propertyIds),
    inspectorIds.length > 0
      ? supabase.from('inspectors').select('id, full_name').in('id', inspectorIds)
      : Promise.resolve({ data: [] }),
  ])

  return plos.map((plo) => ({
    ...(plo as PLO),
    property: propertiesRes.data?.find((p) => p.id === plo.property_id) as PLO['property'],
    inspector: plo.assigned_inspector_id
      ? (inspectorsRes.data?.find((i) => i.id === plo.assigned_inspector_id) as PLO['inspector'])
      : undefined,
  }))
}

export const usePMPlosList = () =>
  useQuery({
    queryKey: [...PLOS_KEY, 'pm-list'],
    queryFn: fetchPMPlos,
  })

export const usePlo = (id: string | undefined) =>
  useQuery({
    queryKey: [...PLOS_KEY, 'detail', id],
    enabled: Boolean(id),
    queryFn: async (): Promise<PLO | null> => {
      const { data, error } = await supabase
        .from('plos')
        .select('*')
        .eq('id', id ?? '')
        .maybeSingle()
      if (error) throw new Error(error.message)
      return (data as PLO | null) ?? null
    },
  })

export const usePropertyPlos = (propertyId: string | undefined) =>
  useQuery({
    queryKey: [...PLOS_KEY, 'property', propertyId],
    enabled: Boolean(propertyId),
    queryFn: async (): Promise<PLO[]> => {
      const { data, error } = await supabase
        .from('plos')
        .select('*')
        .eq('property_id', propertyId ?? '')
        .order('created_at', { ascending: false })
      if (error) throw new Error(error.message)
      return (data ?? []) as PLO[]
    },
  })

export const useCreatePLO = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: CreatePLOInput): Promise<PLO> => {
      const res = await supabase.from('plos').insert({ ...input, plo_id: '' }).select('*').single()
      if (res.error) throw new Error(res.error.message)
      return res.data as PLO
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PLOS_KEY })
    },
  })
}

export const useUpdatePLOStatus = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: PLOStatus }): Promise<PLO> => {
      const res = await supabase.from('plos').update({ status }).eq('id', id).select('*').single()
      if (res.error) throw new Error(res.error.message)
      return res.data as PLO
    },
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: PLOS_KEY })
      void queryClient.invalidateQueries({ queryKey: [...PLOS_KEY, 'detail', vars.id] })
    },
  })
}
