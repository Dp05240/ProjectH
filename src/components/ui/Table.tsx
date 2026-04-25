import type { JSX, ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Spinner } from './Spinner'

export interface TableColumn<T> {
  header: string
  accessor: keyof T | string
  cell?: (row: T) => ReactNode
  className?: string
}

export interface TableProps<T> {
  columns: TableColumn<T>[]
  data: T[]
  loading?: boolean
  emptyState?: ReactNode
  rowKey?: (row: T, index: number) => string
  onRowClick?: (row: T) => void
}

export function Table<T extends object>({
  columns,
  data,
  loading = false,
  emptyState,
  rowKey,
  onRowClick,
}: TableProps<T>): JSX.Element {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-[#4A5568]">
        <Spinner />
      </div>
    )
  }

  if (data.length === 0 && emptyState) {
    return <>{emptyState}</>
  }

  return (
    <div className="overflow-x-auto bg-white border border-[#E4E7EC] rounded-xl">
      <table className="w-full">
        <thead>
          <tr className="bg-[#F5F7FA] border-b border-[#E4E7EC]">
            {columns.map((col) => (
              <th
                key={String(col.accessor)}
                className={`text-xs font-medium text-[#4A5568] uppercase tracking-wide text-left px-4 py-3 ${col.className ?? ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => {
            const key = rowKey ? rowKey(row, idx) : String(idx)
            const clickable = Boolean(onRowClick)
            const rawStagger = (row as Record<string, unknown>).staggerIndex
            const staggerIndex = typeof rawStagger === 'number' ? rawStagger : 0
            const delay = Math.min(staggerIndex * 0.04, 0.24)
            return (
              <motion.tr
                key={key}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`border-b border-[#E4E7EC] last:border-b-0 ${clickable ? 'cursor-pointer hover:bg-[#F5F7FA]' : 'hover:bg-[#F5F7FA]'}`}
                style={{ minHeight: 48 }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15, delay, ease: 'easeOut' }}
              >
                {columns.map((col) => {
                  const value = col.cell
                    ? col.cell(row)
                    : ((row as Record<string, unknown>)[String(col.accessor)] as ReactNode) ?? '—'
                  return (
                    <td
                      key={String(col.accessor)}
                      className={`px-4 py-3 text-sm text-[#0F1117] ${col.className ?? ''}`}
                    >
                      {value}
                    </td>
                  )
                })}
              </motion.tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
