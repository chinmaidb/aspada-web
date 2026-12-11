<script lang="ts">
  import { goto } from '$app/navigation'
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import type { ProjectsResponse, VoucherItemsResponse } from '$types/pocketbase-types'
  import {
    createDraftVoucher,
    listFinanceProjects,
    postVoucher,
    updateDraftVoucher,
    uploadVoucherAttachments,
  } from '../data/vouchers.service'
  import { mapZodIssuesToFieldErrors, voucherFormSchema } from '../schemas/finance.schemas'
  import {
    FinanceServiceError,
    VouchersPaymentModeOptions,
    VouchersVoucherTypeOptions,
    type VoucherDraftPayload,
    type VoucherExpanded,
    type VoucherLineItemInput,
  } from '../types/finance.types'
  import {
    formatFinanceDate,
    getFinancialYearForDate,
    getFinancialYearOptions,
    toDateInputValue,
  } from '../utils/financial-year'
  import { computeVoucherTotalMinor, formatINR } from '../utils/money'
  import {
    getCategoriesForVoucherType,
    getCategoryLabel,
    PAYMENT_MODE_META,
  } from '../utils/voucher-constants'
  import ConfirmActionDialog from './ConfirmActionDialog.svelte'
  import VoucherLineItems from './VoucherLineItems.svelte'
  import VoucherPartySelector from './VoucherPartySelector.svelte'
  import VoucherTypeBadge from './VoucherTypeBadge.svelte'

  interface Props {
    voucherType: VouchersVoucherTypeOptions
    initialVoucher?: VoucherExpanded | null
    initialItems?: VoucherItemsResponse[]
    canPost?: boolean
  }

  let { voucherType, initialVoucher = null, initialItems = [], canPost = true }: Props = $props()

  const idPrefix = $props.id()
  const isEdit = $derived(Boolean(initialVoucher))
  const isReceipt = $derived(voucherType === VouchersVoucherTypeOptions.receipt)

  let projects = $state<ProjectsResponse[]>([])
  const fyOptions = getFinancialYearOptions()

  let voucherDate = $state(toDateInputValue())
  let financialYear = $state(getFinancialYearForDate())
  let project = $state('')
  let party = $state('')
  let partyName = $state('')
  let partyPhone = $state('')
  let paymentMode = $state<VouchersPaymentModeOptions>(VouchersPaymentModeOptions.bank_transfer)
  let paymentReference = $state('')
  let narration = $state('')
  let items = $state<VoucherLineItemInput[]>([])
  let pendingFiles = $state<File[]>([])

  $effect(() => {
    const cats = getCategoriesForVoucherType(voucherType)
    if (initialVoucher) {
      voucherDate = toDateInputValue(initialVoucher.voucherDate)
      financialYear =
        initialVoucher.financialYear || getFinancialYearForDate(initialVoucher.voucherDate)
      project = initialVoucher.project ?? ''
      party = initialVoucher.party ?? ''
      partyName = initialVoucher.partyName ?? ''
      partyPhone = initialVoucher.partyPhone ?? ''
      paymentMode = initialVoucher.paymentMode ?? VouchersPaymentModeOptions.bank_transfer
      paymentReference = initialVoucher.paymentReference ?? ''
      narration = initialVoucher.narration ?? ''
      items =
        initialItems.length > 0
          ? initialItems.map((it, idx) => ({
              id: it.id,
              description: it.description,
              category: it.category,
              quantity: it.quantity,
              unit: it.unit ?? 'nos',
              unitPriceMinor: it.unitPriceMinor,
              sortOrder: it.sortOrder ?? idx,
            }))
          : [
              {
                description: '',
                category: cats[0].value,
                quantity: 1,
                unit: 'nos',
                unitPriceMinor: 0,
                sortOrder: 0,
              },
            ]
    } else if (items.length === 0) {
      items = [
        {
          description: '',
          category: cats[0].value,
          quantity: 1,
          unit: 'nos',
          unitPriceMinor: 0,
          sortOrder: 0,
        },
      ]
    }
  })

  let saving = $state(false)
  let formError = $state('')
  let fieldErrors = $state<Record<string, string>>({})
  let showPreview = $state(false)
  let showPostConfirm = $state(false)
  let postError = $state('')

  onMount(async () => {
    try {
      projects = await listFinanceProjects()
    } catch {
      // Optional project list
    }
  })

  function handleDateChange(e: Event) {
    voucherDate = (e.currentTarget as HTMLInputElement).value
    financialYear = getFinancialYearForDate(voucherDate)
  }

  function handleFileChange(e: Event) {
    const input = e.currentTarget as HTMLInputElement
    pendingFiles = input.files ? Array.from(input.files) : []
  }

  function validatePayload(): VoucherDraftPayload | null {
    formError = ''
    fieldErrors = {}

    const payload: VoucherDraftPayload = {
      voucherType,
      voucherDate: voucherDate ? `${voucherDate} 00:00:00` : '',
      financialYear,
      project,
      party,
      partyName,
      partyPhone,
      paymentMode,
      paymentReference,
      narration,
      items,
    }

    const parsed = voucherFormSchema.safeParse(payload)
    if (!parsed.success) {
      fieldErrors = mapZodIssuesToFieldErrors(parsed.error.issues)
      formError = 'Please review the highlighted fields before saving.'
      return null
    }

    return parsed.data
  }

  async function saveDraft(): Promise<string | null> {
    const valid = validatePayload()
    if (!valid) return null

    saving = true
    try {
      const result = initialVoucher
        ? await updateDraftVoucher(initialVoucher.id, valid)
        : await createDraftVoucher(valid)

      if (pendingFiles.length > 0) {
        await uploadVoucherAttachments(result.voucher.id, pendingFiles)
      }

      toast.success(initialVoucher ? 'Draft updated' : 'Draft saved')
      return result.voucher.id
    } catch (err) {
      if (err instanceof FinanceServiceError) {
        formError = err.message
        if (err.fieldErrors) fieldErrors = err.fieldErrors
      } else {
        formError = err instanceof Error ? err.message : 'Failed to save voucher'
      }
      return null
    } finally {
      saving = false
    }
  }

  async function handleSaveDraft(e: SubmitEvent) {
    e.preventDefault()
    const id = await saveDraft()
    if (id) {
      await goto(`/admin/finance/vouchers/${id}`)
    }
  }

  function requestSaveAndPost() {
    const valid = validatePayload()
    if (!valid) return
    postError = ''
    showPostConfirm = true
  }

  async function confirmSaveAndPost() {
    const id = await saveDraft()
    if (!id) {
      showPostConfirm = false
      return
    }

    saving = true
    postError = ''
    try {
      await postVoucher(id)
      toast.success('Voucher saved and posted')
      showPostConfirm = false
      await goto(`/admin/finance/vouchers/${id}`)
    } catch (err) {
      postError = err instanceof Error ? err.message : 'Saved as draft, but posting failed.'
      // Redirect to detail view if draft was saved and backend endpoint is missing
      if (err instanceof FinanceServiceError && err.code === 'BACKEND_ENDPOINT_MISSING') {
        toast.error('Draft saved. Backend posting endpoint not yet available.')
        showPostConfirm = false
        await goto(`/admin/finance/vouchers/${id}`)
      }
    } finally {
      saving = false
    }
  }

  const totalMinor = $derived(computeVoucherTotalMinor(items))
</script>

<form onsubmit={handleSaveDraft} class="space-y-6" novalidate>
  <!-- Context Banner -->
  <div
    class="rounded-2xl border px-5 py-4 flex flex-wrap items-center justify-between gap-3 {isReceipt
      ? 'border-emerald-200 bg-emerald-50/70'
      : 'border-sky-200 bg-sky-50/70'}"
  >
    <div class="flex items-center gap-3">
      <VoucherTypeBadge {voucherType} size="md" />
      <div>
        <h2 class="text-base font-bold text-aspada-navy">
          {isEdit ? 'Edit Draft' : 'Create'}
          {isReceipt ? 'Receipt Voucher' : 'Payment Voucher'}
        </h2>
        <p class="text-xs text-aspada-steel">
          {isReceipt
            ? 'Record money received from a customer.'
            : 'Record money paid to a supplier.'}
        </p>
      </div>
    </div>

    <button
      type="button"
      onclick={() => (showPreview = true)}
      class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50 cursor-pointer"
    >
      <span class="i-lucide-eye text-sm" aria-hidden="true"></span>
      Preview
    </button>
  </div>

  {#if formError}
    <div
      class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
      role="alert"
    >
      {formError}
    </div>
  {/if}

  <!-- Header Details -->
  <section class="bento-card p-5 space-y-4">
    <h3 class="text-sm font-bold uppercase tracking-wider text-aspada-steel">Header Information</h3>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div>
        <label
          for="{idPrefix}-date"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
        >
          Voucher Date <span class="text-rose-600">*</span>
        </label>
        <input
          id="{idPrefix}-date"
          type="date"
          value={voucherDate}
          oninput={handleDateChange}
          required
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        />
        {#if fieldErrors.voucherDate}
          <p class="mt-1 text-xs text-rose-600">{fieldErrors.voucherDate}</p>
        {/if}
      </div>

      <div>
        <label
          for="{idPrefix}-fy"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
        >
          Financial Year <span class="text-rose-600">*</span>
        </label>
        <select
          id="{idPrefix}-fy"
          bind:value={financialYear}
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        >
          {#each fyOptions as fy (fy)}
            <option value={fy}>FY {fy}</option>
          {/each}
        </select>
      </div>

      <div>
        <label
          for="{idPrefix}-project"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
        >
          Project (Optional)
        </label>
        <select
          id="{idPrefix}-project"
          bind:value={project}
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        >
          <option value="">— No Project —</option>
          {#each projects as proj (proj.id)}
            <option value={proj.id}>{proj.title}</option>
          {/each}
        </select>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label
          for="{idPrefix}-mode"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
        >
          Payment Mode <span class="text-rose-600">*</span>
        </label>
        <select
          id="{idPrefix}-mode"
          bind:value={paymentMode}
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        >
          {#each Object.entries(PAYMENT_MODE_META) as [mode, meta] (mode)}
            <option value={mode}>{meta.label}</option>
          {/each}
        </select>
      </div>

      <div>
        <label
          for="{idPrefix}-ref"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
        >
          Payment Reference (UTR / Cheque / Txn ID)
        </label>
        <input
          id="{idPrefix}-ref"
          type="text"
          bind:value={paymentReference}
          placeholder="e.g. UTR123456789"
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        />
      </div>
    </div>

    <div>
      <label
        for="{idPrefix}-narration"
        class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
      >
        Narration / Remarks
      </label>
      <textarea
        id="{idPrefix}-narration"
        bind:value={narration}
        rows="2"
        placeholder="Summary of transaction purpose..."
        class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
      ></textarea>
    </div>
  </section>

  <!-- Party Selector -->
  <section class="bento-card p-5 space-y-3">
    <h3 class="text-sm font-bold uppercase tracking-wider text-aspada-steel">
      {isReceipt ? 'Customer Details' : 'Supplier Details'}
    </h3>
    <VoucherPartySelector
      {voucherType}
      bind:selectedPartyId={party}
      bind:partyName
      bind:partyPhone
      error={fieldErrors.party || fieldErrors.partyName}
      onchange={(sel) => {
        party = sel.partyId
        partyName = sel.partyName
        partyPhone = sel.partyPhone
      }}
    />
  </section>

  <!-- Line Items -->
  <section class="bento-card p-5">
    <VoucherLineItems {voucherType} bind:items {fieldErrors} />
  </section>

  <!-- Attachments -->
  <section class="bento-card p-5 space-y-2">
    <label
      for="{idPrefix}-files"
      class="block text-xs font-bold uppercase tracking-wider text-aspada-steel"
    >
      Attachments (Invoices, Receipts, Payment Proofs)
    </label>
    <input
      id="{idPrefix}-files"
      type="file"
      multiple
      onchange={handleFileChange}
      class="block w-full text-xs text-aspada-steel file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-aspada-silver/40 file:text-aspada-navy hover:file:bg-aspada-silver cursor-pointer"
    />
    {#if pendingFiles.length > 0}
      <p class="text-xs text-aspada-steel">
        {pendingFiles.length} file(s) ready to upload on save.
      </p>
    {/if}
  </section>

  <!-- Action Bar -->
  <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
    <a
      href="/admin/finance/vouchers"
      class="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-aspada-steel hover:bg-slate-50"
    >
      Cancel
    </a>

    <div class="flex flex-wrap items-center gap-2.5">
      <button
        type="submit"
        disabled={saving}
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-aspada-navy bg-white text-sm font-bold text-aspada-navy hover:bg-aspada-silver/20 disabled:opacity-60 cursor-pointer"
      >
        <span class="i-lucide-save text-base" aria-hidden="true"></span>
        {isEdit ? 'Update Draft' : 'Save as Draft'}
      </button>

      {#if canPost}
        <button
          type="button"
          disabled={saving}
          onclick={requestSaveAndPost}
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 disabled:opacity-60 cursor-pointer shadow-sm"
        >
          <span class="i-lucide-check-circle-2 text-base" aria-hidden="true"></span>
          Save & Post
        </button>
      {/if}
    </div>
  </div>
</form>

<!-- Preview Modal -->
{#if showPreview}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-aspada-navy/55 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    aria-label="Voucher Preview"
  >
    <div
      class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4"
    >
      <div class="flex items-center justify-between border-b border-slate-200 pb-3">
        <div class="flex items-center gap-2">
          <VoucherTypeBadge {voucherType} size="md" />
          <h3 class="text-lg font-bold text-aspada-navy">Voucher Preview</h3>
        </div>
        <button
          type="button"
          aria-label="Close preview"
          onclick={() => (showPreview = false)}
          class="p-1.5 rounded-lg text-aspada-steel hover:bg-slate-100 cursor-pointer"
        >
          <span class="i-lucide-x text-lg block" aria-hidden="true"></span>
        </button>
      </div>

      <div class="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span class="text-xs text-aspada-steel block">Date</span>
          <span class="font-semibold text-aspada-navy">
            {formatFinanceDate(voucherDate)} (FY {financialYear})
          </span>
        </div>
        <div>
          <span class="text-xs text-aspada-steel block">{isReceipt ? 'Customer' : 'Supplier'}</span>
          <span class="font-semibold text-aspada-navy">{partyName || '—'}</span>
        </div>
        <div>
          <span class="text-xs text-aspada-steel block">Payment Mode</span>
          <span class="font-semibold text-aspada-navy">
            {PAYMENT_MODE_META[paymentMode]?.label}
          </span>
        </div>
        <div>
          <span class="text-xs text-aspada-steel block">Reference</span>
          <span class="font-semibold text-aspada-navy">{paymentReference || '—'}</span>
        </div>
      </div>

      <table class="w-full text-sm border-t border-b border-slate-200">
        <thead>
          <tr class="text-xs text-aspada-steel border-b border-slate-200">
            <th class="py-2 text-left">Description</th>
            <th class="py-2 text-left">Category</th>
            <th class="py-2 text-right">Qty</th>
            <th class="py-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          {#each items as item, i (i)}
            <tr>
              <td class="py-2 text-aspada-navy">{item.description || '—'}</td>
              <td class="py-2 text-xs text-aspada-steel">{getCategoryLabel(item.category)}</td>
              <td class="py-2 text-right">{item.quantity} {item.unit}</td>
              <td class="py-2 text-right font-mono">
                {formatINR(Math.round(item.quantity * item.unitPriceMinor))}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>

      <div class="flex justify-between items-center pt-1">
        <span class="text-sm font-bold text-aspada-steel">Total</span>
        <span class="text-xl font-extrabold font-mono text-aspada-navy">
          {formatINR(totalMinor)}
        </span>
      </div>
    </div>
  </div>
{/if}

<ConfirmActionDialog
  open={showPostConfirm}
  title="Confirm Save & Post"
  description="You are about to post this {voucherType} voucher for {partyName ||
    'the selected party'} totalling {formatINR(totalMinor)}. Once posted, it cannot be edited."
  confirmLabel="Save & Post"
  busy={saving}
  errorMessage={postError}
  onconfirm={confirmSaveAndPost}
  oncancel={() => (showPostConfirm = false)}
/>
