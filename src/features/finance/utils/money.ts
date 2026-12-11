const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const INR_COMPACT_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 2,
})

/**
 * Formats integer minor units (INR paise) into an Indian Rupee string.
 * Never performs floating-point accumulation for authoritative totals.
 */
export function formatINR(
  minorUnits: number | null | undefined,
  options?: { showSign?: boolean; compact?: boolean; type?: 'receipt' | 'payment' }
): string {
  const safeMinor = Number.isFinite(minorUnits) ? Math.round(Number(minorUnits)) : 0
  const rupees = safeMinor / 100
  const absRupees = Math.abs(rupees)
  const formatted = options?.compact
    ? INR_COMPACT_FORMATTER.format(absRupees)
    : INR_FORMATTER.format(absRupees)

  if (safeMinor < 0) {
    return `-${formatted}`
  }

  if (options?.showSign && safeMinor > 0) {
    if (options.type === 'payment') return `-${formatted}`
    return `+${formatted}`
  }

  return formatted
}

/**
 * Converts a user-entered rupee amount (string or number) into integer paise
 * without binary floating-point drift (e.g. "19.99" -> 1999).
 */
export function rupeesToPaise(input: string | number): number {
  const raw = typeof input === 'number' ? input.toString() : input.trim()
  if (!raw) return 0

  const cleaned = raw.replace(/[₹,\s]/g, '')
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) {
    return NaN
  }

  const negative = cleaned.startsWith('-')
  const unsigned = negative ? cleaned.slice(1) : cleaned
  const [wholePart = '0', fracPart = ''] = unsigned.split('.')

  const whole = Number.parseInt(wholePart, 10)
  const paddedFrac = (fracPart + '00').slice(0, 2)
  const frac = Number.parseInt(paddedFrac, 10)

  const total = whole * 100 + frac
  return negative ? -total : total
}

export function paiseToRupeesInput(minorUnits: number | null | undefined): string {
  const safeMinor = Number.isFinite(minorUnits) ? Math.round(Number(minorUnits)) : 0
  return (safeMinor / 100).toFixed(2)
}

/**
 * Computes a provisional line total in integer minor units (paise).
 * Authoritative totals are always recalculated on the backend.
 */
export function computeLineTotalMinor(quantity: number, unitPriceMinor: number): number {
  if (!Number.isFinite(quantity) || !Number.isFinite(unitPriceMinor)) return 0
  if (quantity <= 0 || unitPriceMinor < 0) return 0
  return Math.round(quantity * Math.round(unitPriceMinor))
}

export function computeVoucherTotalMinor(
  items: Array<{ quantity: number; unitPriceMinor: number }>
): number {
  return items.reduce(
    (sum, item) => sum + computeLineTotalMinor(item.quantity, item.unitPriceMinor),
    0
  )
}
