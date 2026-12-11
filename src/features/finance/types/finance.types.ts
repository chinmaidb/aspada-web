import {
  AgentsRoleOptions,
  PartiesKindOptions,
  UsersRoleOptions,
  VoucherItemsCategoryOptions,
  VouchersPaymentModeOptions,
  VouchersStatusOptions,
  VouchersVoucherTypeOptions,
  type AgentsResponse,
  type PartiesResponse,
  type ProjectsResponse,
  type UsersResponse,
  type VoucherItemsResponse,
  type VouchersResponse,
} from '$types/pocketbase-types'

export {
  AgentsRoleOptions,
  PartiesKindOptions,
  UsersRoleOptions,
  VoucherItemsCategoryOptions,
  VouchersPaymentModeOptions,
  VouchersStatusOptions,
  VouchersVoucherTypeOptions,
}

export type VoucherExpand = {
  party?: PartiesResponse
  project?: ProjectsResponse
  createdBy?: UsersResponse
  postedBy?: UsersResponse
  cancelledBy?: UsersResponse
}

export type VoucherExpanded = VouchersResponse<VoucherExpand>

export type AgentExpand = {
  staffUser?: UsersResponse
}

export type AgentExpanded = AgentsResponse<AgentExpand>

export type PartyExpand = {
  createdBy?: UsersResponse
}

export type PartyExpanded = PartiesResponse<PartyExpand>

export interface VoucherLineItemInput {
  id?: string
  description: string
  category: VoucherItemsCategoryOptions
  quantity: number
  unit: string
  unitPriceMinor: number
  sortOrder: number
}

export interface VoucherDraftPayload {
  voucherType: VouchersVoucherTypeOptions
  voucherDate: string
  financialYear: string
  project?: string
  party?: string
  partyName: string
  partyPhone?: string
  paymentMode: VouchersPaymentModeOptions
  paymentReference?: string
  narration?: string
  items: VoucherLineItemInput[]
}

export interface VoucherFilterState {
  voucherType: 'all' | VouchersVoucherTypeOptions
  status: 'all' | VouchersStatusOptions
  dateFrom: string
  dateTo: string
  financialYear: string
  project: string
  party: string
  paymentMode: 'all' | VouchersPaymentModeOptions
  search: string
  sort: string
}

export interface PartyFilterState {
  tab: 'all' | 'customer' | 'supplier' | 'inactive'
  search: string
  sort: string
}

export interface PartyPayload {
  kind: PartiesKindOptions
  name: string
  contactPerson?: string
  phone?: string
  email?: string
  gstin?: string
  pan?: string
  addressLine1?: string
  addressLine2?: string
  city?: string
  state?: string
  pincode?: string
  country?: string
  notes?: string
  isActive: boolean
}

export interface AgentFilterState {
  role: 'all' | AgentsRoleOptions
  status: 'all' | 'active' | 'inactive'
  search: string
}

export interface AgentPayload {
  staffUser: string
  displayName: string
  contactPhone: string
  role: AgentsRoleOptions
  isActive: boolean
}

export interface UserDirectoryItem {
  id: string
  name: string
  email: string
  role?: UsersRoleOptions
  verified?: boolean
  linkedAgentId?: string
  linkedAgentName?: string
}

export interface FinanceOverviewStats {
  totalReceiptsMinor: number
  totalPaymentsMinor: number
  netCashFlowMinor: number
  receiptCount: number
  paymentCount: number
  draftCount: number
  postedCount: number
  cancelledCount: number
  recentVouchers: VoucherExpanded[]
}

export type FinanceErrorCode =
  | 'VALIDATION'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'DUPLICATE'
  | 'BACKEND_ENDPOINT_MISSING'
  | 'CONFLICT'
  | 'UNKNOWN'

export class FinanceServiceError extends Error {
  code: FinanceErrorCode
  status?: number
  fieldErrors?: Record<string, string>

  constructor(
    message: string,
    code: FinanceErrorCode = 'UNKNOWN',
    options?: { status?: number; fieldErrors?: Record<string, string> }
  ) {
    super(message)
    this.name = 'FinanceServiceError'
    this.code = code
    this.status = options?.status
    this.fieldErrors = options?.fieldErrors
  }
}

export interface PaginatedResult<T> {
  items: T[]
  page: number
  perPage: number
  totalItems: number
  totalPages: number
}

export type VoucherDetailBundle = {
  voucher: VoucherExpanded
  items: VoucherItemsResponse[]
}
