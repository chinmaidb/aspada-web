<script lang="ts">
  import { page } from '$app/state'
  import { onMount } from 'svelte'
  import {
    LoadingSkeleton,
    VoucherForm,
    VouchersStatusOptions,
    type VoucherDetailBundle,
  } from '$features/finance'
  import { getVoucherById } from '$features/finance/data/vouchers.service'

  const voucherId = $derived(page.params.id ?? '')

  let loading = $state(true)
  let error = $state('')
  let bundle = $state<VoucherDetailBundle | null>(null)

  onMount(async () => {
    if (!voucherId) return
    loading = true
    error = ''
    try {
      bundle = await getVoucherById(voucherId)
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to load voucher'
    } finally {
      loading = false
    }
  })
</script>

{#if error}
  <div class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
    {error}
  </div>
{:else if loading || !bundle}
  <LoadingSkeleton variant="detail" />
{:else if bundle.voucher.status !== VouchersStatusOptions.draft}
  <div class="rounded-2xl border border-amber-200 bg-amber-50 p-6 space-y-3">
    <h2 class="text-lg font-bold text-amber-900">Voucher Cannot Be Edited</h2>
    <p class="text-sm text-amber-800">
      This voucher is <span class="font-bold uppercase">{bundle.voucher.status}</span>. Only draft
      vouchers can be edited.
    </p>
    <a
      href="/admin/finance/vouchers/{bundle.voucher.id}"
      class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs font-bold"
    >
      View Read-Only Voucher
    </a>
  </div>
{:else}
  <VoucherForm
    voucherType={bundle.voucher.voucherType}
    initialVoucher={bundle.voucher}
    initialItems={bundle.items}
  />
{/if}
