import { useMemo, useRef, useState } from 'react'
import type { JSX } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Flag } from 'lucide-react'
import SignatureCanvas from 'react-signature-canvas'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { SeverityBadge } from '../../components/shared/SeverityBadge'
import { usePlo } from '../../hooks/usePLOs'
import { useInspectionItems } from '../../hooks/useInspectionItems'
import { supabase } from '../../lib/supabase'
import type { InspectionItem } from '../../lib/types'

interface GroupedItems {
  [room: string]: InspectionItem[]
}

export function CompleteInspectionPage(): JSX.Element {
  const { plo_id } = useParams<{ plo_id: string }>()
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const homeownerSigRef = useRef<SignatureCanvas>(null)
  const inspectorSigRef = useRef<SignatureCanvas>(null)

  const { data: plo } = usePlo(plo_id)
  const { data: items = [] } = useInspectionItems(plo_id)

  const stats = useMemo(() => {
    const totalItems = items.length
    const urgentItems = items.filter(item => item.severity === 'Urgent').length
    const hazardItems = items.filter(item => item.is_hazard).length
    return { totalItems, urgentItems, hazardItems }
  }, [items])

  const groupedItems = useMemo((): GroupedItems => {
    return items.reduce((acc, item) => {
      if (!acc[item.room]) acc[item.room] = []
      acc[item.room].push(item)
      return acc
    }, {} as GroupedItems)
  }, [items])

  const handleSubmit = async () => {
    if (!plo_id || !homeownerSigRef.current || !inspectorSigRef.current) return

    const homeownerSig = homeownerSigRef.current.toDataURL()
    const inspectorSig = inspectorSigRef.current.toDataURL()

    if (homeownerSigRef.current.isEmpty() || inspectorSigRef.current.isEmpty()) {
      alert('Both signatures are required')
      return
    }

    setIsSubmitting(true)
    try {
      const { error } = await supabase
        .from('plos')
        .update({
          homeowner_signature: homeownerSig,
          inspector_signature: inspectorSig,
          status: 'Under Review',
        })
        .eq('id', plo_id)

      if (error) throw error
      navigate('/inspector/dashboard')
    } catch (error) {
      console.error('Failed to submit inspection:', error)
      alert('Failed to submit inspection. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!plo) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-[#0F1117] mb-2">PLO not found</h1>
          <p className="text-sm text-[#4A5568]">The inspection you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      {/* Sticky Navy Header */}
      <header className="sticky top-0 z-50 bg-[#0F172A] text-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-lg font-bold">LOT {plo.property?.lot_number}</span>
            <span className="ml-3 text-[#2563EB]">{plo.plo_id}</span>
          </div>
          <button
            onClick={() => navigate(`/inspect/${plo_id}`)}
            className="flex items-center gap-2 text-white hover:text-[#BFDBFE] text-sm"
          >
            <ChevronLeft size={16} />
            Back
          </button>
        </div>
      </header>

      <div className="px-4 py-6 pb-20">
        <h1 className="text-xl font-semibold text-[#0F1117] mb-6">Review & Sign Off</h1>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-[#0F1117]">{stats.totalItems}</div>
            <div className="text-xs text-[#9AA5B4]">Total Items</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-[#DC2626]">{stats.urgentItems}</div>
            <div className="text-xs text-[#9AA5B4]">Urgent</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-2xl font-bold text-[#F59E0B]">{stats.hazardItems}</div>
            <div className="text-xs text-[#9AA5B4]">Hazards</div>
          </Card>
        </div>

        {/* Items by Room */}
        {Object.entries(groupedItems).length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-[#0F1117] mb-4">Inspection Items</h2>
            <div className="space-y-6">
              {Object.entries(groupedItems).map(([room, roomItems]) => (
                <div key={room}>
                  <h3 className="text-sm font-medium text-[#4A5568] mb-3 uppercase tracking-wide">
                    {room} ({roomItems.length})
                  </h3>
                  <div className="space-y-2">
                    {roomItems.map((item) => (
                      <div
                        key={item.id}
                        className={`p-4 border-l-4 bg-white border border-[#E4E7EC] rounded-xl shadow-sm`}
                        style={{ 
                          borderLeftColor: item.severity === 'Urgent' ? '#DC2626' : 
                                          item.severity === 'Medium' ? '#F59E0B' : '#9CA3AF' 
                        }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="text-sm text-[#0F1117] mb-1">{item.description || 'No description'}</p>
                            <div className="flex items-center gap-2">
                              <SeverityBadge severity={item.severity} />
                              {item.trade_type && (
                                <span className="text-xs bg-[#F5F7FA] text-[#4A5568] px-2 py-0.5 rounded">
                                  {item.trade_type}
                                </span>
                              )}
                              {item.is_hazard && (
                                <span className="flex items-center gap-1 text-xs text-[#DC2626]">
                                  <Flag size={12} />
                                  Hazard
                                </span>
                              )}
                              {item.photo_url && (
                                <span className="text-xs text-[#9AA5B4]">📷 Photo</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Signatures */}
        <div className="space-y-6">
          <h2 className="text-lg font-semibold text-[#0F1117]">Sign Off</h2>
          
          {/* Homeowner Signature */}
          <div>
            <label className="block text-sm font-medium text-[#0F1117] mb-2">
              Homeowner Signature *
            </label>
            <div className="border border-[#E4E7EC] rounded-lg bg-white">
              <SignatureCanvas
                ref={homeownerSigRef}
                canvasProps={{
                  width: window.innerWidth - 32,
                  height: 150,
                  className: 'signature-canvas rounded-lg',
                }}
                backgroundColor="white"
                penColor="black"
              />
            </div>
            <Button
              variant="ghost"
              onClick={() => homeownerSigRef.current?.clear()}
              className="mt-2 text-xs"
            >
              Clear
            </Button>
          </div>

          {/* Inspector Signature */}
          <div>
            <label className="block text-sm font-medium text-[#0F1117] mb-2">
              Inspector Signature *
            </label>
            <div className="border border-[#E4E7EC] rounded-lg bg-white">
              <SignatureCanvas
                ref={inspectorSigRef}
                canvasProps={{
                  width: window.innerWidth - 32,
                  height: 150,
                  className: 'signature-canvas rounded-lg',
                }}
                backgroundColor="white"
                penColor="black"
              />
            </div>
            <Button
              variant="ghost"
              onClick={() => inspectorSigRef.current?.clear()}
              className="mt-2 text-xs"
            >
              Clear
            </Button>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E4E7EC] p-4">
        <Button 
          onClick={handleSubmit}
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Inspection'}
        </Button>
      </div>
    </div>
  )
}