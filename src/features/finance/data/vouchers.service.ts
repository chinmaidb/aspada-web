import pb from '$lib/pb'
import {
  Collections,
  PartiesKindOptions,
  type ProjectsResponse,
  type TypedPocketBase,
  type VoucherItemsResponse,
} from '$types/pocketbase-types'
import {
  FinanceServiceError,
  VouchersStatusOptions,
  VouchersVoucherTypeOptions,
  type FinanceOverviewStats,
  type PaginatedResult,
  type VoucherDetailBundle,
  type VoucherDraftPayload,
  type VoucherExpanded,
  type VoucherFilterState,
} from '../types/finance.types'
import { computeLineTotalMinor, computeVoucherTotalMinor } from '../utils/money'
import { classifyFinanceError } from './errors'
import { ensureVoucherFollowUpTask } from './voucher-followup.service'

const VOUCHER_EXPAND = 'party,project,createdBy,postedBy,cancelledBy'

function buildVoucherFilter(client: TypedPocketBase, filters: Partial<VoucherFilterState>): string {
  const parts: string[] = []
  const params: Record<string, unknown> = {}

  if (filters.voucherType && filters.voucherType !== 'all') {
    parts.push('voucherType = {:voucherType}')
    params.voucherType = filters.voucherType
  }

  if (filters.status && filters.status !== 'all') {
    parts.push('status = {:status}')
    params.status = filters.status
  }

  if (filters.dateFrom) {
    parts.push('voucherDate >= {:dateFrom}')
    params.dateFrom = `${filters.dateFrom} 00:00:00`
  }

  if (filters.dateTo) {
    parts.push('voucherDate <= {:dateTo}')
    params.dateTo = `${filters.dateTo} 23:59:59`
  }

  if (filters.financialYear) {
    parts.push('financialYear = {:financialYear}')
    params.financialYear = filters.financialYear
  }

  if (filters.project) {
    parts.push('project = {:project}')
    params.project = filters.project
  }

  if (filters.party) {
    parts.push('party = {:party}')
    params.party = filters.party
  }

  if (filters.paymentMode && filters.paymentMode !== 'all') {
    parts.push('paymentMode = {:paymentMode}')
    params.paymentMode = filters.paymentMode
  }

  const q = filters.search?.trim()
  if (q) {
    parts.push(
      '(voucherNo ~ {:q} || partyName ~ {:q} || narration ~ {:q} || paymentReference ~ {:q})'
    )
    params.q = q
  }

  if (parts.length === 0) return ''
  return client.filter(parts.join(' && '), params)
}

export async function listVouchers(
  filters: Partial<VoucherFilterState> = {},
  page = 1,
  perPage = 20,
  client: TypedPocketBase = pb
): Promise<PaginatedResult<VoucherExpanded>> {
  try {
    const filter = buildVoucherFilter(client, filters)
    const res = await client
      .collection(Collections.Vouchers)
      .getList<VoucherExpanded>(page, perPage, {
        filter,
        sort: filters.sort || '-voucherDate,-created',
        expand: VOUCHER_EXPAND,
      })
    return {
      items: res.items,
      page: res.page,
      perPage: res.perPage,
      totalItems: res.totalItems,
      totalPages: res.totalPages,
    }
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to load vouchers')
  }
}

export async function getVoucherById(
  id: string,
  client: TypedPocketBase = pb
): Promise<VoucherDetailBundle> {
  try {
    const [voucher, itemsRes] = await Promise.all([
      client.collection(Collections.Vouchers).getOne<VoucherExpanded>(id, {
        expand: VOUCHER_EXPAND,
      }),
      client.collection(Collections.VoucherItems).getList<VoucherItemsResponse>(1, 200, {
        filter: client.filter('voucher = {:id}', { id }),
        sort: 'sortOrder,created',
      }),
    ])
    return { voucher, items: itemsRes.items }
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to load voucher details')
  }
}

export async function getFinanceOverviewStats(
  options: { dateFrom?: string; dateTo?: string; project?: string } = {},
  client: TypedPocketBase = pb
): Promise<FinanceOverviewStats> {
  try {
    const filter = buildVoucherFilter(client, {
      dateFrom: options.dateFrom,
      dateTo: options.dateTo,
      project: options.project,
    })

    const [recentRes, summaryRes] = await Promise.all([
      client.collection(Collections.Vouchers).getList<VoucherExpanded>(1, 8, {
        filter,
        sort: '-voucherDate,-created',
        expand: VOUCHER_EXPAND,
        requestKey: null,
      }),

      client.collection(Collections.Vouchers).getList<VoucherExpanded>(1, 500, {
        filter,
        sort: '-voucherDate,-created',
        fields: 'id,voucherType,status,totalAmountMinor',
        requestKey: null,
      }),
    ])

    let totalReceiptsMinor = 0
    let totalPaymentsMinor = 0
    let receiptCount = 0
    let paymentCount = 0
    let draftCount = 0
    let postedCount = 0
    let cancelledCount = 0

    for (const v of summaryRes.items) {
      if (v.status === VouchersStatusOptions.draft) draftCount++
      else if (v.status === VouchersStatusOptions.posted) postedCount++
      else if (v.status === VouchersStatusOptions.cancelled) cancelledCount++

      if (v.voucherType === VouchersVoucherTypeOptions.receipt) {
        receiptCount++
        if (v.status === VouchersStatusOptions.posted) {
          totalReceiptsMinor += v.totalAmountMinor ?? 0
        }
      } else if (v.voucherType === VouchersVoucherTypeOptions.payment) {
        paymentCount++
        if (v.status === VouchersStatusOptions.posted) {
          totalPaymentsMinor += v.totalAmountMinor ?? 0
        }
      }
    }

    return {
      totalReceiptsMinor,
      totalPaymentsMinor,
      netCashFlowMinor: totalReceiptsMinor - totalPaymentsMinor,
      receiptCount,
      paymentCount,
      draftCount,
      postedCount,
      cancelledCount,
      recentVouchers: recentRes.items,
    }
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to load finance overview')
  }
}

async function validatePartyForDraft(
  payload: VoucherDraftPayload,
  client: TypedPocketBase
): Promise<{ partyName: string; partyPhone: string }> {
  if (!payload.party) {
    return {
      partyName: payload.partyName.trim(),
      partyPhone: (payload.partyPhone ?? '').trim(),
    }
  }

  const party = await client.collection(Collections.Parties).getOne(payload.party)
  const expectedKind =
    payload.voucherType === VouchersVoucherTypeOptions.receipt
      ? PartiesKindOptions.customer
      : PartiesKindOptions.supplier

  if (party.kind !== expectedKind) {
    throw new FinanceServiceError(
      `A ${payload.voucherType} voucher requires a ${expectedKind} party.`,
      'VALIDATION',
      { fieldErrors: { party: `Selected party must be a ${expectedKind}.` } }
    )
  }

  if (party.isActive === false) {
    throw new FinanceServiceError(
      'Inactive parties cannot be selected for new vouchers.',
      'VALIDATION',
      { fieldErrors: { party: 'Selected party is inactive.' } }
    )
  }

  return {
    partyName: party.name,
    partyPhone: party.phone ?? payload.partyPhone ?? '',
  }
}

export async function createDraftVoucher(
  payload: VoucherDraftPayload,
  client: TypedPocketBase = pb
): Promise<VoucherDetailBundle> {
  try {
    const snapshot = await validatePartyForDraft(payload, client)
    const provisionalTotal = computeVoucherTotalMinor(payload.items)

    const created = await client.collection(Collections.Vouchers).create<VoucherExpanded>({
      voucherType: payload.voucherType,
      voucherDate: payload.voucherDate,
      financialYear: payload.financialYear,
      project: payload.project || undefined,
      party: payload.party || undefined,
      partyName: snapshot.partyName,
      partyPhone: snapshot.partyPhone || undefined,
      paymentMode: payload.paymentMode,
      paymentReference: payload.paymentReference?.trim() || undefined,
      narration: payload.narration?.trim() || undefined,
      totalAmountMinor: provisionalTotal,
      currencyCode: 'INR',
      status: VouchersStatusOptions.draft,
      createdBy: client.authStore.record?.id || undefined,
    })

    const createdItems: VoucherItemsResponse[] = []
    for (let i = 0; i < payload.items.length; i++) {
      const item = payload.items[i]
      const lineTotalMinor = computeLineTotalMinor(item.quantity, item.unitPriceMinor)
      const createdItem = await client
        .collection(Collections.VoucherItems)
        .create<VoucherItemsResponse>({
          voucher: created.id,
          description: item.description.trim(),
          category: item.category,
          quantity: item.quantity,
          unit: item.unit?.trim() || undefined,
          unitPriceMinor: item.unitPriceMinor,
          lineTotalMinor,
          sortOrder: i,
        })
      createdItems.push(createdItem)
    }

    return { voucher: created, items: createdItems }
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to create draft voucher')
  }
}

export async function updateDraftVoucher(
  id: string,
  payload: VoucherDraftPayload,
  client: TypedPocketBase = pb
): Promise<VoucherDetailBundle> {
  try {
    const existing = await client.collection(Collections.Vouchers).getOne<VoucherExpanded>(id)
    if (existing.status !== VouchersStatusOptions.draft) {
      throw new FinanceServiceError(
        'Only draft vouchers can be edited. Posted and cancelled vouchers are read-only.',
        'FORBIDDEN'
      )
    }

    const snapshot = await validatePartyForDraft(payload, client)
    const provisionalTotal = computeVoucherTotalMinor(payload.items)

    const updated = await client.collection(Collections.Vouchers).update<VoucherExpanded>(id, {
      voucherDate: payload.voucherDate,
      financialYear: payload.financialYear,
      project: payload.project || '',
      party: payload.party || '',
      partyName: snapshot.partyName,
      partyPhone: snapshot.partyPhone || '',
      paymentMode: payload.paymentMode,
      paymentReference: payload.paymentReference?.trim() || '',
      narration: payload.narration?.trim() || '',
      totalAmountMinor: provisionalTotal,
    })

    const existingItemsRes = await client
      .collection(Collections.VoucherItems)
      .getList<VoucherItemsResponse>(1, 200, {
        filter: client.filter('voucher = {:id}', { id }),
      })

    const incomingIds = new Set(payload.items.map((it) => it.id).filter(Boolean) as string[])
    for (const oldItem of existingItemsRes.items) {
      if (!incomingIds.has(oldItem.id)) {
        await client.collection(Collections.VoucherItems).delete(oldItem.id)
      }
    }

    const syncedItems: VoucherItemsResponse[] = []
    for (let i = 0; i < payload.items.length; i++) {
      const item = payload.items[i]
      const lineTotalMinor = computeLineTotalMinor(item.quantity, item.unitPriceMinor)
      const body = {
        voucher: id,
        description: item.description.trim(),
        category: item.category,
        quantity: item.quantity,
        unit: item.unit?.trim() || '',
        unitPriceMinor: item.unitPriceMinor,
        lineTotalMinor,
        sortOrder: i,
      }

      if (item.id) {
        const updatedItem = await client
          .collection(Collections.VoucherItems)
          .update<VoucherItemsResponse>(item.id, body)
        syncedItems.push(updatedItem)
      } else {
        const createdItem = await client
          .collection(Collections.VoucherItems)
          .create<VoucherItemsResponse>(body)
        syncedItems.push(createdItem)
      }
    }

    return { voucher: updated, items: syncedItems }
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to update draft voucher')
  }
}

/**
 * Calls the dedicated backend posting operation.
 * Posting assigns the authoritative voucherNo, sequence, financialYear,
 * recalculates totals, and transitions Draft -> Posted atomically.
 */
export async function postVoucher(
  id: string,
  client: TypedPocketBase = pb
): Promise<VoucherExpanded> {
  try {
    const posted = await client.send<VoucherExpanded>(
      `/api/vms/vouchers/${encodeURIComponent(id)}/post`,
      {
        method: 'POST',
      }
    )
    // Idempotently ensure a follow-up task exists after successful posting
    try {
      await ensureVoucherFollowUpTask(posted, client.authStore.record?.id, client)
    } catch (followUpErr) {
      console.warn('Follow-up task creation after posting failed:', followUpErr)
    }
    return posted
  } catch (err) {
    const classified = classifyFinanceError(err, 'Failed to post voucher')
    if (classified.status === 404) {
      throw new FinanceServiceError(
        'Backend posting endpoint (/api/vms/vouchers/:id/post) is not registered on the server yet. Draft was preserved.',
        'BACKEND_ENDPOINT_MISSING',
        { status: 404 }
      )
    }
    throw classified
  }
}

/**
 * Calls the dedicated backend cancellation operation with a mandatory reason.
 */
export async function cancelVoucher(
  id: string,
  reason: string,
  client: TypedPocketBase = pb
): Promise<VoucherExpanded> {
  const trimmed = reason.trim()
  if (trimmed.length < 3) {
    throw new FinanceServiceError('Cancellation reason is required.', 'VALIDATION', {
      fieldErrors: { reason: 'Provide at least 3 characters explaining the cancellation.' },
    })
  }

  try {
    return await client.send<VoucherExpanded>(
      `/api/vms/vouchers/${encodeURIComponent(id)}/cancel`,
      {
        method: 'POST',
        body: { reason: trimmed },
      }
    )
  } catch (err) {
    const classified = classifyFinanceError(err, 'Failed to cancel voucher')
    if (classified.status === 404) {
      throw new FinanceServiceError(
        'Backend cancellation endpoint (/api/vms/vouchers/:id/cancel) is not registered on the server yet.',
        'BACKEND_ENDPOINT_MISSING',
        { status: 404 }
      )
    }
    throw classified
  }
}

export async function uploadVoucherAttachments(
  voucherId: string,
  files: File[],
  client: TypedPocketBase = pb
): Promise<VoucherExpanded> {
  if (files.length === 0) {
    return client.collection(Collections.Vouchers).getOne<VoucherExpanded>(voucherId, {
      expand: VOUCHER_EXPAND,
    })
  }

  try {
    const formData = new FormData()
    for (const file of files) {
      formData.append('attachments+', file)
    }
    return await client
      .collection(Collections.Vouchers)
      .update<VoucherExpanded>(voucherId, formData, {
        expand: VOUCHER_EXPAND,
      })
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to upload voucher attachments')
  }
}

export async function removeVoucherAttachment(
  voucherId: string,
  filename: string,
  client: TypedPocketBase = pb
): Promise<VoucherExpanded> {
  try {
    return await client
      .collection(Collections.Vouchers)
      .update<VoucherExpanded>(
        voucherId,
        { 'attachments-': [filename] },
        { expand: VOUCHER_EXPAND }
      )
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to remove voucher attachment')
  }
}

export async function listFinanceProjects(
  client: TypedPocketBase = pb
): Promise<ProjectsResponse[]> {
  try {
    const res = await client.collection(Collections.Projects).getList<ProjectsResponse>(1, 200, {
      sort: 'title',
      fields: 'id,title,slug,status,category',
    })
    return res.items
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to load projects')
  }
}

export async function openVoucherPdf(
  voucherId: string,
  options: { download?: boolean; filename?: string } = {},
  client: TypedPocketBase = pb
): Promise<void> {
  const query = options.download ? '?download=1' : ''
  const url = client.buildURL(`/api/vms/vouchers/${encodeURIComponent(voucherId)}/pdf${query}`)
  const headers: Record<string, string> = {}
  if (client.authStore.token) {
    headers.Authorization = client.authStore.token
  }

  const res = await fetch(url, { headers })
  if (!res.ok) {
    let message = 'Failed to generate voucher PDF'
    try {
      const data = (await res.json()) as { message?: string }
      if (data?.message) message = data.message
    } catch {
      // Non-JSON error
    }
    throw new FinanceServiceError(message, res.status === 403 ? 'FORBIDDEN' : 'UNKNOWN', {
      status: res.status,
    })
  }

  const blob = await res.blob()
  const objectUrl = URL.createObjectURL(blob)

  if (options.download) {
    const a = document.createElement('a')
    a.href = objectUrl
    a.download = `${options.filename || `voucher-${voucherId}`}.pdf`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000)
  } else {
    window.open(objectUrl, '_blank', 'noopener,noreferrer')
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
  }
}
