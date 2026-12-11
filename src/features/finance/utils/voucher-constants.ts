import {
  AgentsRoleOptions,
  PartiesKindOptions,
  VoucherItemsCategoryOptions,
  VouchersPaymentModeOptions,
  VouchersStatusOptions,
  VouchersVoucherTypeOptions,
} from '../types/finance.types'

export const VOUCHER_STATUS_META: Record<
  VouchersStatusOptions,
  { label: string; icon: string; badgeClass: string; barClass: string }
> = {
  [VouchersStatusOptions.draft]: {
    label: 'Draft',
    icon: 'i-lucide-file-pen-line',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    barClass: 'bg-amber-500',
  },
  [VouchersStatusOptions.posted]: {
    label: 'Posted',
    icon: 'i-lucide-check-circle-2',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    barClass: 'bg-emerald-600',
  },
  [VouchersStatusOptions.cancelled]: {
    label: 'Cancelled',
    icon: 'i-lucide-ban',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    barClass: 'bg-rose-500',
  },
}

export const VOUCHER_TYPE_META: Record<
  VouchersVoucherTypeOptions,
  { label: string; partyLabel: string; icon: string; badgeClass: string }
> = {
  [VouchersVoucherTypeOptions.receipt]: {
    label: 'Receipt',
    partyLabel: 'Customer',
    icon: 'i-lucide-arrow-down-left',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  [VouchersVoucherTypeOptions.payment]: {
    label: 'Payment',
    partyLabel: 'Supplier',
    icon: 'i-lucide-arrow-up-right',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
}

export const PAYMENT_MODE_META: Record<
  VouchersPaymentModeOptions,
  { label: string; icon: string }
> = {
  [VouchersPaymentModeOptions.cash]: { label: 'Cash', icon: 'i-lucide-banknote' },
  [VouchersPaymentModeOptions.upi]: { label: 'UPI', icon: 'i-lucide-smartphone' },
  [VouchersPaymentModeOptions.bank_transfer]: {
    label: 'Bank Transfer (NEFT/RTGS/IMPS)',
    icon: 'i-lucide-landmark',
  },
  [VouchersPaymentModeOptions.cheque]: { label: 'Cheque', icon: 'i-lucide-file-spreadsheet' },
  [VouchersPaymentModeOptions.card]: { label: 'Card', icon: 'i-lucide-credit-card' },
  [VouchersPaymentModeOptions.other]: { label: 'Other', icon: 'i-lucide-wallet' },
}

export const RECEIPT_CATEGORIES: Array<{ value: VoucherItemsCategoryOptions; label: string }> = [
  { value: VoucherItemsCategoryOptions.customer_payment, label: 'Customer Payment' },
  { value: VoucherItemsCategoryOptions.customer_advance, label: 'Customer Advance' },
  { value: VoucherItemsCategoryOptions.project_milestone, label: 'Project Milestone' },
  { value: VoucherItemsCategoryOptions.refund_received, label: 'Refund Received' },
  { value: VoucherItemsCategoryOptions.other_income, label: 'Other Income' },
]

export const PAYMENT_CATEGORIES: Array<{ value: VoucherItemsCategoryOptions; label: string }> = [
  { value: VoucherItemsCategoryOptions.material_purchase, label: 'Material Purchase' },
  { value: VoucherItemsCategoryOptions.labour, label: 'Labour' },
  { value: VoucherItemsCategoryOptions.contractor, label: 'Contractor' },
  { value: VoucherItemsCategoryOptions.transportation, label: 'Transportation' },
  { value: VoucherItemsCategoryOptions.equipment, label: 'Equipment' },
  { value: VoucherItemsCategoryOptions.utilities, label: 'Utilities' },
  { value: VoucherItemsCategoryOptions.office_expense, label: 'Office Expense' },
  { value: VoucherItemsCategoryOptions.travel, label: 'Travel' },
  { value: VoucherItemsCategoryOptions.maintenance, label: 'Maintenance' },
  { value: VoucherItemsCategoryOptions.other_expense, label: 'Other Expense' },
]

export function getCategoriesForVoucherType(
  voucherType: VouchersVoucherTypeOptions
): Array<{ value: VoucherItemsCategoryOptions; label: string }> {
  return voucherType === VouchersVoucherTypeOptions.receipt
    ? RECEIPT_CATEGORIES
    : PAYMENT_CATEGORIES
}

export function getCategoryLabel(category: VoucherItemsCategoryOptions | string): string {
  const found = [...RECEIPT_CATEGORIES, ...PAYMENT_CATEGORIES].find((c) => c.value === category)
  return found?.label ?? category.replace(/_/g, ' ')
}

export const PARTY_KIND_META: Record<
  PartiesKindOptions,
  { label: string; icon: string; badgeClass: string }
> = {
  [PartiesKindOptions.customer]: {
    label: 'Customer',
    icon: 'i-lucide-user-check',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  [PartiesKindOptions.supplier]: {
    label: 'Supplier',
    icon: 'i-lucide-truck',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
}

export const AGENT_ROLE_META: Record<
  AgentsRoleOptions,
  { label: string; description: string; badgeClass: string }
> = {
  [AgentsRoleOptions.Admin]: {
    label: 'Admin',
    description: 'Full operational oversight across finance and field workflows.',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
  },
  [AgentsRoleOptions.Manager]: {
    label: 'Manager',
    description: 'Supervises operational teams and approves workflow activity.',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  [AgentsRoleOptions.Agent]: {
    label: 'Agent',
    description: 'Handles day-to-day customer/supplier operational tasks.',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-200',
  },
}
