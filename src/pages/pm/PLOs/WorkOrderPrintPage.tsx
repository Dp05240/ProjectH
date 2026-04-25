import type { JSX } from 'react'
import { Link, useParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { usePlo } from '../../../hooks/usePLOs'
import { buildInspectUrl } from '../../../lib/qr'
import { formatDateTime } from '../../../lib/format'

export function WorkOrderPrintPage(): JSX.Element {
  const { id } = useParams()
  const { data: plo } = usePlo(id)

  if (!plo) return <div className="text-sm text-[#4A5568]">PLO not found.</div>

  return (
    <div className="w-full">
      <div className="flex gap-2 mb-4 print:hidden">
        <Link to={`/pm/plos/${plo.id}`}><Button variant="secondary">Back</Button></Link>
        <Button onClick={() => window.print()}>Print</Button>
      </div>

      <Card className="print:shadow-none print:border-none">
        <div className="flex justify-between items-start gap-6">
          <div>
            <div className="text-xl font-semibold">Project<span className="text-[#2563EB]">{'{H}'}</span>C</div>
            <div className="text-xs uppercase tracking-wide text-[#9AA5B4] mt-2">Work Order</div>
            <div className="text-2xl font-bold mt-1">{plo.plo_id}</div>
            <div className="text-sm mt-1">{plo.inspection_type}</div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase tracking-wide text-[#9AA5B4]">LOT</div>
            <div className="text-6xl font-bold leading-none"> {plo.property?.lot_number ?? '—'} </div>
            <div className="mt-2 inline-block"><QRCodeSVG size={120} value={buildInspectUrl(plo.plo_id)} /></div>
          </div>
        </div>

        <hr className="my-6 border-[#E4E7EC]" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <Info label="Homeowner" value={plo.property?.homeowner_name ?? '—'} />
          <Info label="Scheduled" value={formatDateTime(plo.scheduled_date, plo.scheduled_time)} />
          <Info label="Address" value={plo.property?.address ?? '—'} />
          <Info label="Inspector" value={plo.inspector?.full_name ?? 'Unassigned'} />
          <Info label="Community" value={plo.property?.community_name ?? '—'} />
          <Info label="Phone" value={plo.property?.homeowner_phone ?? '—'} />
        </div>

        <div className="mt-6 border border-[#E4E7EC] rounded-lg p-4 text-center">
          <div className="text-xs uppercase tracking-wide text-[#9AA5B4]">Access Code</div>
          <div className="text-3xl font-bold font-mono mt-2">{plo.access_code ?? '—'}</div>
          <div className="text-xs text-[#9AA5B4] mt-2">Use this code if prompted when scanning QR</div>
        </div>

        {plo.notes && (
          <div className="mt-4 border border-[#E4E7EC] rounded-lg p-4 text-sm">
            <div className="font-medium mb-1">Notes</div>
            <div>{plo.notes}</div>
          </div>
        )}

        <div className="mt-6 text-xs text-[#9AA5B4]">
          Scan the QR code to open this inspection in Project{'{H}'}C — projecth.nimphstudios.com
        </div>
      </Card>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-[#9AA5B4]">{label}</div>
      <div className="text-sm text-[#0F1117]">{value}</div>
    </div>
  )
}
