<script lang="ts">
  import { loadAgentForm } from '$features/finance/lazy'
  import { LazyLoad } from '$features/shared'
</script>

<div class="max-w-3xl space-y-4">
  <a
    href="/admin/agents"
    class="inline-flex items-center gap-1.5 text-xs font-bold text-aspada-steel hover:text-aspada-navy"
  >
    <span class="i-lucide-arrow-left text-sm" aria-hidden="true"></span>
    Back to Agents
  </a>
  <LazyLoad loader={loadAgentForm} mode="immediate" minHeight="360px" />
</div>
