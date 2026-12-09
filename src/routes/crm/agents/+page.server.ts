import type { PageServerLoad } from './$types'
import { createPB } from '$lib/pb'
import { Collections, LeadsStatusOptions } from '$types/pocketbase-types'

export const load: PageServerLoad = async ({ locals }) => {
  const pb = createPB()
  if (locals.token) {
    pb.authStore.save(locals.token, (locals.user as never) ?? null)
  }

  const [agents, leads, activities] = await Promise.all([
    pb.collection(Collections.Agents).getFullList({ sort: '-created' }),
    pb.collection(Collections.Leads).getFullList(),
    pb.collection(Collections.LeadActivities).getFullList({ expand: 'createdBy' }),
  ])

  const agentPerformance = agents
    .map((agent) => {
      const agentLeads = leads.filter((l) => l.assignedAgent === agent.id)
      const agentActivities = activities.filter((a) => a.createdBy === agent.id)

      return {
        ...agent,
        totalLeads: agentLeads.length,
        newLeads: agentLeads.filter((l) => l.status === LeadsStatusOptions.New).length,
        qualifiedLeads: agentLeads.filter((l) => l.status === LeadsStatusOptions.Qualified).length,
        closedLeads: agentLeads.filter((l) => l.status === LeadsStatusOptions.Closed).length,
        lostLeads: agentLeads.filter((l) => l.status === LeadsStatusOptions.Lost).length,
        totalActivities: agentActivities.length,
        completedActivities: agentActivities.filter((a) => a.completedAt).length,
        conversionRate:
          agentLeads.length > 0
            ? (
                (agentLeads.filter((l) => l.status === LeadsStatusOptions.Closed).length /
                  agentLeads.length) *
                100
              ).toFixed(1)
            : '0',
        totalValue: agentLeads.reduce((sum, l) => sum + (l.budgetMax || 0), 0),
      }
    })
    .sort((a, b) => b.totalLeads - a.totalLeads)

  return {
    agentsCount: agents.length,
    activeAgentsCount: agents.filter((a) => a.isActive).length,
    totalLeadsCount: leads.length,
    closedDealsCount: leads.filter((l) => l.status === LeadsStatusOptions.Closed).length,
    totalActivitiesCount: activities.length,
    sortedAgents: agentPerformance,
  }
}
