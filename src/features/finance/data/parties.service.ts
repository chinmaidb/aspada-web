import pb from '$lib/pb'
import {
  Collections,
  PartiesKindOptions,
  type PartiesResponse,
  type TypedPocketBase,
} from '$types/pocketbase-types'
import {
  VouchersVoucherTypeOptions,
  type PaginatedResult,
  type PartyExpanded,
  type PartyFilterState,
  type PartyPayload,
  type VoucherExpanded,
} from '../types/finance.types'
import { classifyFinanceError } from './errors'

function buildPartyFilter(client: TypedPocketBase, filters: Partial<PartyFilterState>): string {
  const parts: string[] = []
  const params: Record<string, unknown> = {}

  if (filters.tab === 'customer') {
    parts.push('kind = {:kind}')
    params.kind = PartiesKindOptions.customer
  } else if (filters.tab === 'supplier') {
    parts.push('kind = {:kind}')
    params.kind = PartiesKindOptions.supplier
  } else if (filters.tab === 'inactive') {
    parts.push('isActive = false')
  }

  const q = filters.search?.trim()
  if (q) {
    parts.push(
      '(name ~ {:q} || contactPerson ~ {:q} || phone ~ {:q} || email ~ {:q} || gstin ~ {:q} || city ~ {:q})'
    )
    params.q = q
  }

  if (parts.length === 0) return ''
  return client.filter(parts.join(' && '), params)
}

export async function listParties(
  filters: Partial<PartyFilterState> = {},
  page = 1,
  perPage = 25,
  client: TypedPocketBase = pb
): Promise<PaginatedResult<PartiesResponse>> {
  try {
    const filter = buildPartyFilter(client, filters)
    const res = await client
      .collection(Collections.Parties)
      .getList<PartiesResponse>(page, perPage, {
        filter,
        sort: filters.sort || 'name',
      })
    return {
      items: res.items,
      page: res.page,
      perPage: res.perPage,
      totalItems: res.totalItems,
      totalPages: res.totalPages,
    }
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to load parties')
  }
}

export async function listPartiesByKind(
  kind: PartiesKindOptions,
  includeInactive = false,
  client: TypedPocketBase = pb
): Promise<PartiesResponse[]> {
  try {
    const filter = includeInactive
      ? client.filter('kind = {:kind}', { kind })
      : client.filter('kind = {:kind} && isActive = true', { kind })

    const res = await client.collection(Collections.Parties).getList<PartiesResponse>(1, 300, {
      filter,
      sort: 'name',
    })
    return res.items
  } catch (err) {
    throw classifyFinanceError(err, `Failed to load ${kind}s`)
  }
}

export async function getPartyById(
  id: string,
  client: TypedPocketBase = pb
): Promise<PartyExpanded> {
  try {
    return await client.collection(Collections.Parties).getOne<PartyExpanded>(id, {
      expand: 'createdBy',
    })
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to load party details')
  }
}

export async function getPartyVoucherHistory(
  partyId: string,
  client: TypedPocketBase = pb
): Promise<{ receipts: VoucherExpanded[]; payments: VoucherExpanded[] }> {
  try {
    const res = await client.collection(Collections.Vouchers).getList<VoucherExpanded>(1, 200, {
      filter: client.filter('party = {:partyId}', { partyId }),
      sort: '-voucherDate,-created',
      expand: 'project,createdBy',
    })

    return {
      receipts: res.items.filter((v) => v.voucherType === VouchersVoucherTypeOptions.receipt),
      payments: res.items.filter((v) => v.voucherType === VouchersVoucherTypeOptions.payment),
    }
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to load party voucher history')
  }
}

export async function createParty(
  payload: PartyPayload,
  client: TypedPocketBase = pb
): Promise<PartiesResponse> {
  try {
    return await client.collection(Collections.Parties).create<PartiesResponse>({
      ...payload,
      gstin: payload.gstin?.trim().toUpperCase() || undefined,
      pan: payload.pan?.trim().toUpperCase() || undefined,
      createdBy: client.authStore.record?.id || undefined,
    })
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to create party')
  }
}

export async function updateParty(
  id: string,
  payload: PartyPayload,
  client: TypedPocketBase = pb
): Promise<PartiesResponse> {
  try {
    return await client.collection(Collections.Parties).update<PartiesResponse>(id, {
      ...payload,
      gstin: payload.gstin?.trim().toUpperCase() || '',
      pan: payload.pan?.trim().toUpperCase() || '',
    })
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to update party')
  }
}

export async function togglePartyActive(
  id: string,
  isActive: boolean,
  client: TypedPocketBase = pb
): Promise<PartiesResponse> {
  try {
    return await client.collection(Collections.Parties).update<PartiesResponse>(id, { isActive })
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to update party status')
  }
}
