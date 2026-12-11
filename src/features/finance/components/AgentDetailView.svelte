<script lang="ts">
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import { getAgentById, toggleAgentActive } from '../data/agents.service'
  import { AgentsRoleOptions, type AgentExpanded } from '../types/finance.types'
  import { formatFinanceDateTime } from '../utils/financial-year'
  import { AGENT_ROLE_META } from '../utils/voucher-constants'
  import LoadingSkeleton from './LoadingSkeleton.svelte'

  interface Props {
    agentId: string
  }

  let { agentId }: Props = $props()

  let loading = $state(true)
  let error = $state('')
  let agent = $state<AgentExpanded | null>(null)

  async function loadAgent() {
    loading = true
    error = ''
    try {
      agent = await getAgentById(agentId)
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to load agent profile'
    } finally {
      loading = false
    }
  }

  async function handleToggle() {
    if (!agent) return
    const next = agent.isActive === false
    try {
      agent = await toggleAgentActive(agent.id, next)
      toast.success(next ? 'Agent activated' : 'Agent deactivated')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update status')
    }
  }

  onMount(loadAgent)
</script>

{#if error}
  <div class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
    {error}
  </div>
{:else if loading || !agent}
  <LoadingSkeleton variant="detail" />
{:else}
  {@const linked = agent.expand?.staffUser}
  {@const roleMeta = agent.role
    ? AGENT_ROLE_META[agent.role]
    : AGENT_ROLE_META[AgentsRoleOptions.Agent]}
  {@const active = agent.isActive !== false}

  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <a
        href="/admin/agents"
        class="inline-flex items-center gap-1.5 text-xs font-bold text-aspada-steel hover:text-aspada-navy"
      >
        <span class="i-lucide-arrow-left text-sm" aria-hidden="true"></span>
        Back to Agents
      </a>

      <div class="flex items-center gap-2">
        <button
          type="button"
          onclick={handleToggle}
          class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50 cursor-pointer"
        >
          {active ? 'Deactivate' : 'Activate'}
        </button>
        <a
          href="/admin/agents/{agent.id}/edit"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs font-bold hover:bg-aspada-steel"
        >
          <span class="i-lucide-pencil text-sm" aria-hidden="true"></span>
          Edit Agent
        </a>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <section class="bento-card p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-extrabold text-aspada-navy">
            {agent.displayName || 'Unnamed Agent'}
          </h2>
          <span
            class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold {active
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-slate-100 text-slate-700 border-slate-200'}"
          >
            {active ? 'Active' : 'Inactive'}
          </span>
        </div>

        <dl class="space-y-2.5 text-sm">
          <div>
            <dt class="text-[11px] font-bold uppercase text-aspada-steel">Operational Role</dt>
            <dd class="mt-0.5">
              <span
                class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold {roleMeta.badgeClass}"
              >
                {roleMeta.label}
              </span>
            </dd>
          </div>
          <div>
            <dt class="text-[11px] font-bold uppercase text-aspada-steel">Contact Phone</dt>
            <dd class="text-aspada-navy font-medium">{agent.contactPhone || '—'}</dd>
          </div>
          <div class="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
            <div>
              <dt class="font-bold text-aspada-steel">Created</dt>
              <dd class="text-aspada-navy">{formatFinanceDateTime(agent.created)}</dd>
            </div>
            <div>
              <dt class="font-bold text-aspada-steel">Updated</dt>
              <dd class="text-aspada-navy">{formatFinanceDateTime(agent.updated)}</dd>
            </div>
          </div>
        </dl>
      </section>

      <section class="bento-card p-6 space-y-4">
        <h3 class="text-sm font-bold uppercase tracking-wider text-aspada-steel">
          Linked Authentication Account
        </h3>
        <dl class="space-y-2.5 text-sm">
          <div>
            <dt class="text-[11px] font-bold uppercase text-aspada-steel">Account Name</dt>
            <dd class="text-aspada-navy font-semibold">{linked?.name || '—'}</dd>
          </div>
          <div>
            <dt class="text-[11px] font-bold uppercase text-aspada-steel">Email</dt>
            <dd class="text-aspada-navy">{linked?.email || '—'}</dd>
          </div>
          <div>
            <dt class="text-[11px] font-bold uppercase text-aspada-steel">Authentication Role</dt>
            <dd class="text-aspada-navy uppercase font-semibold">{linked?.role || 'staff'}</dd>
          </div>
        </dl>
        <p class="text-xs text-aspada-steel/85 pt-2 border-t border-slate-100">
          Authentication identity and account role are managed independently from this operational
          agent profile.
        </p>
      </section>
    </div>
  </div>
{/if}
