import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { DashboardStats } from '../lib/types'

const DASHBOARD_STATS_KEY = ['pm-dashboard-stats'] as const

const fetchDashboardStats = async (): Promise<DashboardStats> => {
  const [propertiesRes, activePlosRes, urgentItemsRes, closedThisMonthRes] = await Promise.all([
    supabase.from('properties').select('*', { count: 'exact', head: true }),
    supabase.from('plos').select('*', { count: 'exact', head: true }).neq('status', 'Closed'),
    supabase
      .from('inspection_items')
      .select('*', { count: 'exact', head: true })
      .eq('severity', 'Urgent')
      .neq('item_status', 'Resolved'),
    supabase
      .from('plos')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Closed')
      .not('closed_at', 'is', null),
  ])

  if (propertiesRes.error) throw new Error(propertiesRes.error.message)
  if (activePlosRes.error) throw new Error(activePlosRes.error.message)
  if (urgentItemsRes.error) throw new Error(urgentItemsRes.error.message)
  if (closedThisMonthRes.error) throw new Error(closedThisMonthRes.error.message)

  return {
    totalProperties: propertiesRes.count ?? 0,
    activePLOs: activePlosRes.count ?? 0,
    urgentItems: urgentItemsRes.count ?? 0,
    closedThisMonth: closedThisMonthRes.count ?? 0,
  }
}

export const useDashboardStats = () => {
  return useQuery({
    queryKey: DASHBOARD_STATS_KEY,
    queryFn: fetchDashboardStats,
  })
}
