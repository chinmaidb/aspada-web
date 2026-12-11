<script lang="ts">
  import { page } from '$app/state'
  import { loadAgentDetailView } from '$features/finance/lazy'
  import { LazyLoad } from '$features/shared'

  const agentId = $derived(page.params.id ?? '')
</script>

{#if agentId}
  <LazyLoad loader={loadAgentDetailView} mode="immediate" props={{ agentId }} minHeight="320px" />
{/if}
