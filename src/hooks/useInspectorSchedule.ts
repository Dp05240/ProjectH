import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { PLO, Property } from '../lib/types'

const INSPECTOR_SCHEDULE_KEY = ['inspector-schedule'] as const

interface InspectorPLO extends PLO {
  property: Property
}

const fetchInspectorSchedule = async (inspectorRowId: string): Promise<InspectorPLO[]> => {
  const [plosRes, propertiesRes] = await Promise.all([
    supabase
      .from('plos')
      .select('*')
      .eq('assigned_inspector_id', inspectorRowId)
      .not('scheduled_date', 'is', null)
      .order('scheduled_date', { ascending: true })
      .order('scheduled_time', { ascending: true, nullsFirst: false }),
    supabase.from('properties').select('*'),
  ])

  if (plosRes.error) throw new Error(plosRes.error.message)
  if (propertiesRes.error) throw new Error(propertiesRes.error.message)

  const propertyMap = new Map(propertiesRes.data?.map((p) => [p.id, p as Property]) ?? [])

  return (plosRes.data ?? []).map((plo) => ({
    ...(plo as PLO),
    property: propertyMap.get(plo.property_id as string)!,
  }))
}

export const useInspectorSchedule = (inspectorRowId: string | undefined) =>
  useQuery({
    queryKey: [...INSPECTOR_SCHEDULE_KEY, inspectorRowId],
    queryFn: () => fetchInspectorSchedule(inspectorRowId!),
    enabled: Boolean(inspectorRowId),
  })