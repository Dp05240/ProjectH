import { useMemo } from 'react'
import type { JSX } from 'react'
import { Link } from 'react-router-dom'
import { Wrench } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Table } from '../../components/ui/Table'
import { EmptyState } from '../../components/ui/EmptyState'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/shared/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { usePMWorkOrdersList } from '../../hooks/useWorkOrders'
import type { WorkOrder } from '../../lib/types'

type ContractorWorkOrder = WorkOrder & { staggerIndex: number }

export function ContractorDashboard(): JSX.Element {
  const { profile } = useAuth()
  const { data: allWorkOrders = [], isLoading } = usePMWorkOrdersList()

  const myWorkOrders = useMemo(() => {
    return allWorkOrders.filter(wo => wo.assigned_contractor_id === profile?.rowId)
  }, [allWorkOrders, profile?.rowId])

  const stats = useMemo(() => {
    const open = myWorkOrders.filter(wo => wo.status === 'Open').length
    const inProgress = myWorkOrders.filter(wo => wo.status === 'In Progress').length
    const closed = myWorkOrders.filter(wo => wo.status === 'Closed').length
    return { open, inProgress, closed }
  }, [myWorkOrders])

  const rows: ContractorWorkOrder[] = useMemo(() => {
    return myWorkOrders.map((wo, index) => ({
      ...wo,
      staggerIndex: index,
    }))
  }, [myWorkOrders])

  if (isLoading) {
    return (
      <div className="w-full py-16 text-center">
        <div className="text-sm text-[#4A5568]">Loading work orders...</div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-[#0F1117]">My Work Orders</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card staggerIndex={0} className="p-5">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-2xl font-bold text-[#0F1117]">{stats.open}</div>
              <div className="text-sm text-[#9AA5B4]">Open</div>
            </div>
            <div className="text-[#9AA5B4]">
              <Wrench size={20} />
            </div>
          </div>
        </Card>

        <Card staggerIndex={1} className="p-5">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-2xl font-bold text-[#F59E0B]">{stats.inProgress}</div>
              <div className="text-sm text-[#9AA5B4]">In Progress</div>
            </div>
            <div className="text-[#9AA5B4]">
              <Wrench size={20} />
            </div>
          </div>
        </Card>

        <Card staggerIndex={2} className="p-5">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-2xl font-bold text-[#059669]">{stats.closed}</div>
              <div className="text-sm text-[#9AA5B4]">Closed</div>
            </div>
            <div className="text-[#9AA5B4]">
              <Wrench size={20} />
            </div>
          </div>
        </Card>
      </div>

      {/* Work Orders Table */}
      <Table<ContractorWorkOrder>
        data={rows}
        loading={isLoading}
        rowKey={(r) => r.id}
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
            cell: (r) => r.plo?.plo_id ?? '—'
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
            header: 'Status',
            accessor: 'status',
            cell: (r) => <StatusBadge status={r.status} />
          },
          {
            header: 'Actions',
            accessor: 'id',
            cell: (r) => (
              <Link to={`/contractor/work-orders/${r.id}`}>
                <Button size="sm" variant="secondary">
                  View
                </Button>
              </Link>
            )
          }
        ]}
      />
    </div>
  )
}