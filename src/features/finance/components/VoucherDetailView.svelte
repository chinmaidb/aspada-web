<script lang="ts">
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import pb from '$lib/pb'
  import {
    cancelVoucher,
    getVoucherById,
    openVoucherPdf,
    postVoucher,
  } from '../data/vouchers.service'
  import {
    VouchersStatusOptions,
    VouchersVoucherTypeOptions,
    type VoucherDetailBundle,
  } from '../types/finance.types'
  import { formatFinanceDate, formatFinanceDateTime } from '../utils/financial-year'
  import { formatINR } from '../utils/money'
  import { getCategoryLabel, PAYMENT_MODE_META } from '../utils/voucher-constants'
  import ConfirmActionDialog from './ConfirmActionDialog.svelte'
  import FinancialAmount from './FinancialAmount.svelte'
  import LoadingSkeleton from './LoadingSkeleton.svelte'
  import SendToDocAckModal from './SendToDocAckModal.svelte'
  import VoucherFollowUpPanel from './VoucherFollowUpPanel.svelte'
  import VoucherStatusBadge from './VoucherStatusBadge.svelte'
  import VoucherTypeBadge from './VoucherTypeBadge.svelte'

  interface Props {
    voucherId: string
    currentUserId?: string
    isAdmin?: boolean
    canPost?: boolean
    canCancel?: boolean
  }

  let {
    voucherId,
    currentUserId = '',
    isAdmin = false,
    canPost = true,
    canCancel = true,
  }: Props = $props()

  let loading = $state(true)
  let error = $state('')
  let bundle = $state<VoucherDetailBundle | null>(null)

  let showPostDialog = $state(false)
  let showCancelDialog = $state(false)
  let showDocAckModal = $state(false)
  let actionBusy = $state(false)
  let pdfBusy = $state(false)
  let actionError = $state('')

  async function handlePdf(download: boolean) {
    if (!bundle || pdfBusy) return
    pdfBusy = true
    try {
      const name =
        bundle.voucher.voucherNo || `DRAFT-${bundle.voucher.id.slice(0, 8).toUpperCase()}`
      await openVoucherPdf(bundle.voucher.id, { download, filename: name })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to generate PDF')
    } finally {
      pdfBusy = false
    }
  }

  async function loadDetail() {
    loading = true
    error = ''
    try {
      bundle = await getVoucherById(voucherId)
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to load voucher'
    } finally {
      loading = false
    }
  }

  onMount(loadDetail)

  async function handlePost() {
    if (!bundle) return
    actionBusy = true
    actionError = ''
    try {
      await postVoucher(bundle.voucher.id)
      toast.success('Voucher posted')
      showPostDialog = false
      await loadDetail()
    } catch (err) {
      actionError = err instanceof Error ? err.message : 'Failed to post voucher'
    } finally {
      actionBusy = false
    }
  }

  async function handleCancel(reason: string) {
    if (!bundle) return
    actionBusy = true
    actionError = ''
    try {
      await cancelVoucher(bundle.voucher.id, reason)
      toast.success('Voucher cancelled')
      showCancelDialog = false
      await loadDetail()
    } catch (err) {
      actionError = err instanceof Error ? err.message : 'Failed to cancel voucher'
    } finally {
      actionBusy = false
    }
  }

  function userLabel(user?: { name?: string; email?: string } | null, fallbackId?: string): string {
    if (user?.name) return user.name
    if (user?.email) return user.email
    if (fallbackId) return `User ${fallbackId.slice(0, 6)}`
    return '—'
  }
</script>

{#if error}
  <div class="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800" role="alert">
    {error}
  </div>
{:else if loading || !bundle}
  <LoadingSkeleton variant="detail" />
{:else}
  {@const v = bundle.voucher}
  {@const items = bundle.items}
  {@const isReceipt = v.voucherType === VouchersVoucherTypeOptions.receipt}
  {@const isDraft = v.status === VouchersStatusOptions.draft}
  {@const isPosted = v.status === VouchersStatusOptions.posted}
  {@const isCancelled = v.status === VouchersStatusOptions.cancelled}

  <div class="space-y-6">
    <!-- Action Toolbar (hidden when printing) -->
    <div class="print:hidden flex flex-wrap items-center justify-between gap-3">
      <a
        href="/admin/finance/vouchers"
        class="inline-flex items-center gap-1.5 text-xs font-bold text-aspada-steel hover:text-aspada-navy"
      >
        <span class="i-lucide-arrow-left text-sm" aria-hidden="true"></span>
        Back to All Vouchers
      </a>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={pdfBusy}
          onclick={() => handlePdf(false)}
          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
        >
          <span class="i-lucide-file-text text-sm" aria-hidden="true"></span>
          View PDF
        </button>

        <button
          type="button"
          disabled={pdfBusy}
          onclick={() => handlePdf(true)}
          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
        >
          <span class="i-lucide-download text-sm" aria-hidden="true"></span>
          Download PDF
        </button>

        <button
          type="button"
          onclick={() => window.print()}
          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50 cursor-pointer"
        >
          <span class="i-lucide-printer text-sm" aria-hidden="true"></span>
          Print Voucher
        </button>

        {#if isDraft}
          <a
            href="/admin/finance/vouchers/{v.id}/edit"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-aspada-navy bg-white text-xs font-bold text-aspada-navy hover:bg-aspada-silver/20"
          >
            <span class="i-lucide-pencil text-sm" aria-hidden="true"></span>
            Edit Draft
          </a>
          {#if canPost}
            <button
              type="button"
              onclick={() => {
                actionError = ''
                showPostDialog = true
              }}
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 cursor-pointer"
            >
              <span class="i-lucide-check-circle-2 text-sm" aria-hidden="true"></span>
              Post Voucher
            </button>
          {/if}
        {:else if isPosted}
          <button
            type="button"
            onclick={() => (showDocAckModal = true)}
            class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs font-bold hover:bg-aspada-steel cursor-pointer"
          >
            <span class="i-lucide-send text-sm" aria-hidden="true"></span>
            Send to Doc-Ack
          </button>

          {#if canCancel}
            <button
              type="button"
              onclick={() => {
                actionError = ''
                showCancelDialog = true
              }}
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
            >
              <span class="i-lucide-ban text-sm" aria-hidden="true"></span>
              Cancel Voucher
            </button>
          {/if}
        {/if}
      </div>
    </div>

    {#if isCancelled}
      <div class="rounded-2xl border border-rose-300 bg-rose-50 p-4 flex items-start gap-3">
        <span class="i-lucide-ban text-rose-600 text-xl shrink-0 mt-0.5" aria-hidden="true"></span>
        <div>
          <p class="text-sm font-bold text-rose-900">This voucher has been cancelled</p>
          <p class="text-xs text-rose-800 mt-1">
            <span class="font-semibold">Reason:</span>
            {v.cancellationReason || 'No reason recorded'}
          </p>
          <p class="text-[11px] text-rose-700 mt-1">
            Cancelled by {userLabel(v.expand?.cancelledBy, v.cancelledBy)} on {formatFinanceDateTime(
              v.cancelledAt
            )}
          </p>
        </div>
      </div>
    {/if}

    <!-- Printable Voucher Document -->
    <article
      class="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6 print:border-0 print:shadow-none print:p-0"
    >
      <header
        class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-5"
      >
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <VoucherTypeBadge voucherType={v.voucherType} size="md" />
            <VoucherStatusBadge status={v.status} size="md" />
          </div>
          <h2 class="text-2xl font-extrabold font-mono text-aspada-navy pt-1">
            {v.voucherNo || `DRAFT-${v.id.slice(0, 8).toUpperCase()}`}
          </h2>
          <p class="text-xs text-aspada-steel">
            Financial Year: <span class="font-semibold text-aspada-navy">
              {v.financialYear || '—'}
            </span>
          </p>
        </div>

        <div class="sm:text-right space-y-1">
          <p class="text-xs font-bold uppercase tracking-wider text-aspada-steel">Voucher Date</p>
          <p class="text-base font-bold text-aspada-navy">{formatFinanceDate(v.voucherDate)}</p>
          {#if v.expand?.project}
            <p class="text-xs text-aspada-steel">
              Project: <span class="font-semibold text-aspada-navy">{v.expand.project.title}</span>
            </p>
          {/if}
        </div>
      </header>

      <!-- Party Snapshot & Payment Info -->
      <div
        class="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-slate-50/80 border border-slate-200 p-4"
      >
        <div class="space-y-1">
          <p class="text-[11px] font-bold uppercase tracking-wider text-aspada-steel">
            {isReceipt ? 'Received From (Customer Snapshot)' : 'Paid To (Supplier Snapshot)'}
          </p>
          <p class="text-base font-bold text-aspada-navy">{v.partyName}</p>
          {#if v.partyPhone}
            <p class="text-xs text-aspada-steel">Phone: {v.partyPhone}</p>
          {/if}
          {#if v.expand?.party}
            <a
              href="/admin/finance/parties/{v.expand.party.id}"
              class="print:hidden inline-flex items-center gap-1 text-xs font-semibold text-aspada-steel hover:text-aspada-navy underline mt-1"
            >
              View Party Master
            </a>
          {/if}
        </div>

        <div class="space-y-1">
          <p class="text-[11px] font-bold uppercase tracking-wider text-aspada-steel">
            Payment Information
          </p>
          <p class="text-sm font-semibold text-aspada-navy">
            {v.paymentMode ? PAYMENT_MODE_META[v.paymentMode]?.label : '—'}
          </p>
          <p class="text-xs text-aspada-steel">
            Reference: <span class="font-mono text-aspada-navy">{v.paymentReference || '—'}</span>
          </p>
          {#if v.narration}
            <p class="text-xs text-aspada-steel pt-1">
              <span class="font-semibold">Narration:</span>
              {v.narration}
            </p>
          {/if}
        </div>
      </div>

      <!-- Line Items Table -->
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-sm">
          <thead>
            <tr
              class="border-b-2 border-slate-200 text-[11px] font-bold uppercase tracking-wider text-aspada-steel"
            >
              <th class="py-2.5 pr-3">#</th>
              <th class="py-2.5 px-3">Description</th>
              <th class="py-2.5 px-3">Category</th>
              <th class="py-2.5 px-3 text-right">Qty</th>
              <th class="py-2.5 px-3 text-right">Unit Price</th>
              <th class="py-2.5 pl-3 text-right">Line Total</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            {#each items as item, idx (item.id)}
              <tr>
                <td class="py-3 pr-3 text-xs text-aspada-steel">{idx + 1}</td>
                <td class="py-3 px-3 font-medium text-aspada-navy">{item.description}</td>
                <td class="py-3 px-3 text-xs text-aspada-steel">
                  {getCategoryLabel(item.category)}
                </td>
                <td class="py-3 px-3 text-right text-xs text-aspada-navy whitespace-nowrap">
                  {item.quantity}
                  {item.unit || ''}
                </td>
                <td
                  class="py-3 px-3 text-right font-mono text-xs text-aspada-steel whitespace-nowrap"
                >
                  {formatINR(item.unitPriceMinor)}
                </td>
                <td class="py-3 pl-3 text-right whitespace-nowrap">
                  <FinancialAmount
                    amountMinor={item.lineTotalMinor ??
                      Math.round(item.quantity * item.unitPriceMinor)}
                    type={v.voucherType}
                  />
                </td>
              </tr>
            {/each}
          </tbody>
          <tfoot>
            <tr class="border-t-2 border-aspada-navy/20 bg-aspada-cream/40">
              <td
                colspan="5"
                class="py-3.5 px-3 text-right text-sm font-bold uppercase tracking-wide text-aspada-navy"
              >
                Total Amount ({v.currencyCode || 'INR'})
              </td>
              <td class="py-3.5 pl-3 text-right text-lg font-extrabold">
                <FinancialAmount amountMinor={v.totalAmountMinor ?? 0} type={v.voucherType} />
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- Attachments -->
      {#if v.attachments && v.attachments.length > 0}
        <div class="print:hidden space-y-2 pt-2 border-t border-slate-100">
          <p class="text-xs font-bold uppercase tracking-wider text-aspada-steel">Attachments</p>
          <div class="flex flex-wrap gap-2">
            {#each v.attachments as file (file)}
              <a
                href={pb.files.getURL(v, file)}
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-aspada-navy hover:bg-slate-100"
              >
                <span class="i-lucide-paperclip text-xs" aria-hidden="true"></span>
                {file}
              </a>
            {/each}
          </div>
        </div>
      {/if}

      <!-- Audit Trail -->
      <section class="pt-4 border-t border-slate-200 space-y-3">
        <h3 class="text-xs font-bold uppercase tracking-wider text-aspada-steel">
          Audit & Lifecycle Trail
        </h3>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div class="rounded-xl border border-slate-200 p-3">
            <p class="font-bold text-aspada-navy">Created</p>
            <p class="text-aspada-steel mt-0.5">{userLabel(v.expand?.createdBy, v.createdBy)}</p>
            <p class="text-aspada-steel/80">{formatFinanceDateTime(v.created)}</p>
          </div>
          <div class="rounded-xl border border-slate-200 p-3">
            <p class="font-bold text-aspada-navy">Posted</p>
            <p class="text-aspada-steel mt-0.5">{userLabel(v.expand?.postedBy, v.postedBy)}</p>
            <p class="text-aspada-steel/80">{formatFinanceDateTime(v.postedAt)}</p>
          </div>
          <div class="rounded-xl border border-slate-200 p-3">
            <p class="font-bold text-aspada-navy">Cancelled</p>
            <p class="text-aspada-steel mt-0.5">
              {userLabel(v.expand?.cancelledBy, v.cancelledBy)}
            </p>
            <p class="text-aspada-steel/80">{formatFinanceDateTime(v.cancelledAt)}</p>
          </div>
        </div>
      </section>
    </article>

    <VoucherFollowUpPanel voucher={v} {currentUserId} {isAdmin} />
  </div>

  <ConfirmActionDialog
    open={showPostDialog}
    title="Post Draft Voucher"
    description="Posting finalizes this voucher for {formatINR(
      v.totalAmountMinor
    )} and locks it from editing. Continue?"
    confirmLabel="Post Voucher"
    busy={actionBusy}
    errorMessage={actionError}
    onconfirm={handlePost}
    oncancel={() => (showPostDialog = false)}
  />

  <ConfirmActionDialog
    open={showCancelDialog}
    title="Cancel Posted Voucher"
    description="Cancelling a posted voucher is irreversible through normal UI. Provide a clear audit reason."
    confirmLabel="Cancel Voucher"
    tone="danger"
    requireReason={true}
    reasonLabel="Cancellation Reason"
    reasonPlaceholder="Reason for cancelling this voucher..."
    busy={actionBusy}
    errorMessage={actionError}
    onconfirm={handleCancel}
    oncancel={() => (showCancelDialog = false)}
  />

  <SendToDocAckModal
    open={showDocAckModal}
    voucher={v}
    {currentUserId}
    onclose={() => (showDocAckModal = false)}
  />
{/if}
