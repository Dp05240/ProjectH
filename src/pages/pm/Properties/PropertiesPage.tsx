import { useMemo, useState } from 'react'
import type { JSX, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Home } from 'lucide-react'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { EmptyState } from '../../../components/ui/EmptyState'
import { FormModal } from '../../../components/ui/FormModal'
import { usePropertiesList, useCreateProperty } from '../../../hooks/useProperties'
import { useAuth } from '../../../hooks/useAuth'
import { useToast } from '../../../components/ui/useToast'
import { formatDate } from '../../../lib/format'

export function PropertiesPage(): JSX.Element {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { toast } = useToast()
  const { data = [], isLoading } = usePropertiesList()
  const createProperty = useCreateProperty()
  const [query, setQuery] = useState('')
  const [showNewModal, setShowNewModal] = useState(false)
  const [form, setForm] = useState({
    lot_number: '',
    community_name: '',
    builder_name: '',
    homeowner_name: '',
    homeowner_email: '',
    homeowner_phone: '',
    address: '',
    last_walkthrough: '',
    next_walkthrough: '',
  })

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return data
    return data.filter((p) => p.lot_number.toLowerCase().includes(q) || p.homeowner_name.toLowerCase().includes(q))
  }, [data, query])

  const resetForm = () => {
    setForm({
      lot_number: '',
      community_name: '',
      builder_name: '',
      homeowner_name: '',
      homeowner_email: '',
      homeowner_phone: '',
      address: '',
      last_walkthrough: '',
      next_walkthrough: '',
    })
  }

  const handleNewProperty = () => {
    resetForm()
    setShowNewModal(true)
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault()
    try {
      const result = await createProperty.mutateAsync({
        lot_number: form.lot_number,
        homeowner_name: form.homeowner_name,
        homeowner_email: form.homeowner_email || null,
        homeowner_phone: form.homeowner_phone || null,
        address: form.address,
        community_name: form.community_name || null,
        builder_name: form.builder_name || null,
        last_walkthrough: form.last_walkthrough || null,
        next_walkthrough: form.next_walkthrough || null,
        created_by: profile?.rowId ?? null,
      })
      toast('Property saved', 'success')
      setShowNewModal(false)
      resetForm()
      navigate(`/pm/properties/${result.id}`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save property', 'error')
    }
  }

  return (
    <div className="w-full">
      <PageHeader
        title="Properties"
        actions={<Button onClick={handleNewProperty}>+ New Property</Button>}
      />

      <div className="mb-4 max-w-md">
        <Input placeholder="Search by lot number or homeowner..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {isLoading ? <div className="py-16 text-sm text-[#4A5568]">Loading properties...</div> : filtered.length === 0 ? (
        <EmptyState
          icon={Home}
          title="No properties found"
          description="Add a property to start creating PLOs."
          action={{ label: '+ New Property', onClick: handleNewProperty }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full">
          {filtered.map((property, index) => (
            <Card key={property.id} staggerIndex={index} onClick={() => navigate(`/pm/properties/${property.id}`)}>
              <div className="flex items-start justify-between mb-3">
                <div className="text-2xl font-bold text-[#0F1117]">LOT {property.lot_number}</div>
                {property.community_name && <span className="text-xs px-2 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">{property.community_name}</span>}
              </div>
              <div className="text-sm font-medium text-[#0F1117]">{property.homeowner_name}</div>
              <div className="text-xs text-[#9AA5B4] mt-1">{property.address}</div>
              <div className="mt-4 pt-3 border-t border-[#E4E7EC] grid grid-cols-3 gap-2 text-xs text-[#4A5568]">
                <div><div className="text-[#9AA5B4]">Last</div><div>{formatDate(property.last_walkthrough)}</div></div>
                <div><div className="text-[#9AA5B4]">Next</div><div>{formatDate(property.next_walkthrough)}</div></div>
                <div><div className="text-[#9AA5B4]">PLOs</div><div>{property.plo_count}</div></div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <FormModal
        open={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="New Property"
        onSubmit={onSubmit}
        submitLabel="Save Property"
        loading={createProperty.isPending}
      >
        <div className="space-y-5">
          <Card>
            <h3 className="text-sm font-semibold mb-4">Lot</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Input required label="Lot Number" value={form.lot_number} onChange={(e) => setForm({ ...form, lot_number: e.target.value })} />
              <Input label="Community Name" value={form.community_name} onChange={(e) => setForm({ ...form, community_name: e.target.value })} />
              <Input label="Builder Name" value={form.builder_name} onChange={(e) => setForm({ ...form, builder_name: e.target.value })} />
            </div>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold mb-4">Homeowner</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input required label="Full Name" value={form.homeowner_name} onChange={(e) => setForm({ ...form, homeowner_name: e.target.value })} />
              <Input label="Email" type="email" value={form.homeowner_email} onChange={(e) => setForm({ ...form, homeowner_email: e.target.value })} />
              <Input label="Phone" value={form.homeowner_phone} onChange={(e) => setForm({ ...form, homeowner_phone: e.target.value })} />
              <Input required label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold mb-4">Schedule</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input label="Last Walkthrough" type="date" value={form.last_walkthrough} onChange={(e) => setForm({ ...form, last_walkthrough: e.target.value })} />
              <Input label="Next Walkthrough" type="date" value={form.next_walkthrough} onChange={(e) => setForm({ ...form, next_walkthrough: e.target.value })} />
            </div>
          </Card>
        </div>
      </FormModal>
    </div>
  )
}
