import type { JSX } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ClipboardList, Home, TriangleAlert, CheckCircle2 } from 'lucide-react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { Table } from '../../components/ui/Table'
import { StatusBadge } from '../../components/shared/StatusBadge'
import { useDashboardStats } from '../../hooks/useDashboardStats'
import { usePMPlosList } from '../../hooks/usePLOs'
import { formatDateTime } from '../../lib/format'

type DashboardPloRow = {
  id: string
  plo_id: string
  lot: string
  homeowner: string
  type: string
  inspector: string
  scheduled: string
  status: 'Scheduled' | 'In Progress' | 'Under Review' | 'Closed'
}

export function Dashboard(): JSX.Element {
  const navigate = useNavigate()
  const { data: stats } = useDashboardStats()
  const { data: plos = [], isLoading } = usePMPlosList()

  const rows: DashboardPloRow[] = plos.slice(0, 12).map((plo) => ({
    id: plo.id,
    plo_id: plo.plo_id,
    lot: plo.property?.lot_number ?? '—',
    homeowner: plo.property?.homeowner_name ?? '—',
    type: plo.inspection_type,
    inspector: plo.inspector?.full_name ?? 'Unassigned',
    scheduled: formatDateTime(plo.scheduled_date, plo.scheduled_time),
    status: plo.status,
  })) as DashboardPloRow[]

  return (
    <div className="w-full">
      <PageHeader
        title="Dashboard"
        actions={(
          <>
            <Button variant="secondary" onClick={() => navigate('/pm/properties')}>+ New Property</Button>
            <Button onClick={() => navigate('/pm/plos')}>+ New PLO</Button>
          </>
        )}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Card staggerIndex={0}><Stat icon={Home} label="Total Properties" value={stats?.totalProperties ?? 0} /></Card>
        <Card staggerIndex={1}><Stat icon={ClipboardList} label="Active PLOs" value={stats?.activePLOs ?? 0} /></Card>
        <Card staggerIndex={2}><Stat icon={TriangleAlert} label="Urgent Items" value={stats?.urgentItems ?? 0} /></Card>
        <Card staggerIndex={3}><Stat icon={CheckCircle2} label="Closed This Month" value={stats?.closedThisMonth ?? 0} /></Card>
      </div>

      <Table<DashboardPloRow>
        data={rows}
        loading={isLoading}
        rowKey={(row) => row.id}
        emptyState={(
          <EmptyState
            icon={ClipboardList}
            title="No PLOs yet"
            description="Create your first punch list order to get started."
            action={{ label: '+ New PLO', onClick: () => { void navigate('/pm/plos') } }}
          />
        )}
        columns={[
          { header: 'PLO ID', accessor: 'plo_id', cell: (r) => <Link to={`/pm/plos/${r.id}`} className="text-blue-600 hover:underline">{r.plo_id}</Link> },
          { header: 'LOT #', accessor: 'lot' },
          { header: 'Homeowner', accessor: 'homeowner' },
          { header: 'Type', accessor: 'type' },
          { header: 'Inspector', accessor: 'inspector' },
          { header: 'Scheduled', accessor: 'scheduled' },
          { header: 'Status', accessor: 'status', cell: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

function Stat({ icon: Icon, label, value }: { icon: typeof Home; label: string; value: number }): JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end text-[#9AA5B4]"><Icon size={18} /></div>
      <div className="text-3xl font-semibold text-[#0F1117]">{value}</div>
      <div className="text-sm text-[#9AA5B4]">{label}</div>
    </div>
  )
}
