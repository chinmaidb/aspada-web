<script lang="ts">
  import toast from 'svelte-french-toast'
  import {
    listDocAckTemplates,
    sendVoucherToDocAck,
    type DocAckSendResult,
    type DocAckTemplate,
  } from '../data/docack.service'
  import { VouchersStatusOptions, type VoucherExpanded } from '../types/finance.types'
  import { formatINR } from '../utils/money'

  interface Props {
    open: boolean
    voucher: VoucherExpanded | null
    currentUserId?: string
    onclose: () => void
    onsent?: (result: DocAckSendResult) => void
  }

  let { open, voucher, currentUserId = '', onclose, onsent }: Props = $props()

  const titleId = $props.id()

  let templates = $state<DocAckTemplate[]>([])
  let loadingTemplates = $state(false)
  let loadError = $state('')
  let selectedTemplateId = $state('')
  let sending = $state(false)
  let sendError = $state('')
  let result = $state<DocAckSendResult | null>(null)

  const selectedTemplate = $derived(
    templates.find((t) => (t.template_id || t.id) === selectedTemplateId) ?? null
  )
  const isPosted = $derived(voucher?.status === VouchersStatusOptions.posted)

  async function fetchTemplates() {
    loadingTemplates = true
    loadError = ''
    try {
      templates = await listDocAckTemplates()
      if (templates.length > 0 && !selectedTemplateId) {
        selectedTemplateId = templates[0].template_id || templates[0].id
      }
    } catch (err) {
      loadError = err instanceof Error ? err.message : 'Unable to load Doc-Ack templates.'
    } finally {
      loadingTemplates = false
    }
  }

  $effect(() => {
    if (open) {
      sendError = ''
      result = null
      selectedTemplateId = ''
      fetchTemplates()
    }
  })

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && open && !sending) {
      onclose()
    }
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault()
    if (!voucher || !isPosted || !selectedTemplateId || sending) return

    sending = true
    sendError = ''
    try {
      const res = await sendVoucherToDocAck(voucher.id, selectedTemplateId, {
        currentUserId,
        templateName: selectedTemplate?.name,
      })
      result = res
      toast.success('Voucher PDF sent to Doc-Ack')
      onsent?.(res)
    } catch (err) {
      sendError = err instanceof Error ? err.message : 'Failed to send voucher PDF to Doc-Ack.'
    } finally {
      sending = false
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open && voucher}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-aspada-navy/55 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    aria-labelledby={titleId}
  >
    <div
      class="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-5"
    >
      <div class="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
        <div class="flex items-center gap-2.5">
          <div
            class="w-9 h-9 rounded-xl bg-aspada-navy/10 text-aspada-navy flex items-center justify-center shrink-0"
          >
            <span class="i-lucide-send text-lg" aria-hidden="true"></span>
          </div>
          <div>
            <h2 id={titleId} class="text-lg font-bold text-aspada-navy">Send Voucher to Doc-Ack</h2>
            <p class="text-xs text-aspada-steel">
              Bind a signature/acknowledgement template to the generated voucher PDF.
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close"
          disabled={sending}
          onclick={onclose}
          class="p-1.5 rounded-lg text-aspada-steel hover:bg-slate-100 cursor-pointer"
        >
          <span class="i-lucide-x text-lg block" aria-hidden="true"></span>
        </button>
      </div>

      <!-- Voucher Summary -->
      <div class="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs space-y-1">
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono font-bold text-aspada-navy">
            {voucher.voucherNo || voucher.id.slice(0, 8).toUpperCase()}
          </span>
          <span class="font-mono font-bold text-aspada-navy">
            {formatINR(voucher.totalAmountMinor ?? 0)}
          </span>
        </div>
        <p class="text-aspada-steel">
          Party: <span class="font-semibold text-aspada-navy">{voucher.partyName}</span>
        </p>
      </div>

      {#if !isPosted}
        <div class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          Only <strong>posted</strong> vouchers can be sent to Doc-Ack. Post this voucher first.
        </div>
      {:else if result}
        <div class="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 space-y-2 text-xs">
          <div class="flex items-center gap-2 text-emerald-800 font-bold text-sm">
            <span class="i-lucide-check-circle-2 text-base" aria-hidden="true"></span>
            <span>Sent to Doc-Ack</span>
          </div>
          <p class="text-emerald-900">
            File <span class="font-mono font-semibold">{result.filename}</span> was bound to
            template
            <span class="font-semibold">
              {result.template_name || selectedTemplate?.name || result.template_id}
            </span>.
          </p>
          <p class="text-emerald-800 font-mono">Document ID: {result.document_id}</p>
        </div>

        <div class="flex items-center justify-end gap-2 pt-1">
          {#if result.docAckUrl}
            <a
              href={result.docAckUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50"
            >
              <span>Open Doc-Ack</span>
              <span class="i-lucide-external-link text-xs" aria-hidden="true"></span>
            </a>
          {/if}
          <button
            type="button"
            onclick={onclose}
            class="px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs font-bold hover:bg-aspada-steel cursor-pointer"
          >
            Done
          </button>
        </div>
      {:else}
        <form onsubmit={handleSubmit} class="space-y-4">
          {#if loadingTemplates}
            <div class="space-y-2 animate-pulse" aria-busy="true">
              <div class="h-3 w-32 rounded bg-slate-200"></div>
              <div class="h-11 w-full rounded-xl bg-slate-100"></div>
            </div>
          {:else if loadError}
            <div
              class="rounded-xl border border-rose-200 bg-rose-50 p-3 flex items-center justify-between gap-2 text-xs text-rose-800"
              role="alert"
            >
              <span>{loadError}</span>
              <button
                type="button"
                onclick={fetchTemplates}
                class="font-bold underline shrink-0 cursor-pointer"
              >
                Retry
              </button>
            </div>
          {:else if templates.length === 0}
            <div
              class="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-aspada-steel"
            >
              No templates found in Doc-Ack. Create a template in Doc-Ack first.
            </div>
          {:else}
            <div class="space-y-1.5">
              <label
                for="{titleId}-tpl"
                class="block text-xs font-bold uppercase tracking-wide text-aspada-steel"
              >
                Select Doc-Ack Template <span class="text-rose-600">*</span>
              </label>
              <!-- Uses non-native appearance: base-select styling from global.css -->
              <select
                id="{titleId}-tpl"
                bind:value={selectedTemplateId}
                required
                disabled={sending}
                class="w-full"
              >
                <button>
                  <selectedcontent></selectedcontent>
                </button>
                {#each templates as tpl (tpl.template_id || tpl.id)}
                  {@const value = tpl.template_id || tpl.id}
                  <option {value}>
                    {tpl.name}
                    {#if typeof tpl.field_count === 'number'}
                      ({tpl.field_count} {tpl.field_count === 1 ? 'field' : 'fields'})
                    {/if}
                  </option>
                {/each}
              </select>

              {#if selectedTemplate?.roles && selectedTemplate.roles.length > 0}
                <p class="text-[11px] text-aspada-steel pt-1">
                  Required roles: <span class="font-semibold text-aspada-navy">
                    {selectedTemplate.roles.join(', ')}
                  </span>
                </p>
              {/if}
            </div>
          {/if}

          {#if sendError}
            <p
              class="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
              role="alert"
            >
              {sendError}
            </p>
          {/if}

          <div class="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={sending}
              onclick={onclose}
              class="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-aspada-steel hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending || loadingTemplates || !selectedTemplateId}
              class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs font-bold hover:bg-aspada-steel disabled:opacity-50 cursor-pointer"
            >
              {#if sending}
                <span class="i-lucide-loader-2 animate-spin text-sm" aria-hidden="true"></span>
              {:else}
                <span class="i-lucide-send text-sm" aria-hidden="true"></span>
              {/if}
              {sending ? 'Sending...' : 'Send PDF to Doc-Ack'}
            </button>
          </div>
        </form>
      {/if}
    </div>
  </div>
{/if}
