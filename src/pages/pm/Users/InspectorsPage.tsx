import { useState } from 'react'
import type { JSX, FormEvent } from 'react'
import { Pencil } from 'lucide-react'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Table } from '../../../components/ui/Table'
import { Input } from '../../../components/ui/Input'
import { Modal } from '../../../components/ui/Modal'
import { StatusBadge } from '../../../components/shared/StatusBadge'
import { useAuth } from '../../../hooks/useAuth'
import {
  useInspectorsList,
  useCreateInspector,
  useUpdateInspector,
  useToggleInspectorActive,
} from '../../../hooks/useInspectors'
import type { Inspector } from '../../../lib/types'
import { useToast } from '../../../components/ui/useToast'

type Row = Inspector & { staggerIndex: number }

export function InspectorsPage(): JSX.Element {
  const { user } = useAuth()
  const { toast } = useToast()
  const { data: inspectors = [], isLoading } = useInspectorsList()
  const createInspector = useCreateInspector()
  const updateInspector = useUpdateInspector()
  const toggleActive = useToggleInspectorActive()

  const [addOpen, setAddOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Inspector | null>(null)
  const [addForm, setAddForm] = useState({ full_name: '', email: '', password: '', phone: '' })
  const [editForm, setEditForm] = useState({ full_name: '', phone: '' })

  const rows: Row[] = inspectors.map((row, i) => ({ ...row, staggerIndex: i }))

  const onAddSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    try {
      await createInspector.mutateAsync({
        full_name: addForm.full_name,
        email: addForm.email,
        password: addForm.password,
        phone: addForm.phone || undefined,
      })
      toast('Inspector created', 'success')
      setAddOpen(false)
      setAddForm({ full_name: '', email: '', password: '', phone: '' })
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to create', 'error')
    }
  }

  const openEdit = (inspector: Inspector): void => {
    setEditTarget(inspector)
    setEditForm({ full_name: inspector.full_name, phone: inspector.phone ?? '' })
  }

  const onEditSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    if (!editTarget) return
    try {
      await updateInspector.mutateAsync({
        id: editTarget.id,
        full_name: editForm.full_name,
        phone: editForm.phone || null,
      })
      toast('Inspector updated', 'success')
      setEditTarget(null)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update', 'error')
    }
  }

  return (
    <div className="w-full">
      <PageHeader
        title="Inspectors"
        actions={<Button onClick={() => setAddOpen(true)}>Add Inspector</Button>}
      />

      <Table<Row>
        data={rows}
        loading={isLoading}
        rowKey={(r) => r.id}
        columns={[
          { header: 'Name', accessor: 'full_name' },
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
                  disabled={r.auth_user_id === user?.id && r.active}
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
        title="Add Inspector"
        footer={(
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" form="add-inspector-form" loading={createInspector.isPending}>Submit</Button>
          </>
        )}
      >
        <form id="add-inspector-form" onSubmit={onAddSubmit} className="space-y-3">
          <Input required label="Full Name" value={addForm.full_name} onChange={(e) => setAddForm({ ...addForm, full_name: e.target.value })} />
          <Input required label="Email" type="email" value={addForm.email} onChange={(e) => setAddForm({ ...addForm, email: e.target.value })} />
          <Input required label="Password" type="password" value={addForm.password} onChange={(e) => setAddForm({ ...addForm, password: e.target.value })} autoComplete="new-password" />
          <Input label="Phone" value={addForm.phone} onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })} />
        </form>
      </Modal>

      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Inspector"
        footer={(
          <>
            <Button variant="secondary" onClick={() => setEditTarget(null)}>Cancel</Button>
            <Button type="submit" form="edit-inspector-form" loading={updateInspector.isPending}>Save</Button>
          </>
        )}
      >
        {editTarget && (
          <form id="edit-inspector-form" onSubmit={onEditSubmit} className="space-y-3">
            <Input required label="Full Name" value={editForm.full_name} onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })} />
            <Input label="Phone" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
          </form>
        )}
      </Modal>
    </div>
  )
}
