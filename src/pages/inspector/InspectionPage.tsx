import { useCallback, useMemo, useState, useRef } from 'react'
import type { JSX, ChangeEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Camera, ChevronLeft, Mic, Plus } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { usePlo } from '../../hooks/usePLOs'
import { useInspectionItems, useCreateInspectionItem, useUpdateInspectionItem, useUploadItemPhoto } from '../../hooks/useInspectionItems'
import { useUpdatePLOStatus } from '../../hooks/usePLOs'
import { supabase } from '../../lib/supabase'
import type { InspectionItem, Room, Severity, TradeType } from '../../lib/types'

const ROOMS: Room[] = [
  'Kitchen', 'Living Room', 'Master Bedroom', 'Bedroom 2', 'Bedroom 3',
  'Bathroom', 'Master Bath', 'Laundry', 'Garage', 'Basement',
  'Exterior', 'Roof', 'Other'
]

const TRADE_OPTIONS = [
  { value: '', label: 'None' },
  { value: 'Painter', label: 'Painter' },
  { value: 'Plumber', label: 'Plumber' },
  { value: 'Electrician', label: 'Electrician' },
  { value: 'Carpenter', label: 'Carpenter' },
  { value: 'Hardware', label: 'Hardware' },
  { value: 'HVAC', label: 'HVAC' },
  { value: 'Roofer', label: 'Roofer' },
  { value: 'General', label: 'General' },
]

const SEVERITY_COLORS = {
  Low: '#9CA3AF',
  Medium: '#F59E0B',
  Urgent: '#DC2626',
}

interface RoomItemCounts {
  [room: string]: {
    total: number
    urgent: boolean
    hazard: boolean
  }
}

function SeverityDot({ 
  severity, 
  onClick 
}: { 
  severity: Severity
  onClick: () => void 
}): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-3 h-3 rounded-full border-2 border-white"
      style={{ backgroundColor: SEVERITY_COLORS[severity] }}
      aria-label={`Severity: ${severity}`}
    />
  )
}

export function InspectionPage(): JSX.Element {
  const { plo_id } = useParams<{ plo_id: string }>()
  const navigate = useNavigate()
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null)
  const [saveStatus, setSaveStatus] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [photoItemId, setPhotoItemId] = useState<string | null>(null)

  const { data: plo } = usePlo(plo_id)
  const { data: items = [] } = useInspectionItems(plo_id)
  const createItem = useCreateInspectionItem()
  const updateItem = useUpdateInspectionItem()
  const uploadPhoto = useUploadItemPhoto()
  const updatePLOStatus = useUpdatePLOStatus()

  const roomItems = useMemo(() => {
    return items.reduce((acc, item) => {
      if (!acc[item.room]) acc[item.room] = []
      acc[item.room].push(item)
      return acc
    }, {} as Record<Room, InspectionItem[]>)
  }, [items])

  const roomCounts = useMemo((): RoomItemCounts => {
    return ROOMS.reduce((acc, room) => {
      const roomItemList = roomItems[room] || []
      acc[room] = {
        total: roomItemList.length,
        urgent: roomItemList.some(item => item.severity === 'Urgent'),
        hazard: roomItemList.some(item => item.is_hazard),
      }
      return acc
    }, {} as RoomItemCounts)
  }, [roomItems])

  const totalItems = useMemo(() => items.length, [items])

  const completedRooms = useMemo(() => {
    return Object.keys(plo?.rooms_completed || {}).filter(
      room => plo?.rooms_completed?.[room as Room]
    ).length
  }, [plo?.rooms_completed])

  const handleStartInspection = async () => {
    if (!plo_id || plo?.status !== 'Scheduled') return
    try {
      await updatePLOStatus.mutateAsync({ id: plo_id, status: 'In Progress' })
    } catch (error) {
      console.error('Failed to start inspection:', error)
    }
  }

  const debouncedUpdate = useCallback(
    (itemId: string, field: string, value: any) => {
      const timer = setTimeout(() => {
        updateItem.mutate({ id: itemId, [field]: value })
        setSaveStatus('✓ Saved')
        setTimeout(() => setSaveStatus(''), 2000)
      }, 500)
      return () => clearTimeout(timer)
    },
    [updateItem]
  )

  const handleAddLine = async () => {
    if (!plo_id || !currentRoom) return
    
    const currentRoomItems = roomItems[currentRoom] || []
    const maxLineOrder = Math.max(0, ...currentRoomItems.map(item => item.line_order))
    
    try {
      await createItem.mutateAsync({
        plo_id,
        room: currentRoom,
        line_order: maxLineOrder + 1,
      })
    } catch (error) {
      console.error('Failed to add line:', error)
    }
  }

  const handleMarkRoomComplete = async () => {
    if (!plo_id || !currentRoom || !plo) return
    
    const updatedRooms = {
      ...plo.rooms_completed,
      [currentRoom]: true,
    }
    
    try {
      const { error } = await supabase
        .from('plos')
        .update({ rooms_completed: updatedRooms })
        .eq('id', plo_id)
      
      if (error) throw error
      setCurrentRoom(null)
    } catch (error) {
      console.error('Failed to mark room complete:', error)
    }
  }

  const handlePhotoCapture = (itemId: string) => {
    setPhotoItemId(itemId)
    fileInputRef.current?.click()
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !photoItemId || !plo_id || !currentRoom) return

    try {
      await uploadPhoto.mutateAsync({
        itemId: photoItemId,
        ploId: plo_id,
        room: currentRoom,
        file,
      })
      setSaveStatus('✓ Photo saved')
      setTimeout(() => setSaveStatus(''), 2000)
    } catch (error) {
      console.error('Failed to upload photo:', error)
    } finally {
      setPhotoItemId(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const cycleSeverity = (item: InspectionItem) => {
    const severities: Severity[] = ['Low', 'Medium', 'Urgent']
    const currentIndex = severities.indexOf(item.severity)
    const nextSeverity = severities[(currentIndex + 1) % severities.length]
    updateItem.mutate({ id: item.id, severity: nextSeverity })
  }

  const toggleHazard = (item: InspectionItem) => {
    updateItem.mutate({ id: item.id, is_hazard: !item.is_hazard })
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

  // Screen B: Room Detail
  if (currentRoom) {
    const currentRoomItems = roomItems[currentRoom] || []
    const isRoomComplete = plo.rooms_completed?.[currentRoom] || false

    return (
      <div className="min-h-screen bg-[#F5F7FA]">
        {/* Sticky Navy Header */}
        <header className="sticky top-0 z-50 bg-[#0F172A] text-white px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-lg font-bold">LOT {plo.property?.lot_number}</span>
              <span className="ml-3 text-[#2563EB]">{plo.plo_id}</span>
            </div>
            <div className="bg-[#F59E0B] text-white text-xs px-2 py-1 rounded">
              {totalItems} items
            </div>
          </div>
        </header>

        {/* Sub-header */}
        <div className="sticky top-[60px] z-40 bg-white border-b border-[#E4E7EC] px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentRoom(null)}
                className="flex items-center gap-2 text-[#2563EB] hover:text-[#1D4ED8] text-sm font-medium"
              >
                <ChevronLeft size={16} />
                All Rooms
              </button>
              <span className="text-[#9AA5B4]">›</span>
              <span className="text-sm font-medium text-[#0F1117]">{currentRoom}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                className="flex items-center gap-2 text-[#9AA5B4] hover:text-[#4A5568] text-sm"
                onClick={() => {
                  setSaveStatus('Voice logging coming soon — Beta')
                  setTimeout(() => setSaveStatus(''), 3000)
                }}
              >
                <Mic size={16} />
                Voice
              </button>
              {saveStatus && (
                <span className="text-xs text-[#059669]">{saveStatus}</span>
              )}
            </div>
          </div>
        </div>

        {/* Room Content */}
        <div className="px-4 py-6 pb-20">
          <h2 className="text-xl font-semibold text-[#0F1117] mb-6">{currentRoom}</h2>

          <div className="space-y-4">
            {currentRoomItems.map((item, index) => (
              <div key={item.id} className="bg-white rounded-lg border border-[#E4E7EC] p-4">
                <div className="flex items-center gap-3 min-h-[44px]">
                  <span className="text-xs text-[#9AA5B4] w-6">{index + 1}</span>
                  
                  <Input
                    placeholder="Add finding..."
                    defaultValue={item.description || ''}
                    className="flex-1"
                    onBlur={(e) => debouncedUpdate(item.id, 'description', e.target.value || null)}
                  />

                  <Select
                    value={item.trade_type || ''}
                    onChange={(e) => updateItem.mutate({ 
                      id: item.id, 
                      trade_type: (e.target.value as TradeType) || null 
                    })}
                    options={TRADE_OPTIONS}
                    className="w-24 text-xs"
                  />

                  <SeverityDot
                    severity={item.severity}
                    onClick={() => cycleSeverity(item)}
                  />

                  <button
                    onClick={() => toggleHazard(item)}
                    className={`text-lg ${item.is_hazard ? 'text-[#DC2626]' : 'text-[#9AA5B4]'}`}
                  >
                    🚩
                  </button>

                  <button
                    onClick={() => handlePhotoCapture(item.id)}
                    className="p-1 text-[#4A5568] hover:text-[#0F1117]"
                  >
                    <Camera size={16} />
                  </button>
                </div>
                
                {item.photo_url && (
                  <div className="mt-3 ml-9">
                    <div className="w-16 h-16 bg-[#F5F7FA] border border-[#E4E7EC] rounded flex items-center justify-center text-xs text-[#9AA5B4]">
                      📷 Photo
                    </div>
                  </div>
                )}
              </div>
            ))}

            <button
              onClick={handleAddLine}
              className="flex items-center gap-2 w-full p-4 text-[#2563EB] hover:text-[#1D4ED8] hover:bg-[#F5F7FA] rounded-lg border border-dashed border-[#E4E7EC] transition-colors"
            >
              <Plus size={16} />
              Add line
            </button>

            <div className="pt-6">
              {!isRoomComplete && (
                <Button 
                  onClick={handleMarkRoomComplete}
                  className="w-full"
                  disabled={currentRoomItems.length === 0}
                >
                  Mark room complete ✓
                </Button>
              )}
              {isRoomComplete && (
                <div className="text-center text-sm text-[#059669] bg-[#ECFDF5] border border-[#059669] rounded-lg py-3">
                  ✓ Room marked complete
                </div>
              )}
            </div>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    )
  }

  // Screen A: Room Selection
  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      {/* Sticky Navy Header */}
      <header className="sticky top-0 z-50 bg-[#0F172A] text-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-lg font-bold">LOT {plo.property?.lot_number}</span>
            <span className="ml-3 text-[#2563EB]">{plo.plo_id}</span>
          </div>
          <div className="bg-[#F59E0B] text-white text-xs px-2 py-1 rounded">
            {totalItems} items
          </div>
        </div>
      </header>

      {/* Sub-header */}
      <div className="bg-white border-b border-[#E4E7EC] px-4 py-3">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#0F1117]">{plo.property?.homeowner_name}</p>
          <p className="text-xs text-[#9AA5B4]">
            {plo.inspection_type} • {plo.scheduled_date && new Date(plo.scheduled_date).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="px-4 py-6 pb-20">
        {/* Start Inspection Button */}
        {plo.status === 'Scheduled' && (
          <div className="mb-6">
            <Button 
              onClick={handleStartInspection}
              className="w-full"
              disabled={updatePLOStatus.isPending}
            >
              {updatePLOStatus.isPending ? 'Starting...' : 'Start Inspection'}
            </Button>
          </div>
        )}

        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[#4A5568]">{completedRooms} of {ROOMS.length} rooms visited</span>
            <span className="text-xs text-[#9AA5B4]">{Math.round((completedRooms / ROOMS.length) * 100)}%</span>
          </div>
          <div className="w-full bg-[#E4E7EC] rounded-full h-2">
            <div
              className="bg-[#2563EB] h-2 rounded-full transition-all duration-300"
              style={{ width: `${(completedRooms / ROOMS.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Room Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {ROOMS.map((room) => {
            const counts = roomCounts[room]
            const isComplete = plo.rooms_completed?.[room] || false
            
            let borderClass = 'border-[#E4E7EC]'
            let bgClass = 'bg-white'
            
            if (isComplete) {
              borderClass = 'border-[#059669]'
              bgClass = 'bg-[#ECFDF5]'
            } else if (counts.urgent || counts.hazard) {
              borderClass = 'border-[#DC2626] border-2'
            } else if (counts.total > 0) {
              borderClass = 'border-[#2563EB] border-2'
            }

            return (
              <button
                key={room}
                onClick={() => setCurrentRoom(room)}
                className={`${bgClass} ${borderClass} rounded-lg p-4 text-left hover:shadow-md transition-all relative`}
              >
                <div className="text-sm font-medium text-[#0F1117]">{room}</div>
                {counts.total > 0 && (
                  <div className="absolute -top-2 -right-2 bg-[#F59E0B] text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {counts.total}
                  </div>
                )}
                {isComplete && (
                  <div className="text-xs text-[#059669] mt-1">✓ Complete</div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Complete Inspection Bottom Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E4E7EC] p-4">
          <Button 
            onClick={() => navigate(`/inspect/${plo_id}/complete`)}
            className="w-full"
          >
            Complete Inspection
          </Button>
        </div>
      )}
    </div>
  )
}