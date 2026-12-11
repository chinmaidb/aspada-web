<script lang="ts">
  import type { ProjectsResponse } from '$types/pocketbase-types'
  import { onMount } from 'svelte'
  import { getFinanceOverviewStats, listFinanceProjects } from '../data/vouchers.service'
  import type { FinanceOverviewStats } from '../types/finance.types'
  import DateRangeFilter from './DateRangeFilter.svelte'
  import EmptyState from './EmptyState.svelte'
  import FinancialAmount from './FinancialAmount.svelte'
  import LoadingSkeleton from './LoadingSkeleton.svelte'
  import VoucherListTable from './VoucherListTable.svelte'

  let loading = $state(true)
  let error = $state('')
  let stats = $state<FinanceOverviewStats | null>(null)
  let projects = $state<ProjectsResponse[]>([])

  let dateFrom = $state('')
  let dateTo = $state('')
  let selectedProject = $state('')
  let overviewRequestId = $state(0) // Used to track the latest request for race condition handling

  async function loadOverview() {
    const requestId = ++overviewRequestId

    loading = true
    error = ''

    try {
      const result = await getFinanceOverviewStats({
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        project: selectedProject || undefined,
      })

      // Ignore responses from outdated requests.
      if (requestId !== overviewRequestId) return

      stats = result
    } catch (err) {
      // Ignore requests automatically cancelled by PocketBase.
      if ((err as { isAbort?: boolean })?.isAbort) return

      // Ignore errors belonging to outdated requests.
      if (requestId !== overviewRequestId) return

      error = err instanceof Error ? err.message : 'Failed to load finance overview'
    } finally {
      if (requestId === overviewRequestId) {
        loading = false
      }
    }
  }

  onMount(async () => {
    const [, projList] = await Promise.allSettled([loadOverview(), listFinanceProjects()])
    if (projList.status === 'fulfilled') {
      projects = projList.value
    }
  })

  const totalFlowMinor = $derived(
    (stats?.totalReceiptsMinor ?? 0) + (stats?.totalPaymentsMinor ?? 0)
  )
  const receiptSharePct = $derived(
    totalFlowMinor > 0 ? Math.round(((stats?.totalReceiptsMinor ?? 0) / totalFlowMinor) * 100) : 0
  )
  const paymentSharePct = $derived(totalFlowMinor > 0 ? 100 - receiptSharePct : 0)

  const totalStatusCount = $derived(
    (stats?.draftCount ?? 0) + (stats?.postedCount ?? 0) + (stats?.cancelledCount ?? 0)
  )
</script>

<div class="space-y-6">
  <!-- Quick Actions & Filters -->
  <div
    class="bento-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
  >
    <div class="flex flex-wrap items-center gap-3">
      <DateRangeFilter bind:dateFrom bind:dateTo onchange={() => loadOverview()} />

      <select
        aria-label="Filter by project"
        bind:value={selectedProject}
        onchange={() => loadOverview()}
        class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-aspada-navy"
      >
        <option value="">All Projects</option>
        {#each projects as proj (proj.id)}
          <option value={proj.id}>{proj.title}</option>
        {/each}
      </select>

      {#if dateFrom || dateTo || selectedProject}
        <button
          type="button"
          onclick={() => {
            dateFrom = ''
            dateTo = ''
            selectedProject = ''
            loadOverview()
          }}
          class="text-xs font-semibold text-aspada-steel hover:text-aspada-navy underline cursor-pointer"
        >
          Clear filters
        </button>
      {/if}
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <a
        href="/admin/finance/vouchers/new/receipt"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs sm:text-sm font-bold hover:bg-emerald-800 transition-colors shadow-xs"
      >
        <span class="i-lucide-arrow-down-left text-base" aria-hidden="true"></span>
        Create Receipt
      </a>
      <a
        href="/admin/finance/vouchers/new/payment"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs sm:text-sm font-bold hover:bg-aspada-steel transition-colors shadow-xs"
      >
        <span class="i-lucide-arrow-up-right text-base" aria-hidden="true"></span>
        Create Payment
      </a>
    </div>
  </div>

  {#if error}
    <div
      class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
      role="alert"
    >
      {error}
    </div>
  {:else if loading && !stats}
    <LoadingSkeleton variant="cards" rows={6} />
  {:else if stats}
    <!-- Summary KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div class="bento-card p-5 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-aspada-steel">
            Total Receipts (Posted)
          </span>
          <span class="i-lucide-arrow-down-left text-emerald-600 text-lg" aria-hidden="true"></span>
        </div>
        <div class="text-2xl font-extrabold">
          <FinancialAmount amountMinor={stats.totalReceiptsMinor} type="receipt" />
        </div>
        <p class="text-xs text-aspada-steel">{stats.receiptCount} receipt voucher(s)</p>
      </div>

      <div class="bento-card p-5 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-aspada-steel">
            Total Payments (Posted)
          </span>
          <span class="i-lucide-arrow-up-right text-rose-600 text-lg" aria-hidden="true"></span>
        </div>
        <div class="text-2xl font-extrabold">
          <FinancialAmount amountMinor={stats.totalPaymentsMinor} type="payment" />
        </div>
        <p class="text-xs text-aspada-steel">{stats.paymentCount} payment voucher(s)</p>
      </div>

      <div class="bento-card p-5 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-aspada-steel">
            Net Cash Flow
          </span>
          <span class="i-lucide-scale text-aspada-navy text-lg" aria-hidden="true"></span>
        </div>
        <div class="text-2xl font-extrabold">
          <FinancialAmount
            amountMinor={stats.netCashFlowMinor}
            type={stats.netCashFlowMinor >= 0 ? 'receipt' : 'payment'}
            showSign={true}
          />
        </div>
        <p class="text-xs text-aspada-steel">Posted receipts minus posted payments</p>
      </div>

      <div class="bento-card p-5 flex items-center justify-between">
        <div>
          <p class="text-xs font-bold uppercase tracking-wider text-aspada-steel">Draft Vouchers</p>
          <p class="text-2xl font-extrabold text-amber-700 mt-1">{stats.draftCount}</p>
        </div>
        <span class="i-lucide-file-pen-line text-2xl text-amber-500" aria-hidden="true"></span>
      </div>

      <div class="bento-card p-5 flex items-center justify-between">
        <div>
          <p class="text-xs font-bold uppercase tracking-wider text-aspada-steel">
            Posted Vouchers
          </p>
          <p class="text-2xl font-extrabold text-emerald-700 mt-1">{stats.postedCount}</p>
        </div>
        <span class="i-lucide-check-circle-2 text-2xl text-emerald-600" aria-hidden="true"></span>
      </div>

      <div class="bento-card p-5 flex items-center justify-between">
        <div>
          <p class="text-xs font-bold uppercase tracking-wider text-aspada-steel">
            Cancelled Vouchers
          </p>
          <p class="text-2xl font-extrabold text-rose-700 mt-1">{stats.cancelledCount}</p>
        </div>
        <span class="i-lucide-ban text-2xl text-rose-500" aria-hidden="true"></span>
      </div>
    </div>

    <!-- Distribution Visualizations -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="bento-card p-5 space-y-3">
        <h2 class="text-sm font-bold text-aspada-navy">Receipt vs Payment Distribution</h2>
        {#if totalFlowMinor === 0}
          <p class="text-xs text-aspada-steel">No posted financial volume in the selected range.</p>
        {:else}
          <div class="h-3.5 w-full rounded-full overflow-hidden bg-slate-100 flex">
            <div
              class="bg-emerald-600 transition-all"
              style="width: {receiptSharePct}%"
              title="Receipts: {receiptSharePct}%"
            ></div>
            <div
              class="bg-rose-500 transition-all"
              style="width: {paymentSharePct}%"
              title="Payments: {paymentSharePct}%"
            ></div>
          </div>
          <div class="flex items-center justify-between text-xs text-aspada-steel">
            <span class="inline-flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              Receipts ({receiptSharePct}%)
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              Payments ({paymentSharePct}%)
            </span>
          </div>
        {/if}
      </div>

      <div class="bento-card p-5 space-y-3">
        <h2 class="text-sm font-bold text-aspada-navy">Voucher Status Distribution</h2>
        {#if totalStatusCount === 0}
          <p class="text-xs text-aspada-steel">No vouchers found in the selected range.</p>
        {:else}
          {@const draftPct = Math.round((stats.draftCount / totalStatusCount) * 100)}
          {@const postedPct = Math.round((stats.postedCount / totalStatusCount) * 100)}
          {@const cancelPct = Math.max(0, 100 - draftPct - postedPct)}
          <div class="h-3.5 w-full rounded-full overflow-hidden bg-slate-100 flex">
            <div class="bg-amber-500" style="width: {draftPct}%"></div>
            <div class="bg-emerald-600" style="width: {postedPct}%"></div>
            <div class="bg-rose-500" style="width: {cancelPct}%"></div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-aspada-steel">
            <span class="inline-flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              Draft ({stats.draftCount})
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              Posted ({stats.postedCount})
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              Cancelled ({stats.cancelledCount})
            </span>
          </div>
        {/if}
      </div>
    </div>

    <!-- Recent Vouchers -->
    <section class="space-y-3">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-bold text-aspada-navy">Recent Vouchers</h2>
        <a
          href="/admin/finance/vouchers"
          class="text-xs font-bold text-aspada-steel hover:text-aspada-navy inline-flex items-center gap-1"
        >
          View all vouchers
          <span class="i-lucide-arrow-right text-sm" aria-hidden="true"></span>
        </a>
      </div>

      {#if stats.recentVouchers.length === 0}
        <EmptyState
          title="No vouchers recorded yet"
          description="Create your first receipt or payment voucher to start tracking financial cash flow."
          actionLabel="Create Receipt"
          actionHref="/admin/finance/vouchers/new/receipt"
        />
      {:else}
        <VoucherListTable vouchers={stats.recentVouchers} compact={true} />
      {/if}
    </section>
  {/if}
</div>
