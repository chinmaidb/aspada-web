<script lang="ts">
  import { UsersRoleOptions } from '$types/pocketbase-types'
  import type { Snippet } from 'svelte'
  import type { LayoutData } from '../$types'

  let { data, children }: { data: LayoutData; children: Snippet } = $props()

  const isAdmin = $derived(data.user?.role === UsersRoleOptions.admin)
</script>

<svelte:head>
  <title>Operational Agents | Aspada Admin</title>
</svelte:head>

{#if !isAdmin}
  <section
    aria-label="Access denied"
    class="bg-white rounded-3xl border border-amber-200 p-10 text-center max-w-xl mx-auto my-8 space-y-3 shadow-sm"
  >
    <span class="i-lucide-shield-alert text-4xl text-amber-600 inline-block" aria-hidden="true"
    ></span>
    <h1 class="text-2xl font-bold text-aspada-navy">Administrator Access Required</h1>
    <p class="text-sm text-aspada-steel">
      Operational agent management is restricted to administrator accounts.
    </p>
    <a
      href="/admin"
      class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-navy text-white text-sm font-semibold hover:bg-aspada-steel transition-colors"
    >
      Back to Dashboard
    </a>
  </section>
{:else}
  <div class="space-y-6">
    <header class="border-b border-slate-200 pb-4">
      <p class="text-xs font-bold uppercase tracking-widest text-aspada-steel/70">Administration</p>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-aspada-navy tracking-tight">
        Operational Agents
      </h1>
      <p class="text-sm text-aspada-steel mt-1">
        Associate existing authentication user accounts with operational business profiles.
      </p>
    </header>

    {@render children()}
  </div>
{/if}
