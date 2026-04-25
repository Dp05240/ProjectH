import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Property, PropertyWithPLOCount } from '../lib/types'

const PROPERTIES_KEY = ['properties'] as const

export interface PropertyInput {
  lot_number: string
  homeowner_name: string
  homeowner_email: string | null
  homeowner_phone: string | null
  address: string
  community_name: string | null
  builder_name: string | null
  last_walkthrough: string | null
  next_walkthrough: string | null
  created_by: string | null
}

const fetchPropertiesList = async (): Promise<PropertyWithPLOCount[]> => {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []).map((p) => ({ ...(p as Property), plo_count: 0 }))
}

const fetchProperty = async (id: string): Promise<Property | null> => {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return (data as Property | null) ?? null
}

export const usePropertiesList = () => {
  return useQuery({
    queryKey: [...PROPERTIES_KEY, 'list'],
    queryFn: fetchPropertiesList,
  })
}

export const useProperty = (id: string | undefined) => {
  return useQuery({
    queryKey: [...PROPERTIES_KEY, 'detail', id],
    queryFn: () => fetchProperty(id ?? ''),
    enabled: Boolean(id),
  })
}

export const useCreateProperty = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: PropertyInput): Promise<Property> => {
      const res = await supabase.from('properties').insert(input).select('*').single()
      if (res.error) throw new Error(res.error.message)
      return res.data as Property
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PROPERTIES_KEY })
    },
  })
}

export const useUpdateProperty = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<PropertyInput> }): Promise<Property> => {
      const res = await supabase.from('properties').update(updates).eq('id', id).select('*').single()
      if (res.error) throw new Error(res.error.message)
      return res.data as Property
    },
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: PROPERTIES_KEY })
      void queryClient.invalidateQueries({ queryKey: [...PROPERTIES_KEY, 'detail', vars.id] })
    },
  })
}
