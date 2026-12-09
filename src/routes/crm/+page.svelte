<script lang="ts">
  import TaskReminder from '$components/crm/TaskReminder.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  function getStatusColor(status: string) {
    switch (status) {
      case 'New':
        return 'bg-blue-100 text-blue-700'
      case 'Contacted':
        return 'bg-purple-100 text-purple-700'
      case 'Qualified':
        return 'bg-green-100 text-green-700'
      case 'Site Visit':
        return 'bg-cyan-100 text-cyan-700'
      case 'Negotiation':
        return 'bg-yellow-100 text-yellow-700'
      case 'Closed':
        return 'bg-emerald-100 text-emerald-700'
      case 'Lost':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }
</script>

<svelte:head>
  <title>CRM Dashboard</title>
</svelte:head>

<div class="space-y-6">
  <header class="flex items-center justify-between">
    <div>
      <h1 class="text-4xl font-extrabold text-aspada-navy tracking-tight">CRM Dashboard</h1>
      <p class="text-aspada-steel mt-2">Overview of your sales pipeline and team performance</p>
    </div>
    <div class="flex gap-3">
      <a
        href="/crm/pipeline"
        class="px-6 py-3 bg-white border-2 border-aspada-steel/20 text-aspada-navy font-bold rounded-xl hover:border-aspada-gold transition"
      >
        Pipeline View
      </a>
      <a
        href="/crm/admin"
        class="px-6 py-3 bg-aspada-gold text-aspada-navy font-bold rounded-xl hover:bg-aspada-gold/90 transition shadow-lg"
      >
        Manage CRM
      </a>
    </div>
  </header>

  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    <div
      class="bg-gradient-to-br from-aspada-navy to-aspada-steel rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition"
    >
      <div class="flex items-center justify-between">
        <div>
          <p class="text-aspada-cream/70 text-sm font-medium">Total Leads</p>
          <p class="text-4xl font-bold mt-2">{data.stats.totalLeads}</p>
          <p class="text-aspada-cream/50 text-xs mt-2">{data.conversionRate}% conversion rate</p>
        </div>
        <div class="text-aspada-gold text-5xl opacity-20">
          <span class="i-lucide-chart-area"></span>
        </div>
      </div>
    </div>

    <div
      class="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition"
    >
      <div class="flex items-center justify-between">
        <div>
          <p class="text-white/70 text-sm font-medium">New Leads</p>
          <p class="text-4xl font-bold mt-2">{data.stats.newLeads}</p>
          <p class="text-white/50 text-xs mt-2">Awaiting contact</p>
        </div>
        <div class="text-white text-5xl opacity-20">
          <span class="i-lucide-square-plus"></span>
        </div>
      </div>
    </div>

    <div
      class="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition"
    >
      <div class="flex items-center justify-between">
        <div>
          <p class="text-white/70 text-sm font-medium">Qualified</p>
          <p class="text-4xl font-bold mt-2">{data.stats.qualifiedLeads}</p>
          <p class="text-white/50 text-xs mt-2">Ready for negotiation</p>
        </div>
        <div class="text-white text-5xl opacity-20">
          <span class="i-lucide-check-circle-2"></span>
        </div>
      </div>
    </div>

    <div
      class="bg-gradient-to-br from-aspada-gold to-yellow-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition"
    >
      <div class="flex items-center justify-between">
        <div>
          <p class="text-white/70 text-sm font-medium">Closed Deals</p>
          <p class="text-4xl font-bold mt-2">{data.stats.closedLeads}</p>
          <p class="text-white/50 text-xs mt-2">Successfully converted</p>
        </div>
        <div class="text-white text-5xl opacity-20">
          <span class="i-lucide-trophy"></span>
        </div>
      </div>
    </div>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
    <div
      class="bg-white rounded-2xl p-6 border-2 border-aspada-steel/10 hover:border-aspada-gold/30 transition"
    >
      <div class="flex items-center gap-4">
        <div class="bg-purple-500/10 p-4 rounded-xl">
          <span class="text-3xl i-lucide-hat-glasses"></span>
        </div>
        <div>
          <p class="text-aspada-steel text-sm">Active Agents</p>
          <p class="text-3xl font-bold text-aspada-navy">{data.stats.activeAgents}</p>
        </div>
      </div>
    </div>

    <div
      class="bg-white rounded-2xl p-6 border-2 border-aspada-steel/10 hover:border-aspada-gold/30 transition"
    >
      <div class="flex items-center gap-4">
        <div class="bg-blue-500/10 p-4 rounded-xl">
          <span class="text-3xl i-lucide-calendar-days"></span>
        </div>
        <div>
          <p class="text-aspada-steel text-sm">Today's Tasks</p>
          <p class="text-3xl font-bold text-aspada-navy">{data.todayActivitiesCount}</p>
        </div>
      </div>
    </div>

    <div
      class="bg-white rounded-2xl p-6 border-2 border-aspada-steel/10 hover:border-aspada-gold/30 transition"
    >
      <div class="flex items-center gap-4">
        <div class="bg-yellow-500/10 p-4 rounded-xl">
          <span class="text-3xl i-lucide-message-circle-more"></span>
        </div>
        <div>
          <p class="text-aspada-steel text-sm">In Negotiation</p>
          <p class="text-3xl font-bold text-aspada-navy">{data.stats.negotiationLeads}</p>
        </div>
      </div>
    </div>

    <div
      class="bg-white rounded-2xl p-6 border-2 border-aspada-steel/10 hover:border-aspada-gold/30 transition"
    >
      <div class="flex items-center gap-4">
        <div class="bg-red-500/10 p-4 rounded-xl">
          <span class="text-3xl i-lucide-message-circle-x"></span>
        </div>
        <div>
          <p class="text-aspada-steel text-sm">Lost Leads</p>
          <p class="text-3xl font-bold text-aspada-navy">{data.stats.lostLeads}</p>
        </div>
      </div>
    </div>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <div class="lg:col-span-1">
      <TaskReminder />
    </div>

    <div class="bg-white rounded-2xl p-6 border-2 border-aspada-steel/10 lg:col-span-1">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-xl font-bold text-aspada-navy font-display">Recent Leads</h3>
        <a href="/crm/admin" class="text-aspada-gold hover:text-aspada-navy text-sm font-bold transition">
          All →
        </a>
      </div>
      <div class="space-y-3">
        {#each data.recentLeads as lead (lead.id)}
          <div
            class="flex items-center justify-between p-4 bg-aspada-silver/10 rounded-xl hover:bg-aspada-silver/20 transition border border-transparent hover:border-aspada-gold/20"
          >
            <div class="flex-1 min-w-0">
              <p class="font-bold text-aspada-navy truncate">{lead.fullName}</p>
              <p class="text-[10px] text-aspada-steel uppercase font-bold tracking-tight">
                {lead.contactEmail || lead.contactNo}
              </p>
            </div>
            <span
              class="px-2 py-1 rounded text-[10px] font-black uppercase whitespace-nowrap {getStatusColor(
                lead.status || ''
              )}"
            >
              {lead.status}
            </span>
          </div>
        {/each}
        {#if data.recentLeads.length === 0}
          <p class="text-aspada-steel/50 text-center py-8">No recent leads</p>
        {/if}
      </div>
    </div>

    <div class="bg-white rounded-2xl p-6 border-2 border-aspada-steel/10 lg:col-span-1">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-xl font-bold text-aspada-navy font-display">Top Agents</h3>
        <a href="/crm/agents" class="text-aspada-gold hover:text-aspada-navy text-sm font-bold transition">
          All →
        </a>
      </div>
      <div class="space-y-3">
        {#each data.agentLeadCounts as { agent, leadCount }, index (agent.id)}
          <div
            class="flex items-center justify-between p-3 bg-aspada-silver/10 rounded-xl border border-transparent"
          >
            <div class="flex items-center gap-3 min-w-0">
              <div
                class="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center font-black text-xs text-white {index ===
                0
                  ? 'bg-yellow-500 shadow-lg shadow-yellow-500/20'
                  : index === 1
                    ? 'bg-gray-400'
                    : index === 2
                      ? 'bg-orange-600'
                      : 'bg-aspada-steel'}"
              >
                {index + 1}
              </div>
              <div class="min-w-0">
                <p class="font-bold text-aspada-navy text-sm truncate">
                  {agent.displayName || 'Agent'}
                </p>
                <p class="text-[10px] text-aspada-steel font-bold uppercase">{agent.role}</p>
              </div>
            </div>
            <div class="text-right">
              <p class="text-lg font-black text-aspada-navy">{leadCount}</p>
            </div>
          </div>
        {/each}
      </div>
    </div>
  </div>
</div>
