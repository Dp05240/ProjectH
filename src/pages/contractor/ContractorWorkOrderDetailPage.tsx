import { useMemo } from 'react'
import type { JSX } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Select } from '../../components/ui/Select'
import { SeverityBadge } from '../../components/shared/SeverityBadge'
import { StatusBadge } from '../../components/shared/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { useWorkOrder, useUpdateWorkOrderStatus } from '../../hooks/useWorkOrders'
import { useInspectionItems, useUpdateInspectionItem } from '../../hooks/useInspectionItems'
import type { InspectionItem, ItemStatus, WorkOrderStatus } from '../../lib/types'

const ITEM_STATUS_OPTIONS = [
  { value: 'Open', label: 'Open' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Resolved', label: 'Resolved' },
]

const WO_STATUS_OPTIONS = [
  { value: 'Open', label: 'Open' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Closed', label: 'Closed' },
]

export function ContractorWorkOrderDetailPage(): JSX.Element {
  const { id } = useParams<{ id: string }>()
  const { profile } = useAuth()
  
  const { data: workOrder, isLoading } = useWorkOrder(id)
  const { data: items = [] } = useInspectionItems(workOrder?.plo_id)
  const updateItem = useUpdateInspectionItem()
  const updateWOStatus = useUpdateWorkOrderStatus()

  // Filter items by contractor's trade type + unassigned items
  const contractorItems = useMemo(() => {
    if (!profile?.trade_type) return []
    
    return items.filter(item => 
      item.trade_type === profile.trade_type || 
      item.trade_type === null
    )
  }, [items, profile?.trade_type])

  // Group items by trade type for display
  const groupedItems = useMemo(() => {
    const groups: Record<string, InspectionItem[]> = {}
    
    contractorItems.forEach(item => {
      const key = item.trade_type || 'Unassigned'
      if (!groups[key]) groups[key] = []
      groups[key].push(item)
    })
    
    return groups
  }, [contractorItems])

  const handleItemStatusChange = (itemId: string, newStatus: ItemStatus) => {
    updateItem.mutate({ id: itemId, item_status: newStatus })
  }

  const handleWOStatusChange = (newStatus: WorkOrderStatus) => {
    if (!id) return
    updateWOStatus.mutate({ id, status: newStatus })
  }

  if (isLoading || !workOrder) {
    return (
      <div className="w-full py-16 text-center">
        <div className="text-sm text-[#4A5568]">
          {isLoading ? 'Loading work order...' : 'Work order not found'}
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="mb-6">
        <Link
          to="/contractor/work-orders"
          className="inline-flex items-center gap-2 text-[#2563EB] hover:text-[#1D4ED8] text-sm font-medium mb-4"
        >
          <ArrowLeft size={16} />
          Work Orders
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-[#0F1117]">{workOrder.work_order_id}</h1>
            <p className="text-sm text-[#9AA5B4]">
              PLO {workOrder.plo?.plo_id} • LOT {workOrder.plo?.property?.lot_number}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={workOrder.status} />
            <Select
              value={workOrder.status}
              onChange={(e) => handleWOStatusChange(e.target.value as WorkOrderStatus)}
              options={WO_STATUS_OPTIONS}
              className="min-w-[120px]"
            />
          </div>
        </div>
      </div>

      {/* Property Info */}
      <Card className="p-5 mb-6">
        <h2 className="text-sm font-medium text-[#4A5568] uppercase tracking-wide mb-3">
          Property Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-[#9AA5B4]">Homeowner</p>
            <p className="text-sm font-medium text-[#0F1117]">
              {workOrder.plo?.property?.homeowner_name}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#9AA5B4]">Address</p>
            <p className="text-sm font-medium text-[#0F1117]">
              {workOrder.plo?.property?.address}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#9AA5B4]">Inspection Type</p>
            <p className="text-sm font-medium text-[#0F1117]">
              {workOrder.plo?.inspection_type}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#9AA5B4]">PLO Status</p>
            <StatusBadge status={workOrder.plo?.status || 'Scheduled'} />
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-[#E4E7EC]">
          <Link
            to={`/contractor/plos/${workOrder.plo_id}`}
            className="inline-flex items-center gap-2 text-[#2563EB] hover:text-[#1D4ED8] text-sm font-medium"
          >
            <ExternalLink size={16} />
            View Full PLO Details
          </Link>
        </div>
      </Card>

      {/* Items by Trade */}
      <div className="space-y-6">
        {Object.entries(groupedItems).map(([tradeType, tradeItems]) => (
          <Card key={tradeType} className="p-5">
            <h2 className="text-sm font-medium text-[#4A5568] uppercase tracking-wide mb-4">
              {tradeType} ({tradeItems.length} items)
            </h2>
            
            <div className="space-y-3">
              {tradeItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-4 p-3 bg-[#F5F7FA] rounded-lg border-l-4"
                  style={{
                    borderLeftColor:
                      item.severity === 'Urgent' ? '#DC2626' :
                      item.severity === 'Medium' ? '#F59E0B' : '#9CA3AF'
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-[#0F1117] mb-1">
                          {item.room}
                        </p>
                        <p className="text-sm text-[#4A5568]">
                          {item.description || 'No description'}
                        </p>
                      </div>
                      <div className="ml-4 flex items-center gap-2">
                        <SeverityBadge severity={item.severity} />
                        {item.is_hazard && (
                          <span className="text-xs bg-[#FEF2F2] text-[#DC2626] px-2 py-0.5 rounded border border-[#DC2626]">
                            🚩 Hazard
                          </span>
                        )}
                        {item.photo_url && (
                          <span className="text-xs text-[#9AA5B4]">📷</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-[#9AA5B4]">
                        Line {item.line_order}
                      </div>
                      <Select
                        value={item.item_status}
                        onChange={(e) => handleItemStatusChange(item.id, e.target.value as ItemStatus)}
                        options={ITEM_STATUS_OPTIONS}
                        className="w-32 text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}

        {Object.keys(groupedItems).length === 0 && (
          <Card className="p-8 text-center">
            <p className="text-sm text-[#9AA5B4]">
              No items assigned to your trade type ({profile?.trade_type}).
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}