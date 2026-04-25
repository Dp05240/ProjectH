import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type {
  Contractor,
  InspectionItem,
  PLO,
  Property,
  WorkOrder,
  WorkOrderStatus,
} from '../lib/types'

const WORK_ORDERS_KEY = ['work-orders'] as const

const joinWorkOrders = (
  wos: WorkOrder[],
  plos: PLO[],
  properties: Property[],
  contractors: Contractor[],
): WorkOrder[] => {
  const ploById = new Map(plos.map((p) => [p.id, p]))
  const propertyById = new Map(properties.map((p) => [p.id, p]))
  const contractorById = new Map(contractors.map((c) => [c.id, c]))

  return wos.map((wo) => {
    const plo = ploById.get(wo.plo_id)
    const property = plo ? propertyById.get(plo.property_id) : undefined
    const ploWithProperty = plo ? { ...plo, property } : undefined
    const contractor = wo.assigned_contractor_id
      ? contractorById.get(wo.assigned_contractor_id)
      : undefined
    return {
      ...wo,
      plo: ploWithProperty,
      contractor,
    }
  })
}

const fetchPMWorkOrdersList = async (): Promise<WorkOrder[]> => {
  const [wosRes, plosRes, propsRes, contractorsRes] = await Promise.all([
    supabase.from('work_orders').select('*').order('created_at', { ascending: false }),
    supabase.from('plos').select('*'),
    supabase.from('properties').select('*'),
    supabase.from('contractors').select('*'),
  ])

  if (wosRes.error) throw new Error(wosRes.error.message)
  if (plosRes.error) throw new Error(plosRes.error.message)
  if (propsRes.error) throw new Error(propsRes.error.message)
  if (contractorsRes.error) throw new Error(contractorsRes.error.message)

  return joinWorkOrders(
    (wosRes.data ?? []) as WorkOrder[],
    (plosRes.data ?? []) as PLO[],
    (propsRes.data ?? []) as Property[],
    (contractorsRes.data ?? []) as Contractor[],
  )
}

export interface WorkOrderDetail extends WorkOrder {
  inspectionItems: InspectionItem[]
}

const fetchWorkOrderDetail = async (id: string): Promise<WorkOrderDetail | null> => {
  const [woRes, plosRes, propsRes, contractorsRes] = await Promise.all([
    supabase.from('work_orders').select('*').eq('id', id).maybeSingle(),
    supabase.from('plos').select('*'),
    supabase.from('properties').select('*'),
    supabase.from('contractors').select('*'),
  ])

  if (woRes.error) throw new Error(woRes.error.message)
  if (plosRes.error) throw new Error(plosRes.error.message)
  if (propsRes.error) throw new Error(propsRes.error.message)
  if (contractorsRes.error) throw new Error(contractorsRes.error.message)
  if (!woRes.data) return null

  const merged = joinWorkOrders(
    [woRes.data as WorkOrder],
    (plosRes.data ?? []) as PLO[],
    (propsRes.data ?? []) as Property[],
    (contractorsRes.data ?? []) as Contractor[],
  )[0]

  const ploId = merged.plo_id
  const itemsRes = await supabase
    .from('inspection_items')
    .select('*')
    .eq('plo_id', ploId)
    .order('room')
    .order('line_order')

  if (itemsRes.error) throw new Error(itemsRes.error.message)

  return {
    ...merged,
    inspectionItems: (itemsRes.data ?? []) as InspectionItem[],
  }
}

export const usePMWorkOrdersList = () =>
  useQuery({
    queryKey: [...WORK_ORDERS_KEY, 'pm-list'],
    queryFn: fetchPMWorkOrdersList,
  })

export const useWorkOrder = (id: string | undefined) =>
  useQuery({
    queryKey: [...WORK_ORDERS_KEY, 'detail', id],
    enabled: Boolean(id),
    queryFn: () => fetchWorkOrderDetail(id ?? ''),
  })

export const useAssignContractor = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      workOrderId,
      contractorId,
    }: {
      workOrderId: string
      contractorId: string | null
    }): Promise<WorkOrder> => {
      const res = await supabase
        .from('work_orders')
        .update({ assigned_contractor_id: contractorId })
        .eq('id', workOrderId)
        .select('*')
        .single()
      if (res.error) throw new Error(res.error.message)
      return res.data as WorkOrder
    },
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: WORK_ORDERS_KEY })
      void queryClient.invalidateQueries({ queryKey: [...WORK_ORDERS_KEY, 'detail', vars.workOrderId] })
    },
  })
}

export const useUpdateWorkOrderStatus = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: WorkOrderStatus }): Promise<WorkOrder> => {
      const res = await supabase.from('work_orders').update({ status }).eq('id', id).select('*').single()
      if (res.error) throw new Error(res.error.message)
      return res.data as WorkOrder
    },
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: WORK_ORDERS_KEY })
      void queryClient.invalidateQueries({ queryKey: [...WORK_ORDERS_KEY, 'detail', vars.id] })
    },
  })
}
