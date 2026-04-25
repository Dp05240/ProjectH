import { useMemo } from 'react'
import type { JSX } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Home, Calendar, User } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { SeverityBadge } from '../../components/shared/SeverityBadge'
import { StatusBadge } from '../../components/shared/StatusBadge'
import { usePlo } from '../../hooks/usePLOs'
import { useInspectionItems } from '../../hooks/useInspectionItems'
import { formatDateTime } from '../../lib/format'
import type { InspectionItem } from '../../lib/types'

export function ContractorPLODetailPage(): JSX.Element {
  const { id } = useParams<{ id: string }>()
  
  const { data: plo, isLoading: ploLoading } = usePlo(id)
  const { data: items = [], isLoading: itemsLoading } = useInspectionItems(id)

  // Group items by room
  const groupedItems = useMemo(() => {
    const groups: Record<string, InspectionItem[]> = {}
    
    items.forEach(item => {
      if (!groups[item.room]) groups[item.room] = []
      groups[item.room].push(item)
    })
    
    // Sort items within each room by line_order
    Object.keys(groups).forEach(room => {
      groups[room].sort((a, b) => a.line_order - b.line_order)
    })
    
    return groups
  }, [items])

  const stats = useMemo(() => {
    const totalItems = items.length
    const urgentItems = items.filter(item => item.severity === 'Urgent').length
    const hazardItems = items.filter(item => item.is_hazard).length
    return { totalItems, urgentItems, hazardItems }
  }, [items])

  if (ploLoading || !plo) {
    return (
      <div className="w-full py-16 text-center">
        <div className="text-sm text-[#4A5568]">
          {ploLoading ? 'Loading PLO details...' : 'PLO not found'}
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="mb-6">
        <Link
          to="/contractor/dashboard"
          className="inline-flex items-center gap-2 text-[#2563EB] hover:text-[#1D4ED8] text-sm font-medium mb-4"
        >
          <ArrowLeft size={16} />
          Dashboard
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-[#0F1117]">PLO {plo.plo_id}</h1>
            <p className="text-sm text-[#9AA5B4]">
              LOT {plo.property?.lot_number} • {plo.inspection_type}
            </p>
          </div>
          <StatusBadge status={plo.status} />
        </div>
      </div>

      {/* Property Information */}
      <Card className="p-5 mb-6">
        <h2 className="text-sm font-medium text-[#4A5568] uppercase tracking-wide mb-4">
          Property Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <Home size={16} className="text-[#9AA5B4]" />
            <div>
              <p className="text-xs text-[#9AA5B4]">Homeowner</p>
              <p className="text-sm font-medium text-[#0F1117]">
                {plo.property?.homeowner_name}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-[#F5F7FA] rounded flex items-center justify-center">
              <span className="text-xs">📍</span>
            </div>
            <div>
              <p className="text-xs text-[#9AA5B4]">Address</p>
              <p className="text-sm font-medium text-[#0F1117]">
                {plo.property?.address}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Calendar size={16} className="text-[#9AA5B4]" />
            <div>
              <p className="text-xs text-[#9AA5B4]">Scheduled</p>
              <p className="text-sm font-medium text-[#0F1117]">
                {formatDateTime(plo.scheduled_date, plo.scheduled_time)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <User size={16} className="text-[#9AA5B4]" />
            <div>
              <p className="text-xs text-[#9AA5B4]">Inspector</p>
              <p className="text-sm font-medium text-[#0F1117]">
                {plo.inspector?.full_name || 'Unassigned'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-[#F5F7FA] rounded flex items-center justify-center">
              <span className="text-xs">🏘️</span>
            </div>
            <div>
              <p className="text-xs text-[#9AA5B4]">Community</p>
              <p className="text-sm font-medium text-[#0F1117]">
                {plo.property?.community_name || '—'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-[#F5F7FA] rounded flex items-center justify-center">
              <span className="text-xs">🏗️</span>
            </div>
            <div>
              <p className="text-xs text-[#9AA5B4]">Builder</p>
              <p className="text-sm font-medium text-[#0F1117]">
                {plo.property?.builder_name || '—'}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-[#0F1117]">{stats.totalItems}</div>
          <div className="text-xs text-[#9AA5B4]">Total Items</div>
        </Card>
        
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-[#DC2626]">{stats.urgentItems}</div>
          <div className="text-xs text-[#9AA5B4]">Urgent</div>
        </Card>
        
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-[#F59E0B]">{stats.hazardItems}</div>
          <div className="text-xs text-[#9AA5B4]">Hazards</div>
        </Card>
      </div>

      {/* Inspection Items by Room */}
      {Object.keys(groupedItems).length > 0 ? (
        <div className="space-y-6">
          <h2 className="text-lg font-semibold text-[#0F1117]">Inspection Items</h2>
          
          {Object.entries(groupedItems).map(([room, roomItems]) => (
            <Card key={room} className="p-5">
              <h3 className="text-sm font-medium text-[#4A5568] uppercase tracking-wide mb-4">
                {room} ({roomItems.length} items)
              </h3>
              
              <div className="space-y-3">
                {roomItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-4 p-3 bg-[#F5F7FA] rounded-lg border-l-4"
                    style={{
                      borderLeftColor:
                        item.severity === 'Urgent' ? '#DC2626' :
                        item.severity === 'Medium' ? '#F59E0B' : '#9CA3AF'
                    }}
                  >
                    <div className="text-xs text-[#9AA5B4] w-8 pt-1">
                      {item.line_order}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-sm text-[#0F1117] pr-4">
                          {item.description || 'No description'}
                        </p>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <SeverityBadge severity={item.severity} />
                          {item.trade_type && (
                            <span className="text-xs bg-white text-[#4A5568] px-2 py-0.5 rounded border border-[#E4E7EC]">
                              {item.trade_type}
                            </span>
                          )}
                          {item.is_hazard && (
                            <span className="text-xs bg-[#FEF2F2] text-[#DC2626] px-2 py-0.5 rounded border border-[#DC2626]">
                              🚩 Hazard
                            </span>
                          )}
                          {item.photo_url && (
                            <span className="text-xs text-[#9AA5B4]">📷 Photo</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-xs text-[#9AA5B4]">
                        Status: {item.item_status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <p className="text-sm text-[#9AA5B4]">
            {itemsLoading ? 'Loading inspection items...' : 'No inspection items found for this PLO.'}
          </p>
        </Card>
      )}
    </div>
  )
}