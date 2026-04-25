import type { JSX } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Card } from '../../../components/ui/Card'
import { Button } from '../../../components/ui/Button'
import { StatusBadge } from '../../../components/shared/StatusBadge'
import { SeverityBadge } from '../../../components/shared/SeverityBadge'
import { usePlo, useUpdatePLOStatus } from '../../../hooks/usePLOs'
import { supabase } from '../../../lib/supabase'
import { buildInspectUrl } from '../../../lib/qr'
import { formatDateTime } from '../../../lib/format'
import type { InspectionItem } from '../../../lib/types'

export function PLODetailPage(): JSX.Element {
  const { id } = useParams()
  const { data: plo } = usePlo(id)
  const updateStatus = useUpdatePLOStatus()

  const { data: property } = useQuery({
    queryKey: ['property-detail', plo?.property_id],
    enabled: Boolean(plo?.property_id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('properties')
        .select('lot_number, homeowner_name, address')
        .eq('id', plo!.property_id)
        .single()
      if (error) throw new Error(error.message)
      return data
    },
  })

  const { data: items = [] } = useQuery({
    queryKey: ['inspection-items', id],
    enabled: Boolean(id),
    queryFn: async (): Promise<InspectionItem[]> => {
      const res = await supabase.from('inspection_items').select('*').eq('plo_id', id ?? '').order('room').order('line_order')
      if (res.error) throw new Error(res.error.message)
      return (res.data ?? []) as InspectionItem[]
    },
  })

  if (!plo) return <div className="text-sm text-[#4A5568]">PLO not found.</div>

  const urgentCount = items.filter((i) => i.severity === 'Urgent').length
  const hazardCount = items.filter((i) => i.is_hazard).length
  const grouped = items.reduce<Record<string, InspectionItem[]>>((acc, item) => {
    acc[item.room] = [...(acc[item.room] ?? []), item]
    return acc
  }, {})

  return (
    <div className="w-full">
      <Link to="/pm/plos" className="text-sm text-[#4A5568] hover:text-[#0F1117]">← PLOs</Link>
      <Card className="mt-3 mb-4">
        <div className="flex flex-col lg:flex-row justify-between gap-4">
          <div>
            <div className="text-3xl font-bold">LOT {property?.lot_number ?? '—'}</div>
            <div className="text-blue-600 font-medium">{plo.plo_id}</div>
            <div className="mt-2"><StatusBadge status={plo.status} /></div>
            <div className="text-sm mt-2">{plo.inspection_type} • {formatDateTime(plo.scheduled_date, plo.scheduled_time)} • {plo.inspector?.full_name ?? 'Unassigned'}</div>
            <div className="text-xs text-[#9AA5B4] mt-1">{property?.homeowner_name} • {property?.address}</div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <QRCodeSVG value={buildInspectUrl(plo.plo_id)} size={80} />
            <Link to={`/pm/plos/${plo.id}/print`}><Button variant="secondary">Print Work Order</Button></Link>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <Card><div className="text-2xl font-semibold">{items.length}</div><div className="text-xs text-[#9AA5B4]">Items</div></Card>
        <Card><div className="text-2xl font-semibold">{urgentCount}</div><div className="text-xs text-[#9AA5B4]">Urgent</div></Card>
        <Card><div className="text-2xl font-semibold">{hazardCount}</div><div className="text-xs text-[#9AA5B4]">Hazards</div></Card>
      </div>

      {Object.entries(grouped).map(([room, roomItems]) => (
        <Card key={room} className="mb-3">
          <h3 className="text-sm font-semibold mb-2">{room}</h3>
          <div className="space-y-2">
            {roomItems.map((item) => (
              <div key={item.id} className="border-l-4 pl-3 py-2 border-[#E4E7EC]">
                <div className="flex flex-wrap gap-2 items-center mb-1">
                  <SeverityBadge severity={item.severity} />
                  {item.is_hazard && <span className="inline-flex items-center text-xs text-red-700"><AlertTriangle size={12} className="mr-1" />Hazard</span>}
                  <StatusBadge status={item.item_status === 'Resolved' ? 'Closed' : item.item_status === 'In Progress' ? 'In Progress' : 'Open'} />
                </div>
                <div className="text-sm">{item.description || 'No description'}</div>
              </div>
            ))}
          </div>
        </Card>
      ))}

      {(plo.status === 'Scheduled' || plo.status === 'In Progress') && (
        <div className="mt-4">
          <Button loading={updateStatus.isPending} onClick={() => updateStatus.mutate({ id: plo.id, status: 'Under Review' })}>
            Submit for Review
          </Button>
        </div>
      )}
    </div>
  )
}
