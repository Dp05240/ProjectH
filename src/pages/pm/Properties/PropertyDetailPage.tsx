import type { JSX } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ClipboardList } from 'lucide-react'
import { Card } from '../../../components/ui/Card'
import { Button } from '../../../components/ui/Button'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { StatusBadge } from '../../../components/shared/StatusBadge'
import { useProperty } from '../../../hooks/useProperties'
import { usePropertyPlos } from '../../../hooks/usePLOs'
import { formatDateTime } from '../../../lib/format'

export function PropertyDetailPage(): JSX.Element {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: property } = useProperty(id)
  const { data: plos = [], isLoading } = usePropertyPlos(id)

  if (!property) return <div className="text-sm text-[#4A5568]">Property not found.</div>

  return (
    <div className="w-full">
      <Link to="/pm/properties" className="text-sm text-[#4A5568] hover:text-[#0F1117]">← Properties</Link>
      <Card className="mt-3 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-3xl font-bold text-[#0F1117]">LOT {property.lot_number}</div>
            <div className="text-sm mt-1">{property.homeowner_name}</div>
            <div className="text-xs text-[#9AA5B4] mt-1">{property.address}</div>
          </div>
          <Button variant="secondary">Edit</Button>
        </div>
      </Card>

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-[#0F1117]">Punch List Orders</h2>
        <Link to="/pm/plos/new"><Button>+ New PLO</Button></Link>
      </div>
      <Table
        data={plos.map((p, i) => ({ ...p, staggerIndex: i }))}
        loading={isLoading}
        rowKey={(r) => r.id}
        onRowClick={(r) => navigate(`/pm/plos/${r.id}`)}
        emptyState={<EmptyState icon={ClipboardList} title="No PLOs for this property yet." />}
        columns={[
          { header: 'PLO ID', accessor: 'plo_id', cell: (r) => <span className="text-blue-600">{r.plo_id}</span> },
          { header: 'Type', accessor: 'inspection_type' },
          { header: 'Inspector', accessor: 'assigned_inspector_id', cell: (r) => r.inspector?.full_name ?? 'Unassigned' },
          { header: 'Scheduled', accessor: 'scheduled_date', cell: (r) => formatDateTime(r.scheduled_date, r.scheduled_time) },
          { header: 'Status', accessor: 'status', cell: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}
