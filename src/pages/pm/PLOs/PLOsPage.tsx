import { useMemo, useState } from 'react'
import type { JSX, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardList } from 'lucide-react'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Card } from '../../../components/ui/Card'
import { Table } from '../../../components/ui/Table'
import { EmptyState } from '../../../components/ui/EmptyState'
import { StatusBadge } from '../../../components/shared/StatusBadge'
import { FormModal } from '../../../components/ui/FormModal'
import { usePMPlosList, useCreatePLO } from '../../../hooks/usePLOs'
import { usePropertiesList } from '../../../hooks/useProperties'
import { useActiveInspectors } from '../../../hooks/useInspectors'
import { useAuth } from '../../../hooks/useAuth'
import { useToast } from '../../../components/ui/useToast'
import { formatDateTime } from '../../../lib/format'
import type { InspectionType } from '../../../lib/types'

const inspectionTypeOptions: InspectionType[] = ['Pre-Drywall', 'Home Demo', '30-Day', 'Interim', '1-Year']

export function PLOsPage(): JSX.Element {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const { data = [], isLoading } = usePMPlosList()
  const { data: properties = [] } = usePropertiesList()
  const { data: inspectors = [] } = useActiveInspectors()
  const createPLO = useCreatePLO()
  
  const [showNewModal, setShowNewModal] = useState(false)
  const [search, setSearch] = useState('')
  const [propertyId, setPropertyId] = useState('')
  const [inspectionType, setInspectionType] = useState<InspectionType>('Pre-Drywall')
  const [inspectorId, setInspectorId] = useState('')
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')
  const [notes, setNotes] = useState('')

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return data
      .filter((plo) => !q || plo.plo_id.toLowerCase().includes(q) || (plo.property?.lot_number ?? '').toLowerCase().includes(q))
      .map((plo, index) => ({
        ...plo,
        staggerIndex: index,
      }))
  }, [data, query])

  const filteredProperties = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return properties
    return properties.filter((p) => p.lot_number.toLowerCase().includes(q) || p.homeowner_name.toLowerCase().includes(q))
  }, [properties, search])

  const selectedProperty = properties.find((p) => p.id === propertyId)

  const resetForm = () => {
    setSearch('')
    setPropertyId('')
    setInspectionType('Pre-Drywall')
    setInspectorId('')
    setScheduledDate('')
    setScheduledTime('')
    setNotes('')
  }

  const handleNewPLO = () => {
    resetForm()
    setShowNewModal(true)
  }

  const onSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    if (!propertyId) return
    try {
      const created = await createPLO.mutateAsync({
        property_id: propertyId,
        inspection_type: inspectionType,
        assigned_inspector_id: inspectorId || null,
        scheduled_date: scheduledDate || null,
        scheduled_time: scheduledTime || null,
        notes: notes || null,
        created_by: profile?.rowId ?? null,
      })
      toast('PLO created', 'success')
      setShowNewModal(false)
      resetForm()
      navigate(`/pm/plos/${created.id}/print`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to create PLO', 'error')
    }
  }

  return (
    <div className="w-full">
      <PageHeader title="PLOs" actions={<Button onClick={handleNewPLO}>+ New PLO</Button>} />
      <div className="mb-4 max-w-md">
        <Input placeholder="Search by PLO ID or lot number..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <Table
        data={rows}
        loading={isLoading}
        rowKey={(r) => r.id}
        onRowClick={(r) => navigate(`/pm/plos/${r.id}`)}
        emptyState={(
          <EmptyState
            icon={ClipboardList}
            title="No PLOs found"
            action={{ label: '+ New PLO', onClick: handleNewPLO }}
          />
        )}
        columns={[
          { header: 'PLO ID', accessor: 'plo_id', cell: (r) => <span className="text-blue-600">{r.plo_id}</span> },
          { header: 'LOT #', accessor: 'lot', cell: (r) => r.property?.lot_number ?? '—' },
          { header: 'Homeowner', accessor: 'homeowner', cell: (r) => r.property?.homeowner_name ?? '—' },
          { header: 'Type', accessor: 'inspection_type' },
          { header: 'Inspector', accessor: 'inspector', cell: (r) => r.inspector?.full_name ?? 'Unassigned' },
          { header: 'Scheduled', accessor: 'scheduled', cell: (r) => formatDateTime(r.scheduled_date, r.scheduled_time) },
          { header: 'Status', accessor: 'status', cell: (r) => <StatusBadge status={r.status} /> },
        ]}
      />

      <FormModal
        open={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="New PLO"
        onSubmit={onSubmit}
        submitLabel="Create PLO"
        loading={createPLO.isPending}
      >
        <div className="space-y-5">
          <Card>
            <h3 className="text-sm font-semibold mb-3">Select Property</h3>
            {!selectedProperty ? (
              <div className="space-y-3">
                <Input placeholder="Search by lot number or homeowner..." value={search} onChange={(e) => setSearch(e.target.value)} />
                <div className="max-h-56 overflow-auto border border-[#E4E7EC] rounded-lg">
                  {filteredProperties.map((property) => (
                    <button key={property.id} type="button" className="w-full text-left px-3 py-2 border-b last:border-b-0 hover:bg-[#F5F7FA]" onClick={() => setPropertyId(property.id)}>
                      <div className="text-sm font-medium">LOT {property.lot_number} — {property.homeowner_name}</div>
                      <div className="text-xs text-[#9AA5B4]">{property.address}</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="border border-[#E4E7EC] rounded-lg p-3">
                <div className="text-sm font-medium">LOT {selectedProperty.lot_number} — {selectedProperty.homeowner_name}</div>
                <div className="text-xs text-[#9AA5B4]">{selectedProperty.address}</div>
                <Button type="button" variant="ghost" className="mt-2" onClick={() => setPropertyId('')}>Clear / Change</Button>
              </div>
            )}
          </Card>

          <Card>
            <h3 className="text-sm font-semibold mb-3">Inspection Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Select label="Inspection Type" value={inspectionType} onChange={(e) => setInspectionType(e.target.value as InspectionType)} options={inspectionTypeOptions.map((value) => ({ value, label: value }))} />
              <Select label="Assign Inspector" value={inspectorId} onChange={(e) => setInspectorId(e.target.value)} placeholder="Select inspector" options={inspectors.map((i) => ({ value: i.id, label: i.full_name }))} />
              <Input label="Date" type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} />
              <Input label="Time" type="time" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} />
            </div>
          </Card>

          <Card>
            <div className="flex flex-col gap-1">
              <label htmlFor="new-plo-notes" className="text-xs font-medium text-[#4A5568]">
                Notes
              </label>
              <textarea
                id="new-plo-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                placeholder="Optional notes…"
                className="w-full border border-[#E4E7EC] rounded-lg px-3 py-2 text-sm bg-white placeholder:text-[#9AA5B4] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent min-h-[120px] resize-y"
              />
            </div>
          </Card>
        </div>
      </FormModal>
    </div>
  )
}
