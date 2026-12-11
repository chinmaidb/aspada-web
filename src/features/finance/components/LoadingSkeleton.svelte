<script lang="ts">
  interface Props {
    rows?: number
    variant?: 'table' | 'cards' | 'detail'
  }

  let { rows = 5, variant = 'table' }: Props = $props()
</script>

{#if variant === 'cards'}
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse" aria-busy="true">
    {#each Array(rows) as _, i (i)}
      <div class="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <div class="h-3 w-24 rounded bg-slate-200"></div>
        <div class="h-7 w-36 rounded bg-slate-200"></div>
        <div class="h-3 w-20 rounded bg-slate-100"></div>
      </div>
    {/each}
  </div>
{:else if variant === 'detail'}
  <div
    class="rounded-2xl border border-slate-200 bg-white p-6 space-y-6 animate-pulse"
    aria-busy="true"
  >
    <div class="flex justify-between items-start gap-4">
      <div class="space-y-2">
        <div class="h-4 w-32 rounded bg-slate-200"></div>
        <div class="h-8 w-56 rounded bg-slate-200"></div>
      </div>
      <div class="h-8 w-24 rounded-full bg-slate-200"></div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="h-16 rounded-xl bg-slate-100"></div>
      <div class="h-16 rounded-xl bg-slate-100"></div>
      <div class="h-16 rounded-xl bg-slate-100"></div>
    </div>
    <div class="h-40 rounded-xl bg-slate-100"></div>
  </div>
{:else}
  <div
    class="rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse"
    aria-busy="true"
  >
    <div class="h-11 bg-slate-100 border-b border-slate-200"></div>
    <div class="divide-y divide-slate-100">
      {#each Array(rows) as _, i (i)}
        <div class="px-4 py-3.5 flex items-center justify-between gap-4">
          <div class="h-4 w-28 rounded bg-slate-200"></div>
          <div class="h-4 w-40 rounded bg-slate-100"></div>
          <div class="h-4 w-24 rounded bg-slate-200"></div>
          <div class="h-5 w-16 rounded-full bg-slate-100"></div>
        </div>
      {/each}
    </div>
  </div>
{/if}
