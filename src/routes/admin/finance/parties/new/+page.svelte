<script lang="ts">
  import { goto } from '$app/navigation'
  import { PartyForm } from '$features/finance'
</script>

<div class="max-w-3xl space-y-4">
  <a
    href="/admin/finance/parties"
    class="inline-flex items-center gap-1.5 text-xs font-bold text-aspada-steel hover:text-aspada-navy"
  >
    <span class="i-lucide-arrow-left text-sm" aria-hidden="true"></span>
    Back to Parties
  </a>
  <div class="bento-card p-6">
    <h2 class="text-xl font-extrabold text-aspada-navy mb-4">Create Party</h2>
    <PartyForm
      onsaved={(party) => goto(`/admin/finance/parties/${party.id}`)}
      oncancel={() => goto('/admin/finance/parties')}
    />
  </div>
</div>
