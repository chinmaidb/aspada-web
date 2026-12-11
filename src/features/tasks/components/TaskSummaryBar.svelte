<script lang="ts">
  import type { TaskSummaryCounts } from '../types/task.types'

  interface Props {
    summary: TaskSummaryCounts
    loading?: boolean
    onSelectFilter?: (preset: 'active' | 'overdue' | 'due_soon' | 'locked' | 'done') => void
  }

  let { summary, loading = false, onSelectFilter }: Props = $props()

  const cards = $derived([
    {
      key: 'active' as const,
      label: 'Active Assigned',
      value: summary.active,
      icon: 'i-lucide-list-checks',
      tone: 'text-aspada-navy bg-aspada-silver/30 border-aspada-steel/15',
    },
    {
      key: 'overdue' as const,
      label: 'Overdue',
      value: summary.overdue,
      icon: 'i-lucide-alert-triangle',
      tone: 'text-red-700 bg-red-50 border-red-200',
    },
    {
      key: 'due_soon' as const,
      label: 'Due Soon (48h)',
      value: summary.dueSoon,
      icon: 'i-lucide-clock',
      tone: 'text-amber-800 bg-amber-50 border-amber-200',
    },
    {
      key: 'locked' as const,
      label: 'Locked',
      value: summary.locked,
      icon: 'i-lucide-lock',
      tone: 'text-rose-800 bg-rose-50 border-rose-200',
    },
    {
      key: 'done' as const,
      label: 'Completed',
      value: summary.done,
      icon: 'i-lucide-check-circle-2',
      tone: 'text-emerald-800 bg-emerald-50 border-emerald-200',
    },
  ])
</script>

<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3" aria-label="Task summary">
  {#each cards as card (card.key)}
    <button
      type="button"
      onclick={() => onSelectFilter?.(card.key)}
      class="text-left p-4 rounded-2xl border bg-white hover:shadow-md transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aspada-gold {card.tone}"
    >
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-bold uppercase tracking-wider opacity-80">{card.label}</span>
        <span class="{card.icon} text-base shrink-0" aria-hidden="true"></span>
      </div>
      <div class="mt-2 text-2xl font-extrabold tracking-tight">
        {#if loading}
          <span class="inline-block h-7 w-10 rounded bg-current/15 animate-pulse"></span>
        {:else}
          {card.value}
        {/if}
      </div>
    </button>
  {/each}
</div>
