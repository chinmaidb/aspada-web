<script lang="ts">
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import type { PartiesResponse, ProjectsResponse } from '$types/pocketbase-types'
  import { listParties } from '../data/parties.service'
  import {
    cancelVoucher,
    listFinanceProjects,
    listVouchers,
    postVoucher,
  } from '../data/vouchers.service'
  import {
    VouchersPaymentModeOptions,
    VouchersStatusOptions,
    VouchersVoucherTypeOptions,
    type VoucherExpanded,
    type VoucherFilterState,
  } from '../types/finance.types'
  import { getFinancialYearOptions } from '../utils/financial-year'
  import { PAYMENT_MODE_META } from '../utils/voucher-constants'
  import ConfirmActionDialog from './ConfirmActionDialog.svelte'
  import DateRangeFilter from './DateRangeFilter.svelte'
  import EmptyState from './EmptyState.svelte'
  import LoadingSkeleton from './LoadingSkeleton.svelte'
  import VoucherListTable from './VoucherListTable.svelte'

  interface Props {
    fixedType?: VouchersVoucherTypeOptions
  }

  let { fixedType }: Props = $props()

  let loading = $state(true)
  let error = $state('')
  let vouchers = $state<VoucherExpanded[]>([])
  let page = $state(1)
  let totalPages = $state(1)
  let totalItems = $state(0)
  const perPage = 20

  let projects = $state<ProjectsResponse[]>([])
  let parties = $state<PartiesResponse[]>([])
  const fyOptions = getFinancialYearOptions()

  let filters = $state<VoucherFilterState>({
    voucherType: 'all',
    status: 'all',
    dateFrom: '',
    dateTo: '',
    financialYear: '',
    project: '',
    party: '',
    paymentMode: 'all',
    search: '',
    sort: '-voucherDate,-created',
  })

  $effect(() => {
    if (fixedType) {
      filters.voucherType = fixedType
    }
  })

  let postTarget = $state<VoucherExpanded | null>(null)
  let cancelTarget = $state<VoucherExpanded | null>(null)
  let actionBusy = $state(false)
  let actionError = $state('')

  let searchTimer: ReturnType<typeof setTimeout> | null = null

  async function fetchVouchers(targetPage = 1) {
    loading = true
    error = ''
    try {
      const effectiveFilters: VoucherFilterState = {
        ...filters,
        voucherType: fixedType ?? filters.voucherType,
      }
      const res = await listVouchers(effectiveFilters, targetPage, perPage)
      vouchers = res.items
      page = res.page
      totalPages = res.totalPages
      totalItems = res.totalItems
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to load vouchers'
    } finally {
      loading = false
    }
  }

  function handleSearchInput() {
    if (searchTimer) clearTimeout(searchTimer)
    searchTimer = setTimeout(() => fetchVouchers(1), 250)
  }

  async function confirmPost() {
    if (!postTarget) return
    actionBusy = true
    actionError = ''
    try {
      await postVoucher(postTarget.id)
      toast.success('Voucher posted successfully')
      postTarget = null
      await fetchVouchers(page)
    } catch (err) {
      actionError = err instanceof Error ? err.message : 'Failed to post voucher'
    } finally {
      actionBusy = false
    }
  }

  async function confirmCancel(reason: string) {
    if (!cancelTarget) return
    actionBusy = true
    actionError = ''
    try {
      await cancelVoucher(cancelTarget.id, reason)
      toast.success('Voucher cancelled')
      cancelTarget = null
      await fetchVouchers(page)
    } catch (err) {
      actionError = err instanceof Error ? err.message : 'Failed to cancel voucher'
    } finally {
      actionBusy = false
    }
  }

  onMount(async () => {
    const [, projRes, partyRes] = await Promise.allSettled([
      fetchVouchers(1),
      listFinanceProjects(),
      listParties({}, 1, 200),
    ])
    if (projRes.status === 'fulfilled') projects = projRes.value
    if (partyRes.status === 'fulfilled') parties = partyRes.value.items
  })
</script>

<div class="space-y-5">
  <!-- Top Bar -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <p class="text-sm text-aspada-steel">
      Showing <span class="font-bold text-aspada-navy">{totalItems}</span>
      {fixedType === 'receipt' ? 'receipt' : fixedType === 'payment' ? 'payment' : ''} voucher(s)
    </p>
    <div class="flex flex-wrap items-center gap-2">
      {#if !fixedType || fixedType === VouchersVoucherTypeOptions.receipt}
        <a
          href="/admin/finance/vouchers/new/receipt"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs sm:text-sm font-bold hover:bg-emerald-800 transition-colors"
        >
          <span class="i-lucide-plus text-base" aria-hidden="true"></span>
          New Receipt
        </a>
      {/if}
      {#if !fixedType || fixedType === VouchersVoucherTypeOptions.payment}
        <a
          href="/admin/finance/vouchers/new/payment"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs sm:text-sm font-bold hover:bg-aspada-steel transition-colors"
        >
          <span class="i-lucide-plus text-base" aria-hidden="true"></span>
          New Payment
        </a>
      {/if}
    </div>
  </div>

  <!-- Filters -->
  <div class="bento-card p-4 space-y-3">
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <div class="relative sm:col-span-2">
        <span
          class="i-lucide-search absolute left-3 top-1/2 -translate-y-1/2 text-aspada-steel/70 text-sm"
          aria-hidden="true"
        ></span>
        <input
          type="search"
          aria-label="Search vouchers"
          bind:value={filters.search}
          oninput={handleSearchInput}
          placeholder="Search voucher no, party, narration, reference..."
          class="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-aspada-navy focus:border-aspada-navy focus:outline-none"
        />
      </div>

      {#if !fixedType}
        <select
          aria-label="Voucher type"
          bind:value={filters.voucherType}
          onchange={() => fetchVouchers(1)}
          class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        >
          <option value="all">All Types</option>
          <option value={VouchersVoucherTypeOptions.receipt}>Receipts</option>
          <option value={VouchersVoucherTypeOptions.payment}>Payments</option>
        </select>
      {/if}

      <select
        aria-label="Voucher status"
        bind:value={filters.status}
        onchange={() => fetchVouchers(1)}
        class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
      >
        <option value="all">All Statuses</option>
        <option value={VouchersStatusOptions.draft}>Draft</option>
        <option value={VouchersStatusOptions.posted}>Posted</option>
        <option value={VouchersStatusOptions.cancelled}>Cancelled</option>
      </select>
    </div>

    <div class="flex flex-wrap items-center gap-3 pt-1">
      <DateRangeFilter
        bind:dateFrom={filters.dateFrom}
        bind:dateTo={filters.dateTo}
        onchange={() => fetchVouchers(1)}
      />

      <select
        aria-label="Financial year"
        bind:value={filters.financialYear}
        onchange={() => fetchVouchers(1)}
        class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-aspada-navy"
      >
        <option value="">All FY</option>
        {#each fyOptions as fy (fy)}
          <option value={fy}>FY {fy}</option>
        {/each}
      </select>

      <select
        aria-label="Project"
        bind:value={filters.project}
        onchange={() => fetchVouchers(1)}
        class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-aspada-navy"
      >
        <option value="">All Projects</option>
        {#each projects as p (p.id)}
          <option value={p.id}>{p.title}</option>
        {/each}
      </select>

      <select
        aria-label="Party"
        bind:value={filters.party}
        onchange={() => fetchVouchers(1)}
        class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-aspada-navy max-w-[180px]"
      >
        <option value="">All Parties</option>
        {#each parties as pt (pt.id)}
          <option value={pt.id}>{pt.name}</option>
        {/each}
      </select>

      <select
        aria-label="Payment mode"
        bind:value={filters.paymentMode}
        onchange={() => fetchVouchers(1)}
        class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-aspada-navy"
      >
        <option value="all">All Modes</option>
        {#each Object.entries(PAYMENT_MODE_META) as [mode, meta] (mode)}
          <option value={mode}>{meta.label}</option>
        {/each}
      </select>

      <select
        aria-label="Sort order"
        bind:value={filters.sort}
        onchange={() => fetchVouchers(1)}
        class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-aspada-navy"
      >
        <option value="-voucherDate,-created">Newest First</option>
        <option value="voucherDate,created">Oldest First</option>
        <option value="-totalAmountMinor">Highest Amount</option>
        <option value="totalAmountMinor">Lowest Amount</option>
      </select>
    </div>
  </div>

  {#if error}
    <div
      class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
      role="alert"
    >
      {error}
    </div>
  {:else if loading}
    <LoadingSkeleton variant="table" rows={6} />
  {:else if vouchers.length === 0}
    <EmptyState
      title="No matching vouchers"
      description="Try adjusting your search or filter criteria, or create a new voucher."
      actionLabel={fixedType === 'payment' ? 'Create Payment' : 'Create Receipt'}
      actionHref={fixedType === 'payment'
        ? '/admin/finance/vouchers/new/payment'
        : '/admin/finance/vouchers/new/receipt'}
    />
  {:else}
    <VoucherListTable
      {vouchers}
      onpost={(v) => {
        actionError = ''
        postTarget = v
      }}
      oncancel={(v) => {
        actionError = ''
        cancelTarget = v
      }}
    />

    <!-- Pagination -->
    {#if totalPages > 1}
      <div class="flex items-center justify-between pt-2">
        <p class="text-xs text-aspada-steel">
          Page <span class="font-bold text-aspada-navy">{page}</span> of {totalPages}
        </p>
        <div class="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onclick={() => fetchVouchers(page - 1)}
            class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-aspada-navy disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onclick={() => fetchVouchers(page + 1)}
            class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-aspada-navy disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    {/if}
  {/if}
</div>

<ConfirmActionDialog
  open={Boolean(postTarget)}
  title="Post Draft Voucher"
  description="Posting finalizes this voucher, assigns the official voucher number, and locks it against ordinary edits. Continue?"
  confirmLabel="Post Voucher"
  busy={actionBusy}
  errorMessage={actionError}
  onconfirm={confirmPost}
  oncancel={() => (postTarget = null)}
/>

<ConfirmActionDialog
  open={Boolean(cancelTarget)}
  title="Cancel Posted Voucher"
  description="Cancelling a posted voucher is irreversible through normal UI. The record remains in audit history."
  confirmLabel="Cancel Voucher"
  tone="danger"
  requireReason={true}
  reasonLabel="Cancellation Reason"
  reasonPlaceholder="Explain why this posted voucher is being cancelled..."
  busy={actionBusy}
  errorMessage={actionError}
  onconfirm={confirmCancel}
  oncancel={() => (cancelTarget = null)}
/>
