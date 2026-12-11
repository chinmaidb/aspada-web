import { z } from 'zod'
import {
  AgentsRoleOptions,
  PartiesKindOptions,
  VoucherItemsCategoryOptions,
  VouchersPaymentModeOptions,
  VouchersVoucherTypeOptions,
} from '../types/finance.types'
import { PAYMENT_CATEGORIES, RECEIPT_CATEGORIES } from '../utils/voucher-constants'

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
const PHONE_REGEX = /^[+\d][\d\s-]{6,18}$/

export const partySchema = z.object({
  kind: z.enum([PartiesKindOptions.customer, PartiesKindOptions.supplier]),
  name: z.string().trim().min(2, 'Party name must be at least 2 characters').max(160),
  contactPerson: z.string().trim().max(120).optional().or(z.literal('')),
  phone: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || PHONE_REGEX.test(val), 'Enter a valid phone number'),
  email: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine(
      (val) => !val || z.string().email().safeParse(val).success,
      'Enter a valid email address'
    ),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .optional()
    .or(z.literal(''))
    .refine(
      (val) => !val || GSTIN_REGEX.test(val),
      'GSTIN must be 15 valid alphanumeric characters'
    ),
  pan: z
    .string()
    .trim()
    .toUpperCase()
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || PAN_REGEX.test(val), 'PAN must match format e.g. ABCDE1234F'),
  addressLine1: z.string().trim().max(200).optional().or(z.literal('')),
  addressLine2: z.string().trim().max(200).optional().or(z.literal('')),
  city: z.string().trim().max(100).optional().or(z.literal('')),
  state: z.string().trim().max(100).optional().or(z.literal('')),
  pincode: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || /^\d{6}$/.test(val), 'Pincode must be 6 digits'),
  country: z.string().trim().max(100).optional().or(z.literal('')),
  notes: z.string().trim().max(1000).optional().or(z.literal('')),
  isActive: z.boolean(),
})

export const voucherLineItemSchema = z.object({
  id: z.string().optional(),
  description: z.string().trim().min(1, 'Line description is required').max(300),
  category: z.nativeEnum(VoucherItemsCategoryOptions),
  quantity: z.number().finite().gt(0, 'Quantity must be greater than 0'),
  unit: z.string().trim().max(40).optional().or(z.literal('')),
  unitPriceMinor: z
    .number()
    .int('Unit price must be an integer')
    .min(0, 'Unit price cannot be negative'),
  sortOrder: z.number().int().min(0),
})

const receiptCategorySet = new Set(RECEIPT_CATEGORIES.map((c) => c.value))
const paymentCategorySet = new Set(PAYMENT_CATEGORIES.map((c) => c.value))

export const voucherFormSchema = z
  .object({
    voucherType: z.enum([VouchersVoucherTypeOptions.receipt, VouchersVoucherTypeOptions.payment]),
    voucherDate: z.string().trim().min(1, 'Voucher date is required'),
    financialYear: z.string().trim().min(4, 'Financial year is required'),
    project: z.string().trim().optional().or(z.literal('')),
    party: z.string().trim().optional().or(z.literal('')),
    partyName: z.string().trim().min(1, 'Party name (or ad-hoc party name) is required').max(160),
    partyPhone: z.string().trim().max(30).optional().or(z.literal('')),
    paymentMode: z.nativeEnum(VouchersPaymentModeOptions),
    paymentReference: z.string().trim().max(120).optional().or(z.literal('')),
    narration: z.string().trim().max(1000).optional().or(z.literal('')),
    items: z.array(voucherLineItemSchema).min(1, 'At least one line item is required'),
  })
  .superRefine((data, ctx) => {
    const allowed =
      data.voucherType === VouchersVoucherTypeOptions.receipt
        ? receiptCategorySet
        : paymentCategorySet

    data.items.forEach((item, idx) => {
      if (!allowed.has(item.category)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Category "${item.category}" is not valid for a ${data.voucherType} voucher`,
          path: ['items', idx, 'category'],
        })
      }
      if (item.unitPriceMinor <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Unit price must be greater than ₹0.00',
          path: ['items', idx, 'unitPriceMinor'],
        })
      }
    })
  })

export const cancelVoucherSchema = z.object({
  reason: z.string().trim().min(3, 'Cancellation reason must be at least 3 characters').max(500),
})

export const agentSchema = z.object({
  staffUser: z.string().trim().min(1, 'An existing authentication user must be selected'),
  displayName: z.string().trim().min(2, 'Display name must be at least 2 characters').max(120),
  contactPhone: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || PHONE_REGEX.test(val), 'Enter a valid phone number'),
  role: z.enum([AgentsRoleOptions.Admin, AgentsRoleOptions.Agent, AgentsRoleOptions.Manager]),
  isActive: z.boolean(),
})

export function mapZodIssuesToFieldErrors(issues: z.ZodIssue[]): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const issue of issues) {
    const key = issue.path.join('.') || 'form'
    if (!errors[key]) {
      errors[key] = issue.message
    }
  }
  return errors
}
