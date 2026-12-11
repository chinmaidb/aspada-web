<script lang="ts">
  import { VouchersVoucherTypeOptions } from '../types/finance.types'
  import { VOUCHER_TYPE_META } from '../utils/voucher-constants'

  interface Props {
    voucherType: VouchersVoucherTypeOptions | string
    size?: 'sm' | 'md'
  }

  let { voucherType, size = 'sm' }: Props = $props()

  const meta = $derived(
    VOUCHER_TYPE_META[voucherType as VouchersVoucherTypeOptions] ?? {
      label: String(voucherType),
      partyLabel: 'Party',
      icon: 'i-lucide-receipt',
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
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
