import type { PageServerLoad } from './$types'
import { createPB } from '$lib/pb'
import { Collections, LeadsStatusOptions } from '$types/pocketbase-types'

export const load: PageServerLoad = async ({ locals }) => {
  const pb = createPB()
  if (locals.token) {
    pb.authStore.save(locals.token, (locals.user as never) ?? null)
  }

  const [leads, agents, activities] = await Promise.all([
    pb.collection(Collections.Leads).getFullList({
      expand: 'assignedAgent',
      sort: '-created',
    }),
    pb.collection(Collections.Agents).getFullList({
      filter: 'isActive = true',
    }),
    pb.collection(Collections.LeadActivities).getFullList({
      expand: 'lead',
      sort: 'scheduledAt',
    }),
  ])

  const stats = {
    totalLeads: leads.length,
    newLeads: leads.filter((l) => l.status === LeadsStatusOptions.New).length,
    contactedLeads: leads.filter((l) => l.status === LeadsStatusOptions.Contacted).length,
    qualifiedLeads: leads.filter((l) => l.status === LeadsStatusOptions.Qualified).length,
    negotiationLeads: leads.filter((l) => l.status === LeadsStatusOptions.Negotiation).length,
    closedLeads: leads.filter((l) => l.status === LeadsStatusOptions.Closed).length,
    lostLeads: leads.filter((l) => l.status === LeadsStatusOptions.Lost).length,
    activeAgents: agents.length,
  }

  const conversionRate =
    stats.totalLeads > 0 ? ((stats.closedLeads / stats.totalLeads) * 100).toFixed(1) : '0'

  const recentLeads = leads.slice(0, 5)

  const agentLeadCounts = agents
    .map((agent) => ({
      agent,
      leadCount: leads.filter((l) => l.assignedAgent === agent.id).length,
    }))
    .sort((a, b) => b.leadCount - a.leadCount)
    .slice(0, 5)

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const todayActivities = activities.filter((a) => {
    if (!a.scheduledAt) return false
    const schedDate = new Date(a.scheduledAt)
    return schedDate >= today && schedDate < tomorrow && !a.completedAt
  })

  return {
    stats,
    conversionRate,
    recentLeads,
    agentLeadCounts,
    todayActivitiesCount: todayActivities.length,
  }
}
