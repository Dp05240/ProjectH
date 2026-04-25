import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { InspectionItem, ItemStatus, Room, Severity, TradeType } from '../lib/types'

const INSPECTION_ITEMS_KEY = ['inspection-items'] as const

export interface CreateInspectionItemInput {
  plo_id: string
  room: Room
  description?: string
  trade_type?: TradeType | null
  severity?: Severity
  is_hazard?: boolean
  line_order: number
}

export interface UpdateInspectionItemInput {
  id: string
  description?: string | null
  trade_type?: TradeType | null
  severity?: Severity
  is_hazard?: boolean
  item_status?: ItemStatus
  photo_url?: string | null
}

const fetchInspectionItems = async (ploId: string): Promise<InspectionItem[]> => {
  const { data, error } = await supabase
    .from('inspection_items')
    .select('*')
    .eq('plo_id', ploId)
    .order('room')
    .order('line_order')
  
  if (error) throw new Error(error.message)
  return (data ?? []) as InspectionItem[]
}

export const useInspectionItems = (ploId: string | undefined) =>
  useQuery({
    queryKey: [...INSPECTION_ITEMS_KEY, ploId],
    queryFn: () => fetchInspectionItems(ploId!),
    enabled: Boolean(ploId),
  })

export const useCreateInspectionItem = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: CreateInspectionItemInput): Promise<InspectionItem> => {
      const { data, error } = await supabase
        .from('inspection_items')
        .insert({
          plo_id: input.plo_id,
          room: input.room,
          description: input.description || null,
          trade_type: input.trade_type || null,
          severity: input.severity || 'Low',
          is_hazard: input.is_hazard || false,
          line_order: input.line_order,
        })
        .select('*')
        .single()
      
      if (error) throw new Error(error.message)
      return data as InspectionItem
    },
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: [...INSPECTION_ITEMS_KEY, vars.plo_id] })
    },
  })
}

export const useUpdateInspectionItem = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: UpdateInspectionItemInput): Promise<InspectionItem> => {
      const { id, ...updates } = input
      const { data, error } = await supabase
        .from('inspection_items')
        .update(updates)
        .eq('id', id)
        .select('*')
        .single()
      
      if (error) throw new Error(error.message)
      return data as InspectionItem
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: [...INSPECTION_ITEMS_KEY, data.plo_id] })
    },
  })
}

export const useUploadItemPhoto = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ 
      itemId, 
      ploId, 
      room, 
      file 
    }: { 
      itemId: string
      ploId: string
      room: string
      file: File 
    }): Promise<string> => {
      const path = `${ploId}/${room}/${crypto.randomUUID()}.jpg`
      
      const { error: uploadError } = await supabase.storage
        .from('inspection-photos')
        .upload(path, file, {
          contentType: 'image/jpeg',
          upsert: false,
        })
      
      if (uploadError) throw new Error(uploadError.message)
      
      const { error: updateError } = await supabase
        .from('inspection_items')
        .update({ photo_url: path })
        .eq('id', itemId)
      
      if (updateError) throw new Error(updateError.message)
      
      return path
    },
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: [...INSPECTION_ITEMS_KEY, vars.ploId] })
    },
  })
}