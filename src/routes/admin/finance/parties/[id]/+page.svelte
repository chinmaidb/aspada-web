<script lang="ts">
  import { page } from '$app/state'
  import { loadPartyDetailView } from '$features/finance/lazy'
  import { LazyLoad } from '$features/shared'

  const partyId = $derived(page.params.id ?? '')
</script>

{#if partyId}
  <LazyLoad loader={loadPartyDetailView} mode="immediate" props={{ partyId }} minHeight="360px" />
{/if}
