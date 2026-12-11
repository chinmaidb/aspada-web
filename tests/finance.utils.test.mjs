import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { getFinancialYearForDate } from '../src/features/finance/utils/financial-year.ts'
import {
  computeLineTotalMinor,
  computeVoucherTotalMinor,
  formatINR,
  paiseToRupeesInput,
  rupeesToPaise,
} from '../src/features/finance/utils/money.ts'

describe('money utilities', () => {
  it('formats INR minor units using Indian numbering', () => {
    assert.equal(formatINR(12500000), '₹1,25,000.00')
    assert.equal(formatINR(0), '₹0.00')
    assert.equal(formatINR(-5025), '-₹50.25')
    assert.equal(formatINR(10000, { showSign: true, type: 'receipt' }), '+₹100.00')
    assert.equal(formatINR(10000, { showSign: true, type: 'payment' }), '-₹100.00')
  })

  it('converts rupees to integer paise without floating-point drift', () => {
    assert.equal(rupeesToPaise('19.99'), 1999)
    assert.equal(rupeesToPaise('1,25,000.50'), 12500050)
    assert.equal(rupeesToPaise('₹500'), 50000)
    assert.equal(rupeesToPaise('0.01'), 1)
    assert.equal(paiseToRupeesInput(1999), '19.99')
  })

  it('computes provisional line and voucher totals in minor units', () => {
    assert.equal(computeLineTotalMinor(3, 1999), 5997)
    assert.equal(
      computeVoucherTotalMinor([
        { quantity: 2, unitPriceMinor: 50000 },
        { quantity: 1, unitPriceMinor: 25050 },
      ]),
      125050
    )
  })
})

describe('financial-year utilities', () => {
  it('computes Indian Financial Year (Apr 1 - Mar 31)', () => {
    assert.equal(getFinancialYearForDate('2026-04-01'), '2026-27')
    assert.equal(getFinancialYearForDate('2027-03-31'), '2026-27')
    assert.equal(getFinancialYearForDate('2026-01-15'), '2025-26')
    assert.equal(getFinancialYearForDate('2026-12-11'), '2026-27')
  })
})
