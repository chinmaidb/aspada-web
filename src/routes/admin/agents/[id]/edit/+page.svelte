<script lang="ts">
  import { page } from '$app/state'
  import { onMount } from 'svelte'
  import { AgentForm, LoadingSkeleton, type AgentExpanded } from '$features/finance'
  import { getAgentById } from '$features/finance/data/agents.service'

  const agentId = $derived(page.params.id ?? '')

  let loading = $state(true)
  let error = $state('')
  let agent = $state<AgentExpanded | null>(null)

  onMount(async () => {
    if (!agentId) return
    loading = true
    error = ''
    try {
      agent = await getAgentById(agentId)
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to load agent profile'
    } finally {
      loading = false
    }
  })
</script>

<div class="max-w-3xl space-y-4">
  <a
    href="/admin/agents/{agentId}"
    class="inline-flex items-center gap-1.5 text-xs font-bold text-aspada-steel hover:text-aspada-navy"
  >
    <span class="i-lucide-arrow-left text-sm" aria-hidden="true"></span>
    Back to Agent Profile
  </a>

  {#if error}
    <div
      class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
      role="alert"
    >
      {error}
    </div>
  {:else if loading || !agent}
    <LoadingSkeleton variant="detail" />
  {:else}
    <AgentForm initial={agent} />
  {/if}
</div>
