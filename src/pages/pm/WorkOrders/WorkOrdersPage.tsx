import { useMemo, useState } from 'react'
import type { JSX, MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { Wrench } from 'lucide-react'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Modal } from '../../../components/ui/Modal'
import { Select } from '../../../components/ui/Select'
import { StatusBadge } from '../../../components/shared/StatusBadge'
import { usePMWorkOrdersList, useAssignContractor } from '../../../hooks/useWorkOrders'
import { useActiveContractors } from '../../../hooks/useContractors'
import type { WorkOrder, WorkOrderStatus } from '../../../lib/types'

type Filter = 'all' | WorkOrderStatus

type WoRow = WorkOrder & { staggerIndex: number }

export function WorkOrdersPage(): JSX.Element {
  const navigate = useNavigate()
  const [filter, setFilter] = useState<Filter>('all')
  const { data: workOrders = [], isLoading } = usePMWorkOrdersList()
  const { data: contractors = [] } = useActiveContractors()
  const assignContractor = useAssignContractor()

  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [selectedWoId, setSelectedWoId] = useState<string | null>(null)
  const [assignContractorId, setAssignContractorId] = useState('')

  const rows: WoRow[] = useMemo(() => {
    const filtered =
      filter === 'all'
        ? workOrders
        : workOrders.filter((w) => w.status === filter)
    return filtered.map((w, index) => ({ ...w, staggerIndex: index }))
  }, [workOrders, filter])

  const selectedWo = workOrders.find((w) => w.id === selectedWoId)

  const openAssign = (e: MouseEvent, wo: WorkOrder): void => {
    e.stopPropagation()
    setSelectedWoId(wo.id)
    setAssignContractorId(wo.assigned_contractor_id ?? '')
    setAssignModalOpen(true)
  }

  const submitAssign = async (): Promise<void> => {
    if (!selectedWoId) return
    await assignContractor.mutateAsync({
      workOrderId: selectedWoId,
      contractorId: assignContractorId || null,
    })
    setAssignModalOpen(false)
    setSelectedWoId(null)
  }

  return (
    <div className="w-full">
      <PageHeader title="Work Orders" />

      <div className="flex flex-wrap gap-2 mb-4">
        {(['all', 'Open', 'In Progress', 'Closed'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab === 'all' ? 'all' : tab)}
            className={`px-3 py-1.5 text-sm rounded-lg border ${
              (tab === 'all' && filter === 'all') || (tab !== 'all' && filter === tab)
                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                : 'bg-white text-[#4A5568] border-[#E4E7EC] hover:bg-[#F5F7FA]'
            }`}
          >
            {tab === 'all' ? 'All' : tab}
          </button>
        ))}
      </div>

      <Table<WoRow>
        data={rows}
        loading={isLoading}
        rowKey={(r) => r.id}
        onRowClick={(r) => navigate(`/pm/work-orders/${r.id}`)}
        emptyState={<EmptyState icon={Wrench} title="No work orders" />}
        columns={[
          { header: 'WO ID', accessor: 'work_order_id', cell: (r) => <span className="text-blue-600">{r.work_order_id}</span> },
          { header: 'PLO ID', accessor: 'plo_id', cell: (r) => r.plo?.plo_id ?? '—' },
          { header: 'LOT #', accessor: 'lot', cell: (r) => r.plo?.property?.lot_number ?? '—' },
          { header: 'Homeowner', accessor: 'homeowner', cell: (r) => r.plo?.property?.homeowner_name ?? '—' },
          {
            header: 'Assigned To',
            accessor: 'contractor',
            cell: (r) => r.contractor?.full_name ?? '—',
          },
          {
            header: 'Created',
            accessor: 'created_at',
            cell: (r) => {
              try {
                return format(parseISO(r.created_at), 'MMM d, yyyy h:mm a')
              } catch {
                return r.created_at
              }
            },
          },
          { header: 'Status', accessor: 'status', cell: (r) => <StatusBadge status={r.status} /> },
          {
            header: 'Actions',
            accessor: 'id',
            cell: (r) =>
              !r.assigned_contractor_id ? (
                <Button type="button" size="sm" variant="secondary" onClick={(e) => openAssign(e, r)}>
                  Assign
                </Button>
              ) : (
                <span className="text-xs text-[#9AA5B4]">—</span>
              ),
          },
        ]}
      />

      <Modal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title="Assign contractor"
        footer={(
          <>
            <Button variant="secondary" onClick={() => setAssignModalOpen(false)}>Cancel</Button>
            <Button loading={assignContractor.isPending} onClick={() => void submitAssign()}>Save</Button>
          </>
        )}
      >
        <p className="text-sm text-[#4A5568] mb-3">
          {selectedWo ? `Work order ${selectedWo.work_order_id}` : ''}
        </p>
        <Select
          label="Contractor"
          value={assignContractorId}
          onChange={(e) => setAssignContractorId(e.target.value)}
          placeholder="Select contractor"
          options={contractors.map((c) => ({ value: c.id, label: c.full_name }))}
        />
      </Modal>
    </div>
  )
}
