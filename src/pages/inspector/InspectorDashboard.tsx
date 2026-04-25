import { useMemo } from 'react'
import type { JSX } from 'react'
import { Link } from 'react-router-dom'
import { format, isSameDay, isToday, addDays } from 'date-fns'
import { QrCode } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatusBadge } from '../../components/shared/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { useInspectorSchedule } from '../../hooks/useInspectorSchedule'
import type { PLO, Property } from '../../lib/types'

interface InspectorPLO extends PLO {
  property: Property
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return 'Good morning'
  if (hour >= 12 && hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function JobCard({ plo, large = false }: { plo: InspectorPLO; large?: boolean }): JSX.Element {
  const cardClass = large
    ? 'p-6 space-y-4'
    : 'p-4 space-y-3'

  const lotClass = large
    ? 'text-2xl font-bold text-[#0F1117]'
    : 'text-xl font-bold text-[#0F1117]'

  const timeClass = large
    ? 'text-xl text-[#0F1117]'
    : 'text-lg text-[#0F1117]'

  return (
    <Card className={cardClass}>
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-3">
            <span className={lotClass}>LOT {plo.property.lot_number}</span>
            <span className="text-xs font-medium px-2 py-0.5 bg-[#EFF6FF] text-[#2563EB] rounded-full border border-[#BFDBFE]">
              {plo.inspection_type}
            </span>
          </div>
          <div>
            <p className="text-sm font-medium text-[#0F1117]">{plo.property.homeowner_name}</p>
            <p className="text-xs text-[#9AA5B4]">{plo.property.address}</p>
          </div>
          <div className="flex items-center justify-between">
            <span className={timeClass}>
              {plo.scheduled_time ? format(new Date(`2000-01-01T${plo.scheduled_time}`), 'h:mm a') : 'TBD'}
            </span>
            <StatusBadge status={plo.status} />
          </div>
        </div>
      </div>
      {large && (
        <Link to={`/inspect/${plo.id}`}>
          <Button className="w-full">Open Inspection</Button>
        </Link>
      )}
    </Card>
  )
}

export function InspectorDashboard(): JSX.Element {
  const { profile } = useAuth()
  const { data: schedule = [], isLoading } = useInspectorSchedule(profile?.rowId)

  const { todayJobs, upcomingJobs } = useMemo(() => {
    const today = new Date()
    const next7Days = Array.from({ length: 7 }, (_, i) => addDays(today, i + 1))

    const todayJobs = schedule.filter((plo) => {
      if (!plo.scheduled_date) return false
      return isToday(new Date(plo.scheduled_date))
    })

    const upcomingByDate = next7Days.reduce((acc, date) => {
      const jobsForDate = schedule.filter((plo) => {
        if (!plo.scheduled_date) return false
        return isSameDay(new Date(plo.scheduled_date), date)
      })
      if (jobsForDate.length > 0) {
        acc.push({ date, jobs: jobsForDate })
      }
      return acc
    }, [] as Array<{ date: Date; jobs: InspectorPLO[] }>)

    return { todayJobs, upcomingJobs: upcomingByDate }
  }, [schedule])

  const firstName = profile?.full_name.split(' ')[0] || 'Inspector'

  if (isLoading) {
    return (
      <div className="w-full py-16 text-center">
        <div className="text-sm text-[#4A5568]">Loading schedule...</div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-[#0F1117]">
          {getGreeting()}, {firstName}
        </h1>
        <Link to="/scan">
          <Button variant="secondary" className="flex items-center gap-2">
            <QrCode size={16} />
            QR Scan
          </Button>
        </Link>
      </div>

      <div className="space-y-8">
        {/* Today's Inspections */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#0F1117]">Today's Inspections</h2>
            <p className="text-sm text-[#9AA5B4]">
              {format(new Date(), 'EEEE, MMMM d')}
            </p>
          </div>
          
          {todayJobs.length === 0 ? (
            <EmptyState
              icon={QrCode}
              title="No inspections scheduled for today"
              description="Check upcoming inspections below or scan a QR code to start."
            />
          ) : (
            <div className="space-y-4">
              {todayJobs.map((plo) => (
                <JobCard key={plo.id} plo={plo} large />
              ))}
            </div>
          )}
        </section>

        {/* Upcoming */}
        {upcomingJobs.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold text-[#0F1117] mb-4">Upcoming</h2>
            <div className="space-y-6">
              {upcomingJobs.map(({ date, jobs }) => (
                <div key={date.toISOString()}>
                  <h3 className="text-sm font-medium text-[#4A5568] mb-3">
                    {format(date, 'EEEE, MMMM d')}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {jobs.map((plo) => (
                      <JobCard key={plo.id} plo={plo} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}