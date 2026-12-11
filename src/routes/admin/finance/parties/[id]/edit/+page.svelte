<script lang="ts">
  import { goto } from '$app/navigation'
  import { page } from '$app/state'
  import { onMount } from 'svelte'
  import { LoadingSkeleton, PartyForm, type PartyExpanded } from '$features/finance'
  import { getPartyById } from '$features/finance/data/parties.service'

  const partyId = $derived(page.params.id ?? '')

  let loading = $state(true)
  let error = $state('')
  let party = $state<PartyExpanded | null>(null)

  onMount(async () => {
    if (!partyId) return
    loading = true
    error = ''
    try {
      party = await getPartyById(partyId)
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to load party'
    } finally {
      loading = false
    }
  })
</script>

<div class="max-w-3xl space-y-4">
  <a
    href="/admin/finance/parties/{partyId}"
    class="inline-flex items-center gap-1.5 text-xs font-bold text-aspada-steel hover:text-aspada-navy"
  >
    <span class="i-lucide-arrow-left text-sm" aria-hidden="true"></span>
    Back to Party Details
  </a>

  {#if error}
    <div
      class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
      role="alert"
    >
      {error}
    </div>
  {:else if loading || !party}
    <LoadingSkeleton variant="detail" />
  {:else}
    <div class="bento-card p-6">
      <h2 class="text-xl font-extrabold text-aspada-navy mb-4">Edit Party: {party.name}</h2>
      <PartyForm
        initial={party}
        onsaved={(saved) => goto(`/admin/finance/parties/${saved.id}`)}
        oncancel={() => goto(`/admin/finance/parties/${partyId}`)}
      />
    </div>
  {/if}
</div>
