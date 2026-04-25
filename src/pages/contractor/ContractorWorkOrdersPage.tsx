import { useMemo } from 'react'
import type { JSX } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Wrench } from 'lucide-react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Table } from '../../components/ui/Table'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatusBadge } from '../../components/shared/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { usePMWorkOrdersList } from '../../hooks/useWorkOrders'
import { formatDateTime } from '../../lib/format'
import type { WorkOrder } from '../../lib/types'

type ContractorWorkOrder = WorkOrder & { staggerIndex: number }

export function ContractorWorkOrdersPage(): JSX.Element {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { data: allWorkOrders = [], isLoading } = usePMWorkOrdersList()

  const myWorkOrders = useMemo(() => {
    return allWorkOrders.filter(wo => wo.assigned_contractor_id === profile?.rowId)
  }, [allWorkOrders, profile?.rowId])

  const rows: ContractorWorkOrder[] = useMemo(() => {
    return myWorkOrders.map((wo, index) => ({
      ...wo,
      staggerIndex: index,
    }))
  }, [myWorkOrders])

  return (
    <div className="w-full">
      <PageHeader title="My Work Orders" />

      <Table<ContractorWorkOrder>
        data={rows}
        loading={isLoading}
        rowKey={(r) => r.id}
        onRowClick={(r) => navigate(`/contractor/work-orders/${r.id}`)}
        emptyState={
          <EmptyState
            icon={Wrench}
            title="No work orders assigned"
            description="You'll see work orders here once they're assigned to you."
          />
        }
        columns={[
          {
            header: 'WO ID',
            accessor: 'work_order_id',
            cell: (r) => <span className="text-blue-600 font-medium">{r.work_order_id}</span>
          },
          {
            header: 'PLO ID',
            accessor: 'plo_id',
            cell: (r) => (
              <Link 
                to={`/contractor/plos/${r.plo_id}`}
                className="text-blue-600 hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                {r.plo?.plo_id ?? '—'}
              </Link>
            )
          },
          {
            header: 'LOT #',
            accessor: 'lot',
            cell: (r) => r.plo?.property?.lot_number ?? '—'
          },
          {
            header: 'Homeowner',
            accessor: 'homeowner',
            cell: (r) => r.plo?.property?.homeowner_name ?? '—'
          },
          {
            header: 'Created',
            accessor: 'created_at',
            cell: (r) => formatDateTime(r.created_at)
          },
          {
            header: 'Status',
            accessor: 'status',
            cell: (r) => <StatusBadge status={r.status} />
          },
        ]}
      />
    </div>
  )
}