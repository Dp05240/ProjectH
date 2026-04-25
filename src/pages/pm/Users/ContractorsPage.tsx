import { useState } from 'react'
import type { JSX, FormEvent } from 'react'
import { Pencil } from 'lucide-react'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Table } from '../../../components/ui/Table'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Modal } from '../../../components/ui/Modal'
import { StatusBadge } from '../../../components/shared/StatusBadge'
import {
  useContractorsList,
  useCreateContractor,
  useUpdateContractor,
  useToggleContractorActive,
} from '../../../hooks/useContractors'
import type { Contractor, TradeType } from '../../../lib/types'
import { useToast } from '../../../components/ui/useToast'

const TRADE_OPTIONS: { value: TradeType; label: string }[] = [
  { value: 'Painter', label: 'Painter' },
  { value: 'Plumber', label: 'Plumber' },
  { value: 'Electrician', label: 'Electrician' },
  { value: 'Carpenter', label: 'Carpenter' },
  { value: 'Hardware', label: 'Hardware' },
  { value: 'HVAC', label: 'HVAC' },
  { value: 'Roofer', label: 'Roofer' },
  { value: 'General', label: 'General' },
]

type Row = Contractor & { staggerIndex: number }

export function ContractorsPage(): JSX.Element {
  const { toast } = useToast()
  const { data: contractors = [], isLoading } = useContractorsList()
  const createContractor = useCreateContractor()
  const updateContractor = useUpdateContractor()
  const toggleActive = useToggleContractorActive()

  const [addOpen, setAddOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Contractor | null>(null)
  const [addForm, setAddForm] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    company_name: '',
    trade_type: 'General' as TradeType,
  })
  const [editForm, setEditForm] = useState({
    full_name: '',
    phone: '',
    company_name: '',
    trade_type: 'General' as TradeType,
  })

  const rows: Row[] = contractors.map((row, i) => ({ ...row, staggerIndex: i }))

  const onAddSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    try {
      await createContractor.mutateAsync({
        full_name: addForm.full_name,
        email: addForm.email,
        password: addForm.password,
        phone: addForm.phone || undefined,
        company_name: addForm.company_name || undefined,
        trade_type: addForm.trade_type,
      })
      toast('Contractor created', 'success')
      setAddOpen(false)
      setAddForm({
        full_name: '',
        email: '',
        password: '',
        phone: '',
        company_name: '',
        trade_type: 'General',
      })
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to create', 'error')
    }
  }

  const openEdit = (c: Contractor): void => {
    setEditTarget(c)
    setEditForm({
      full_name: c.full_name,
      phone: c.phone ?? '',
      company_name: c.company_name ?? '',
      trade_type: c.trade_type,
    })
  }

  const onEditSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    if (!editTarget) return
    try {
      await updateContractor.mutateAsync({
        id: editTarget.id,
        full_name: editForm.full_name,
        phone: editForm.phone || null,
        company_name: editForm.company_name || null,
        trade_type: editForm.trade_type,
      })
      toast('Contractor updated', 'success')
      setEditTarget(null)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update', 'error')
    }
  }

  return (
    <div className="w-full">
      <PageHeader
        title="Contractors"
        actions={<Button onClick={() => setAddOpen(true)}>Add Contractor</Button>}
      />

      <Table<Row>
        data={rows}
        loading={isLoading}
        rowKey={(r) => r.id}
        columns={[
          { header: 'Name', accessor: 'full_name' },
          { header: 'Company', accessor: 'company_name', cell: (r) => r.company_name ?? '—' },
          { header: 'Trade', accessor: 'trade_type' },
          { header: 'Email', accessor: 'email' },
          { header: 'Phone', accessor: 'phone', cell: (r) => r.phone ?? '—' },
          { header: 'Status', accessor: 'active', cell: (r) => (r.active ? <StatusBadge status="Active" /> : <StatusBadge status="Inactive" />) },
          {
            header: 'Actions',
            accessor: 'id',
            cell: (r) => (
              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="p-1 rounded hover:bg-[#F5F7FA] text-[#4A5568]" aria-label="Edit" onClick={() => openEdit(r)}>
                  <Pencil size={16} />
                </button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => void toggleActive.mutateAsync({ id: r.id, active: !r.active })}
                >
                  {r.active ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Contractor"
        footer={(
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" form="add-contractor-form" loading={createContractor.isPending}>Submit</Button>
          </>
        )}
      >
        <form id="add-contractor-form" onSubmit={onAddSubmit} className="space-y-3">
          <Input required label="Full Name" value={addForm.full_name} onChange={(e) => setAddForm({ ...addForm, full_name: e.target.value })} />
          <Input label="Company Name" value={addForm.company_name} onChange={(e) => setAddForm({ ...addForm, company_name: e.target.value })} />
          <Select
            required
            label="Trade Type"
            value={addForm.trade_type}
            onChange={(e) => setAddForm({ ...addForm, trade_type: e.target.value as TradeType })}
            options={TRADE_OPTIONS}
          />
          <Input required label="Email" type="email" value={addForm.email} onChange={(e) => setAddForm({ ...addForm, email: e.target.value })} />
          <Input required label="Password" type="password" value={addForm.password} onChange={(e) => setAddForm({ ...addForm, password: e.target.value })} autoComplete="new-password" />
          <Input label="Phone" value={addForm.phone} onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })} />
        </form>
      </Modal>

      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Contractor"
        footer={(
          <>
            <Button variant="secondary" onClick={() => setEditTarget(null)}>Cancel</Button>
            <Button type="submit" form="edit-contractor-form" loading={updateContractor.isPending}>Save</Button>
          </>
        )}
      >
        {editTarget && (
          <form id="edit-contractor-form" onSubmit={onEditSubmit} className="space-y-3">
            <Input required label="Full Name" value={editForm.full_name} onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })} />
            <Input label="Company Name" value={editForm.company_name} onChange={(e) => setEditForm({ ...editForm, company_name: e.target.value })} />
            <Select
              required
              label="Trade Type"
              value={editForm.trade_type}
              onChange={(e) => setEditForm({ ...editForm, trade_type: e.target.value as TradeType })}
              options={TRADE_OPTIONS}
            />
            <Input label="Phone" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
          </form>
        )}
      </Modal>
    </div>
  )
}
