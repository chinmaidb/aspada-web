<script lang="ts">
  interface Props {
    open: boolean
    title: string
    description: string
    confirmLabel?: string
    cancelLabel?: string
    tone?: 'primary' | 'danger'
    requireReason?: boolean
    reasonLabel?: string
    reasonPlaceholder?: string
    busy?: boolean
    errorMessage?: string
    onconfirm: (reason: string) => void | Promise<void>
    oncancel: () => void
  }

  let {
    open,
    title,
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    tone = 'primary',
    requireReason = false,
    reasonLabel = 'Reason',
    reasonPlaceholder = 'Enter reason...',
    busy = false,
    errorMessage = '',
    onconfirm,
    oncancel,
  }: Props = $props()

  let reason = $state('')
  let localError = $state('')
  const dialogTitleId = $props.id()

  $effect(() => {
    if (open) {
      reason = ''
      localError = ''
    }
  })

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && open && !busy) {
      oncancel()
    }
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault()
    if (requireReason && reason.trim().length < 3) {
      localError = 'Please enter at least 3 characters.'
      return
    }
    localError = ''
    await onconfirm(reason.trim())
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-aspada-navy/55 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    aria-labelledby={dialogTitleId}
  >
    <div
      class="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4"
    >
      <div class="flex items-start gap-3">
        <div
          class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 {tone === 'danger'
            ? 'bg-rose-50 text-rose-600'
            : 'bg-aspada-navy/10 text-aspada-navy'}"
        >
          <span
            class="{tone === 'danger'
              ? 'i-lucide-alert-triangle'
              : 'i-lucide-shield-check'} text-xl"
            aria-hidden="true"
          ></span>
        </div>
        <div class="min-w-0 flex-1">
          <h2 id={dialogTitleId} class="text-lg font-bold text-aspada-navy">{title}</h2>
          <p class="mt-1 text-sm text-aspada-steel/90 leading-relaxed">{description}</p>
        </div>
      </div>

      <form onsubmit={handleSubmit} class="space-y-4">
        {#if requireReason}
          <div>
            <label
              for="{dialogTitleId}-reason"
              class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
            >
              {reasonLabel} <span class="text-rose-600">*</span>
            </label>
            <textarea
              id="{dialogTitleId}-reason"
              bind:value={reason}
              rows="3"
              required
              disabled={busy}
              placeholder={reasonPlaceholder}
              class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-aspada-navy focus:border-aspada-navy focus:outline-none"
            ></textarea>
          </div>
        {/if}

        {#if localError || errorMessage}
          <p
            class="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2"
            role="alert"
          >
            {localError || errorMessage}
          </p>
        {/if}

        <div class="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={busy}
            onclick={oncancel}
            class="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-aspada-steel hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            disabled={busy}
            class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-colors disabled:opacity-60 cursor-pointer {tone ===
            'danger'
              ? 'bg-rose-600 hover:bg-rose-700'
              : 'bg-aspada-navy hover:bg-aspada-steel'}"
          >
            {#if busy}
              <span class="i-lucide-loader-2 animate-spin text-sm" aria-hidden="true"></span>
            {/if}
            {confirmLabel}
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}
