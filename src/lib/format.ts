import { format, parseISO, startOfMonth, endOfMonth, isToday, isTomorrow } from 'date-fns'

// Timezone-safe date parser — always parse as local date
export const parseLocalDate = (dateStr: string): Date => {
  // date-only strings (YYYY-MM-DD) must not be parsed as UTC
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split('-').map(Number)
    return new Date(y, m - 1, d)
  }
  return parseISO(dateStr)
}

export const formatDate = (dateStr: string | null): string => {
  if (!dateStr) return '—'
  return format(parseLocalDate(dateStr), 'MMM d, yyyy')
}

export const formatDateTime = (dateStr: string | null, timeStr?: string | null): string => {
  if (!dateStr) return '—'
  const d = parseLocalDate(dateStr)
  const datePart = format(d, 'EEE, MMM d')
  if (!timeStr) return datePart
  const [h, m] = timeStr.split(':').map(Number)
  const t = new Date(d)
  t.setHours(h, m)
  return `${datePart} at ${format(t, 'h:mm a')}`
}

export const formatTime = (timeStr: string | null): string => {
  if (!timeStr) return '—'
  const [h, m] = timeStr.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m)
  return format(d, 'h:mm a')
}

export const getMonthRange = (): { start: string; end: string } => ({
  start: startOfMonth(new Date()).toISOString(),
  end: endOfMonth(new Date()).toISOString(),
})

export const isDateToday = (dateStr: string): boolean => {
  return isToday(parseLocalDate(dateStr))
}

export const isDateTomorrow = (dateStr: string): boolean => {
  return isTomorrow(parseLocalDate(dateStr))
}

export const getGreeting = (): string => {
  const h = new Date().getHours()
  if (h >= 5 && h < 12) return 'Good morning'
  if (h >= 12 && h < 17) return 'Good afternoon'
  return 'Good evening'
}
