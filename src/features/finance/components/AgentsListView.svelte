<script lang="ts">
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import { listAgents, toggleAgentActive } from '../data/agents.service'
  import {
    AgentsRoleOptions,
    type AgentExpanded,
    type AgentFilterState,
  } from '../types/finance.types'
  import { formatFinanceDate } from '../utils/financial-year'
  import { AGENT_ROLE_META } from '../utils/voucher-constants'
  import EmptyState from './EmptyState.svelte'
  import LoadingSkeleton from './LoadingSkeleton.svelte'

  let loading = $state(true)
  let error = $state('')
  let agents = $state<AgentExpanded[]>([])
  let page = $state(1)
  let totalPages = $state(1)
  let totalItems = $state(0)
  const perPage = 25

  let filters = $state<AgentFilterState>({
    role: 'all',
    status: 'all',
    search: '',
  })

  let searchTimer: ReturnType<typeof setTimeout> | null = null

  async function fetchAgents(targetPage = 1) {
    loading = true
    error = ''
    try {
      const res = await listAgents(filters, targetPage, perPage)
      agents = res.items
      page = res.page
      totalPages = res.totalPages
      totalItems = res.totalItems
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to load agents'
    } finally {
      loading = false
    }
  }

  function handleSearchInput() {
    if (searchTimer) clearTimeout(searchTimer)
    searchTimer = setTimeout(() => fetchAgents(1), 250)
  }

  async function handleToggle(agent: AgentExpanded) {
    const next = agent.isActive === false
    try {
      const updated = await toggleAgentActive(agent.id, next)
      agents = agents.map((a) => (a.id === updated.id ? updated : a))
      toast.success(next ? 'Agent activated' : 'Agent deactivated')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update agent status')
    }
  }

  onMount(() => fetchAgents(1))
</script>

<div class="space-y-5">
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <p class="text-sm text-aspada-steel">
      <span class="font-bold text-aspada-navy">{totalItems}</span> operational agent profile(s)
    </p>
    <a
      href="/admin/agents/new"
      class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs sm:text-sm font-bold hover:bg-aspada-steel transition-colors self-start sm:self-auto"
    >
      <span class="i-lucide-user-plus text-base" aria-hidden="true"></span>
      New Agent Profile
    </a>
  </div>

  <!-- Filters -->
  <div class="bento-card p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
    <div class="relative sm:col-span-2">
      <span
        class="i-lucide-search absolute left-3 top-1/2 -translate-y-1/2 text-aspada-steel/70 text-sm"
        aria-hidden="true"
      ></span>
      <input
        type="search"
        aria-label="Search agents"
        bind:value={filters.search}
        oninput={handleSearchInput}
        placeholder="Search by display name, phone, or linked user..."
        class="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-aspada-navy focus:border-aspada-navy focus:outline-none"
      />
    </div>

    <select
      aria-label="Operational role"
      bind:value={filters.role}
      onchange={() => fetchAgents(1)}
      class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
    >
      <option value="all">All Roles</option>
      <option value={AgentsRoleOptions.Admin}>Admin</option>
      <option value={AgentsRoleOptions.Manager}>Manager</option>
      <option value={AgentsRoleOptions.Agent}>Agent</option>
    </select>

    <select
      aria-label="Active status"
      bind:value={filters.status}
      onchange={() => fetchAgents(1)}
      class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
    >
      <option value="all">All Statuses</option>
      <option value="active">Active</option>
      <option value="inactive">Inactive</option>
    </select>
  </div>

  {#if error}
    <div
      class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
      role="alert"
    >
      {error}
    </div>
  {:else if loading}
    <LoadingSkeleton variant="table" rows={5} />
  {:else if agents.length === 0}
    <EmptyState
      icon="i-lucide-badge-check"
      title="No operational agents found"
      description="Link an existing authentication user to create an operational agent profile."
      actionLabel="Create Agent Profile"
      actionHref="/admin/agents/new"
    />
  {:else}
    <div
      class="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs"
    >
      <table class="w-full text-left border-collapse text-sm">
        <thead>
          <tr
            class="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-aspada-steel"
          >
            <th class="py-3 px-4">Agent Display Name</th>
            <th class="py-3 px-3">Linked User Account</th>
            <th class="py-3 px-3">Contact Phone</th>
            <th class="py-3 px-3">Operational Role</th>
            <th class="py-3 px-3">Status</th>
            <th class="py-3 px-3">Created</th>
            <th class="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          {#each agents as a (a.id)}
            {@const linked = a.expand?.staffUser}
            {@const roleMeta = a.role
              ? AGENT_ROLE_META[a.role]
              : AGENT_ROLE_META[AgentsRoleOptions.Agent]}
            {@const active = a.isActive !== false}
            <tr class="hover:bg-aspada-silver/15 transition-colors">
              <td class="py-3 px-4 font-semibold text-aspada-navy">
                <a href="/admin/agents/{a.id}" class="hover:underline">
                  {a.displayName || 'Unnamed Agent'}
                </a>
              </td>
              <td class="py-3 px-3">
                <div class="text-xs font-medium text-aspada-navy">
                  {linked?.name || '—'}
                </div>
                <div class="text-[11px] text-aspada-steel">
                  {linked?.email || a.staffUser || '—'}
                  {#if linked?.role}
                    <span class="uppercase font-semibold">({linked.role})</span>
                  {/if}
                </div>
              </td>
              <td class="py-3 px-3 text-xs text-aspada-steel">{a.contactPhone || '—'}</td>
              <td class="py-3 px-3">
                <span
                  class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold {roleMeta.badgeClass}"
                >
                  {roleMeta.label}
                </span>
              </td>
              <td class="py-3 px-3">
                <span
                  class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold {active
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200'}"
                >
                  {active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td class="py-3 px-3 text-xs text-aspada-steel">{formatFinanceDate(a.created)}</td>
              <td class="py-3 px-4 text-right whitespace-nowrap">
                <div class="inline-flex items-center gap-1">
                  <a
                    href="/admin/agents/{a.id}"
                    title="View agent"
                    class="p-1.5 rounded-lg text-aspada-steel hover:bg-slate-100 hover:text-aspada-navy"
                  >
                    <span class="i-lucide-eye text-base block" aria-hidden="true"></span>
                  </a>
                  <a
                    href="/admin/agents/{a.id}/edit"
                    title="Edit agent"
                    class="p-1.5 rounded-lg text-aspada-steel hover:bg-slate-100 hover:text-aspada-navy"
                  >
                    <span class="i-lucide-pencil text-base block" aria-hidden="true"></span>
                  </a>
                  <button
                    type="button"
                    title={active ? 'Deactivate agent' : 'Activate agent'}
                    onclick={() => handleToggle(a)}
                    class="p-1.5 rounded-lg text-aspada-steel hover:bg-slate-100 hover:text-aspada-navy cursor-pointer"
                  >
                    <span
                      class="{active ? 'i-lucide-user-x' : 'i-lucide-user-check'} text-base block"
                      aria-hidden="true"
                    ></span>
                  </button>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <!-- Mobile Cards -->
    <div class="md:hidden space-y-3">
      {#each agents as a (a.id)}
        {@const linked = a.expand?.staffUser}
        {@const active = a.isActive !== false}
        <div class="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div>
              <a href="/admin/agents/{a.id}" class="font-bold text-aspada-navy hover:underline">
                {a.displayName || 'Unnamed Agent'}
              </a>
              <p class="text-xs text-aspada-steel">{linked?.email || a.staffUser}</p>
            </div>
            <span class="text-xs font-semibold text-aspada-navy">{a.role || 'Agent'}</span>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <span
              class={active ? 'text-emerald-700 font-semibold' : 'text-slate-500 font-semibold'}
            >
              {active ? 'Active' : 'Inactive'}
            </span>
            <div class="flex gap-2">
              <a
                href="/admin/agents/{a.id}"
                class="px-2.5 py-1 rounded-lg bg-slate-100 font-semibold text-aspada-navy"
              >
                View
              </a>
              <a
                href="/admin/agents/{a.id}/edit"
                class="px-2.5 py-1 rounded-lg bg-aspada-navy font-semibold text-white"
              >
                Edit
              </a>
            </div>
          </div>
        </div>
      {/each}
    </div>

    {#if totalPages > 1}
      <div class="flex items-center justify-between pt-2">
        <p class="text-xs text-aspada-steel">Page {page} of {totalPages}</p>
        <div class="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onclick={() => fetchAgents(page - 1)}
            class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onclick={() => fetchAgents(page + 1)}
            class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    {/if}
  {/if}
</div>
