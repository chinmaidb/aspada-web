<script lang="ts">
  import { formatINR } from '../utils/money'

  interface Props {
    amountMinor: number | null | undefined
    type?: 'receipt' | 'payment'
    showSign?: boolean
    compact?: boolean
    class?: string
  }

  let {
    amountMinor,
    type,
    showSign = false,
    compact = false,
    class: className = '',
  }: Props = $props()

  const formatted = $derived(formatINR(amountMinor, { showSign, compact, type }))
  const toneClass = $derived(
    type === 'receipt'
      ? 'text-emerald-700'
      : type === 'payment'
        ? 'text-rose-700'
        : 'text-aspada-navy'
  )
</script>

<span class="font-mono tabular-nums font-semibold {toneClass} {className}">
  {formatted}
</span>
