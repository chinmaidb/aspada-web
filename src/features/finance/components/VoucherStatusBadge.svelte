<script lang="ts">
  import { VouchersStatusOptions } from '../types/finance.types'
  import { VOUCHER_STATUS_META } from '../utils/voucher-constants'

  interface Props {
    status: VouchersStatusOptions | string
    size?: 'sm' | 'md'
  }

  let { status, size = 'sm' }: Props = $props()

  const meta = $derived(
    VOUCHER_STATUS_META[status as VouchersStatusOptions] ?? {
      label: String(status),
      icon: 'i-lucide-circle-help',
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
      barClass: 'bg-slate-400',
    }
  )
</script>

<span
  class="inline-flex items-center gap-1.5 rounded-full border font-semibold {meta.badgeClass} {size ===
  'md'
    ? 'px-3 py-1 text-xs'
    : 'px-2.5 py-0.5 text-[11px]'}"
>
  <span class="{meta.icon} text-xs shrink-0" aria-hidden="true"></span>
  <span>{meta.label}</span>
</span>
