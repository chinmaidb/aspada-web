<script lang="ts">
  import toast from 'svelte-french-toast'
  import { openVoucherPdf } from '../data/vouchers.service'
  import { VouchersStatusOptions, type VoucherExpanded } from '../types/finance.types'
  import { formatFinanceDate } from '../utils/financial-year'
  import { PAYMENT_MODE_META } from '../utils/voucher-constants'
  import FinancialAmount from './FinancialAmount.svelte'
  import SendToDocAckModal from './SendToDocAckModal.svelte'
  import VoucherStatusBadge from './VoucherStatusBadge.svelte'
  import VoucherTypeBadge from './VoucherTypeBadge.svelte'

  interface Props {
    vouchers: VoucherExpanded[]
    canPost?: boolean
    canCancel?: boolean
    compact?: boolean
    onpost?: (voucher: VoucherExpanded) => void
    oncancel?: (voucher: VoucherExpanded) => void
  }

  let {
    vouchers,
    canPost = true,
    canCancel = true,
    compact = false,
    onpost,
    oncancel,
  }: Props = $props()

  let docAckTarget = $state<VoucherExpanded | null>(null)

  function getCreatorName(v: VoucherExpanded): string {
    const u = v.expand?.createdBy
    return u?.name || u?.email || (v.createdBy ? `User ${v.createdBy.slice(0, 6)}` : '—')
  }

  async function handleDownloadPdf(v: VoucherExpanded) {
    try {
      const name = v.voucherNo || `DRAFT-${v.id.slice(0, 8).toUpperCase()}`
      await openVoucherPdf(v.id, { download: true, filename: name })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to download PDF')
    }
  }
</script>

<!-- Desktop & Tablet Table -->
<div class="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
  <table class="w-full text-left border-collapse text-sm">
    <thead>
      <tr
        class="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-aspada-steel"
      >
        <th class="py-3 px-4">Voucher No</th>
        <th class="py-3 px-3">Date</th>
        <th class="py-3 px-3">Type</th>
        <th class="py-3 px-3">Party</th>
        {#if !compact}
          <th class="py-3 px-3">Project</th>
          <th class="py-3 px-3">Mode</th>
        {/if}
        <th class="py-3 px-3 text-right">Amount</th>
        <th class="py-3 px-3">Status</th>
        {#if !compact}
          <th class="py-3 px-3">Created By</th>
        {/if}
        <th class="py-3 px-4 text-right">Actions</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-100">
      {#each vouchers as v (v.id)}
        {@const modeMeta = v.paymentMode ? PAYMENT_MODE_META[v.paymentMode] : null}
        <tr class="hover:bg-aspada-silver/15 transition-colors">
          <td class="py-3 px-4 font-mono text-xs font-bold text-aspada-navy whitespace-nowrap">
            <a href="/admin/finance/vouchers/{v.id}" class="hover:underline">
              {v.voucherNo || 'DRAFT-' + v.id.slice(0, 6).toUpperCase()}
            </a>
          </td>
          <td class="py-3 px-3 text-xs text-aspada-steel whitespace-nowrap">
            {formatFinanceDate(v.voucherDate)}
          </td>
          <td class="py-3 px-3 whitespace-nowrap">
            <VoucherTypeBadge voucherType={v.voucherType} />
          </td>
          <td class="py-3 px-3 max-w-[200px]">
            <div class="font-semibold text-aspada-navy truncate">{v.partyName}</div>
            {#if v.partyPhone}
              <div class="text-[11px] text-aspada-steel/80">{v.partyPhone}</div>
            {/if}
          </td>
          {#if !compact}
            <td class="py-3 px-3 text-xs text-aspada-steel max-w-[160px] truncate">
              {v.expand?.project?.title || '—'}
            </td>
            <td class="py-3 px-3 text-xs text-aspada-steel whitespace-nowrap">
              {#if modeMeta}
                <span class="inline-flex items-center gap-1">
                  <span class="{modeMeta.icon} text-xs" aria-hidden="true"></span>
                  <span>{modeMeta.label}</span>
                </span>
              {:else}
                —
              {/if}
            </td>
          {/if}
          <td class="py-3 px-3 text-right whitespace-nowrap">
            <FinancialAmount amountMinor={v.totalAmountMinor ?? 0} type={v.voucherType} />
          </td>
          <td class="py-3 px-3 whitespace-nowrap">
            <VoucherStatusBadge status={v.status} />
          </td>
          {#if !compact}
            <td class="py-3 px-3 text-xs text-aspada-steel max-w-[140px] truncate">
              {getCreatorName(v)}
            </td>
          {/if}
          <td class="py-3 px-4 text-right whitespace-nowrap">
            <div class="inline-flex items-center justify-end gap-1">
              <a
                href="/admin/finance/vouchers/{v.id}"
                title="View voucher"
                class="p-1.5 rounded-lg text-aspada-steel hover:bg-slate-100 hover:text-aspada-navy transition-colors"
              >
                <span class="i-lucide-eye text-base block" aria-hidden="true"></span>
                <span class="sr-only">View</span>
              </a>

              <button
                type="button"
                title="Download PDF"
                onclick={() => handleDownloadPdf(v)}
                class="p-1.5 rounded-lg text-aspada-steel hover:bg-slate-100 hover:text-aspada-navy transition-colors cursor-pointer"
              >
                <span class="i-lucide-download text-base block" aria-hidden="true"></span>
                <span class="sr-only">Download PDF</span>
              </button>

              {#if v.status === VouchersStatusOptions.draft}
                <a
                  href="/admin/finance/vouchers/{v.id}/edit"
                  title="Edit draft"
                  class="p-1.5 rounded-lg text-aspada-steel hover:bg-slate-100 hover:text-aspada-navy transition-colors"
                >
                  <span class="i-lucide-pencil text-base block" aria-hidden="true"></span>
                  <span class="sr-only">Edit draft</span>
                </a>
                {#if canPost && onpost}
                  <button
                    type="button"
                    title="Post draft"
                    onclick={() => onpost(v)}
                    class="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                  >
                    <span class="i-lucide-check-circle-2 text-base block" aria-hidden="true"></span>
                    <span class="sr-only">Post draft</span>
                  </button>
                {/if}
              {:else if v.status === VouchersStatusOptions.posted}
                <button
                  type="button"
                  title="Send PDF to Doc-Ack"
                  onclick={() => (docAckTarget = v)}
                  class="p-1.5 rounded-lg text-aspada-navy hover:bg-aspada-silver/40 transition-colors cursor-pointer"
                >
                  <span class="i-lucide-send text-base block" aria-hidden="true"></span>
                  <span class="sr-only">Send to Doc-Ack</span>
                </button>

                {#if canCancel && oncancel}
                  <button
                    type="button"
                    title="Cancel posted voucher"
                    onclick={() => oncancel(v)}
                    class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <span class="i-lucide-ban text-base block" aria-hidden="true"></span>
                    <span class="sr-only">Cancel voucher</span>
                  </button>
                {/if}
              {/if}
            </div>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<!-- Mobile Cards -->
<div class="md:hidden space-y-3">
  {#each vouchers as v (v.id)}
    <div class="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
      <div class="flex items-start justify-between gap-2">
        <div>
          <a
            href="/admin/finance/vouchers/{v.id}"
            class="font-mono text-xs font-bold text-aspada-navy hover:underline"
          >
            {v.voucherNo || 'DRAFT-' + v.id.slice(0, 6).toUpperCase()}
          </a>
          <p class="text-xs text-aspada-steel mt-0.5">{formatFinanceDate(v.voucherDate)}</p>
        </div>
        <div class="flex items-center gap-1.5">
          <VoucherTypeBadge voucherType={v.voucherType} />
          <VoucherStatusBadge status={v.status} />
        </div>
      </div>

      <div class="flex items-baseline justify-between gap-2">
        <div class="min-w-0">
          <p class="font-semibold text-aspada-navy truncate">{v.partyName}</p>
          {#if v.expand?.project?.title}
            <p class="text-xs text-aspada-steel truncate">{v.expand.project.title}</p>
          {/if}
        </div>
        <FinancialAmount
          amountMinor={v.totalAmountMinor ?? 0}
          type={v.voucherType}
          class="text-base shrink-0"
        />
      </div>

      <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
        <a
          href="/admin/finance/vouchers/{v.id}"
          class="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-aspada-navy"
        >
          View
        </a>
        {#if v.status === VouchersStatusOptions.draft}
          <a
            href="/admin/finance/vouchers/{v.id}/edit"
            class="px-3 py-1.5 rounded-lg bg-aspada-navy text-xs font-semibold text-white"
          >
            Edit
          </a>
        {:else if v.status === VouchersStatusOptions.posted}
          <button
            type="button"
            onclick={() => (docAckTarget = v)}
            class="px-3 py-1.5 rounded-lg bg-aspada-navy text-xs font-semibold text-white cursor-pointer"
          >
            Send to Doc-Ack
          </button>
        {/if}
      </div>
    </div>
  {/each}
</div>

<SendToDocAckModal
  open={Boolean(docAckTarget)}
  voucher={docAckTarget}
  onclose={() => (docAckTarget = null)}
/>
