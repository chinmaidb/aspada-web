<script lang="ts">
  interface Props {
    icon?: string
    title: string
    description: string
    actionLabel?: string
    actionHref?: string
    onaction?: () => void
  }

  let {
    icon = 'i-lucide-inbox',
    title,
    description,
    actionLabel,
    actionHref,
    onaction,
  }: Props = $props()
</script>

<div
  class="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-10 text-center space-y-3"
>
  <div
    class="w-12 h-12 rounded-2xl bg-aspada-silver/40 text-aspada-navy mx-auto flex items-center justify-center"
  >
    <span class="{icon} text-2xl" aria-hidden="true"></span>
  </div>
  <h3 class="text-lg font-bold text-aspada-navy">{title}</h3>
  <p class="text-sm text-aspada-steel max-w-md mx-auto">{description}</p>
  {#if actionLabel && actionHref}
    <div class="pt-2">
      <a
        href={actionHref}
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-navy text-white text-sm font-bold hover:bg-aspada-steel transition-colors"
      >
        <span class="i-lucide-plus text-base" aria-hidden="true"></span>
        {actionLabel}
      </a>
    </div>
  {:else if actionLabel && onaction}
    <div class="pt-2">
      <button
        type="button"
        onclick={onaction}
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-navy text-white text-sm font-bold hover:bg-aspada-steel transition-colors cursor-pointer"
      >
        <span class="i-lucide-plus text-base" aria-hidden="true"></span>
        {actionLabel}
      </button>
    </div>
  {/if}
</div>
