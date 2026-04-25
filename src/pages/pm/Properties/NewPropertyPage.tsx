import { useState } from 'react'
import type { FormEvent, JSX } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { PageHeader } from '../../../components/layout/PageHeader'
import { useAuth } from '../../../hooks/useAuth'
import { useCreateProperty } from '../../../hooks/useProperties'
import { useToast } from '../../../components/ui/useToast'

export function NewPropertyPage(): JSX.Element {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { toast } = useToast()
  const createProperty = useCreateProperty()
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
      navigate(`/pm/properties/${result.id}`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save property', 'error')
    }
  }

  return (
    <div className="w-full">
      <PageHeader title="New Property" actions={<Link to="/pm/properties"><Button variant="ghost">Back</Button></Link>} />
      <form onSubmit={onSubmit} className="w-full max-w-[640px] space-y-5">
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
        <div className="flex justify-end gap-2">
          <Link to="/pm/properties"><Button variant="secondary" type="button">Cancel</Button></Link>
          <Button type="submit" loading={createProperty.isPending}>Save Property</Button>
        </div>
      </form>
    </div>
  )
}
