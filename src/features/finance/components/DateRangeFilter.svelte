<script lang="ts">
  interface Props {
    dateFrom: string
    dateTo: string
    onchange: (from: string, to: string) => void
  }

  let { dateFrom = $bindable(''), dateTo = $bindable(''), onchange }: Props = $props()
  const idPrefix = $props.id()

  function handleFrom(e: Event) {
    dateFrom = (e.currentTarget as HTMLInputElement).value
    onchange(dateFrom, dateTo)
  }

  function handleTo(e: Event) {
    dateTo = (e.currentTarget as HTMLInputElement).value
    onchange(dateFrom, dateTo)
  }
</script>

<div class="flex flex-wrap items-center gap-2">
  <div class="flex items-center gap-1.5">
    <label for="{idPrefix}-from" class="text-xs font-semibold text-aspada-steel">From</label>
    <input
      id="{idPrefix}-from"
      type="date"
      value={dateFrom}
      oninput={handleFrom}
      class="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-aspada-navy focus:border-aspada-navy focus:outline-none"
    />
  </div>
  <div class="flex items-center gap-1.5">
    <label for="{idPrefix}-to" class="text-xs font-semibold text-aspada-steel">To</label>
    <input
      id="{idPrefix}-to"
      type="date"
      value={dateTo}
      oninput={handleTo}
      class="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-aspada-navy focus:border-aspada-navy focus:outline-none"
    />
  </div>
</div>
