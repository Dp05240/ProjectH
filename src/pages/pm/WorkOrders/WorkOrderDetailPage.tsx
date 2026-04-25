import { useMemo } from 'react'
import type { JSX } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { Card } from '../../../components/ui/Card'
import { Button } from '../../../components/ui/Button'
import { Select } from '../../../components/ui/Select'
import { StatusBadge } from '../../../components/shared/StatusBadge'
import { SeverityBadge } from '../../../components/shared/SeverityBadge'
import { useWorkOrder, useAssignContractor, useUpdateWorkOrderStatus } from '../../../hooks/useWorkOrders'
import { useActiveContractors } from '../../../hooks/useContractors'
import type { InspectionItem, ItemStatus, TradeType } from '../../../lib/types'

const TRADE_HEADINGS: (TradeType | 'Unassigned')[] = [
  'Painter',
  'Plumber',
  'Electrician',
  'Carpenter',
  'Hardware',
  'HVAC',
  'Roofer',
  'General',
  'Unassigned',
]

const itemStatusForBadge = (s: ItemStatus): 'Open' | 'In Progress' | 'Closed' => {
  if (s === 'Resolved') return 'Closed'
  if (s === 'In Progress') return 'In Progress'
  return 'Open'
}

export function WorkOrderDetailPage(): JSX.Element {
  const { id } = useParams()
  const { data: wo, isLoading } = useWorkOrder(id)
  const { data: contractors = [] } = useActiveContractors()
  const assignContractor = useAssignContractor()
  const updateStatus = useUpdateWorkOrderStatus()

  const itemsByTrade = useMemo(() => {
    const map = new Map<string, InspectionItem[]>()
    for (const item of wo?.inspectionItems ?? []) {
      const key = (item.trade_type ?? 'Unassigned') as string
      const list = map.get(key) ?? []
      list.push(item)
      map.set(key, list)
    }
    return map
  }, [wo?.inspectionItems])

  if (isLoading) return <div className="text-sm text-[#4A5568]">Loading…</div>
  if (!wo) return <div className="text-sm text-[#4A5568]">Work order not found.</div>

  const property = wo.plo?.property
  const contractorOptions = [
    { value: '', label: 'Unassigned' },
    ...contractors.map((c) => ({ value: c.id, label: c.full_name })),
  ]

  return (
    <div className="w-full">
      <Link to="/pm/work-orders" className="text-sm text-[#4A5568] hover:text-[#0F1117]">← Work Orders</Link>

      <div className="mt-3 mb-4 flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-semibold text-[#0F1117]">{wo.work_order_id}</h1>
        <span className="text-sm text-[#4A5568]">PLO {wo.plo?.plo_id ?? '—'}</span>
        <StatusBadge status={wo.status} />
      </div>

      {property && (
        <Card className="mb-4">
          <div className="text-sm font-medium text-[#0F1117]">Property</div>
          <div className="text-sm mt-1">LOT {property.lot_number} — {property.homeowner_name}</div>
          <div className="text-xs text-[#9AA5B4] mt-1">{property.address}</div>
        </Card>
      )}

      <Card className="mb-4">
        <div className="text-sm font-medium text-[#0F1117] mb-2">Assigned contractor</div>
        <div className="max-w-md">
          <Select
            label="Contractor"
            value={wo.assigned_contractor_id ?? ''}
            onChange={(e) => {
              const v = e.target.value
              void assignContractor.mutateAsync({ workOrderId: wo.id, contractorId: v || null })
            }}
            options={contractorOptions}
          />
        </div>
      </Card>

      <div className="text-sm font-medium text-[#0F1117] mb-2">PLO items by trade</div>
      {TRADE_HEADINGS.map((trade) => {
        const items = itemsByTrade.get(trade)
        if (!items?.length) return null
        return (
          <Card key={trade} className="mb-3">
            <h3 className="text-xs font-medium text-[#9AA5B4] uppercase tracking-wider mb-2">{trade === 'Unassigned' ? 'Unassigned' : trade}</h3>
            <ul className="space-y-2">
              {items.map((item) => (
                <li key={item.id} className="text-sm border-b border-[#E4E7EC] last:border-0 pb-2 last:pb-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs text-[#9AA5B4]">{item.room}</span>
                    <SeverityBadge severity={item.severity} />
                    {item.is_hazard && (
                      <span className="inline-flex items-center text-xs text-red-700">
                        <AlertTriangle size={12} className="mr-0.5" />
                        Hazard
                      </span>
                    )}
                    <StatusBadge status={itemStatusForBadge(item.item_status)} />
                  </div>
                  <div>{item.description ?? '—'}</div>
                </li>
              ))}
            </ul>
          </Card>
        )
      })}

      {wo.inspectionItems.length === 0 && (
        <p className="text-sm text-[#4A5568]">No inspection items on this PLO.</p>
      )}

      <div className="flex flex-wrap gap-2 mt-4">
        {(['Open', 'In Progress', 'Closed'] as const).map((s) => (
          <Button
            key={s}
            variant={wo.status === s ? 'primary' : 'secondary'}
            size="sm"
            disabled={wo.status === s || updateStatus.isPending}
            onClick={() => updateStatus.mutate({ id: wo.id, status: s })}
          >
            {s}
          </Button>
        ))}
      </div>
    </div>
  )
}
