/**
 * Returns the Indian Financial Year label (April 1 – March 31), e.g. "2026-27".
 */
export function getFinancialYearForDate(dateInput?: string | Date | null): string {
  const date = dateInput ? new Date(dateInput) : new Date()
  if (Number.isNaN(date.getTime())) {
    return getFinancialYearForDate(new Date())
  }
  const year = date.getFullYear()
  const month = date.getMonth() // 0-indexed: Jan=0, Apr=3
  const startYear = month >= 3 ? year : year - 1
  const endYearShort = String((startYear + 1) % 100).padStart(2, '0')
  return `${startYear}-${endYearShort}`
}

export function getFinancialYearOptions(pastYears = 3, futureYears = 1): string[] {
  const now = new Date()
  const currentStart = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1
  const list: string[] = []
  for (let y = currentStart + futureYears; y >= currentStart - pastYears; y--) {
    list.push(`${y}-${String((y + 1) % 100).padStart(2, '0')}`)
  }
  return list
}

export function toDateInputValue(iso?: string | null): string {
  if (!iso) {
    const now = new Date()
    const y = now.getFullYear()
    const m = String(now.getMonth() + 1).padStart(2, '0')
    const d = String(now.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString().slice(0, 10)
}

export function formatFinanceDate(iso?: string | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d)
}

export function formatFinanceDateTime(iso?: string | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}
