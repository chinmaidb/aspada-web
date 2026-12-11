import pb from '$lib/pb'
import { Collections, type TypedPocketBase, type UsersResponse } from '$types/pocketbase-types'
import {
  FinanceServiceError,
  type AgentExpanded,
  type AgentFilterState,
  type AgentPayload,
  type PaginatedResult,
  type UserDirectoryItem,
} from '../types/finance.types'
import { classifyFinanceError } from './errors'

function buildAgentFilter(client: TypedPocketBase, filters: Partial<AgentFilterState>): string {
  const parts: string[] = []
  const params: Record<string, unknown> = {}

  if (filters.role && filters.role !== 'all') {
    parts.push('role = {:role}')
    params.role = filters.role
  }

  if (filters.status === 'active') {
    parts.push('isActive = true')
  } else if (filters.status === 'inactive') {
    parts.push('isActive = false')
  }

  const q = filters.search?.trim()
  if (q) {
    parts.push(
      '(displayName ~ {:q} || contactPhone ~ {:q} || staffUser.name ~ {:q} || staffUser.email ~ {:q})'
    )
    params.q = q
  }

  if (parts.length === 0) return ''
  return client.filter(parts.join(' && '), params)
}

export async function listAgents(
  filters: Partial<AgentFilterState> = {},
  page = 1,
  perPage = 25,
  client: TypedPocketBase = pb
): Promise<PaginatedResult<AgentExpanded>> {
  try {
    const filter = buildAgentFilter(client, filters)
    const res = await client.collection(Collections.Agents).getList<AgentExpanded>(page, perPage, {
      filter,
      sort: 'displayName,created',
      expand: 'staffUser',
    })
    return {
      items: res.items,
      page: res.page,
      perPage: res.perPage,
      totalItems: res.totalItems,
      totalPages: res.totalPages,
    }
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to load agents')
  }
}

export async function getAgentById(
  id: string,
  client: TypedPocketBase = pb
): Promise<AgentExpanded> {
  try {
    return await client.collection(Collections.Agents).getOne<AgentExpanded>(id, {
      expand: 'staffUser',
    })
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to load agent profile')
  }
}

export async function listUsersWithAgentLinks(
  client: TypedPocketBase = pb
): Promise<UserDirectoryItem[]> {
  try {
    const [usersRes, agentsRes] = await Promise.all([
      client.collection(Collections.Users).getList<UsersResponse>(1, 300, {
        sort: 'name,email',
        fields: 'id,name,email,role,verified',
      }),
      client.collection(Collections.Agents).getList<AgentExpanded>(1, 300, {
        fields: 'id,staffUser,displayName',
      }),
    ])

    const agentByUserId = new Map<string, { id: string; displayName: string }>()
    for (const ag of agentsRes.items) {
      if (ag.staffUser) {
        agentByUserId.set(ag.staffUser, {
          id: ag.id,
          displayName: ag.displayName || 'Unnamed Agent',
        })
      }
    }

    return usersRes.items.map((u) => {
      const linked = agentByUserId.get(u.id)
      return {
        id: u.id,
        name: u.name || u.email || `User ${u.id.slice(0, 6)}`,
        email: u.email,
        role: u.role,
        verified: u.verified,
        linkedAgentId: linked?.id,
        linkedAgentName: linked?.displayName,
      }
    })
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to load user accounts')
  }
}

export async function createAgent(
  payload: AgentPayload,
  client: TypedPocketBase = pb
): Promise<AgentExpanded> {
  try {
    // Enforce 1-to-1 user -> agent relationship before creation
    const existing = await client.collection(Collections.Agents).getList(1, 1, {
      filter: client.filter('staffUser = {:uid}', { uid: payload.staffUser }),
      fields: 'id,displayName',
    })
    if (existing.totalItems > 0) {
      throw new FinanceServiceError(
        'This authentication user is already linked to an operational agent profile.',
        'DUPLICATE',
        { fieldErrors: { staffUser: 'User already has an agent profile.' } }
      )
    }

    return await client.collection(Collections.Agents).create<AgentExpanded>(
      {
        staffUser: payload.staffUser,
        displayName: payload.displayName.trim(),
        contactPhone: payload.contactPhone.trim(),
        role: payload.role,
        isActive: payload.isActive,
      },
      { expand: 'staffUser' }
    )
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to create agent profile')
  }
}

/**
 * Updates operational agent profile fields only.
 * Never alters the linked authentication user's account role.
 */
export async function updateAgent(
  id: string,
  payload: Omit<AgentPayload, 'staffUser'>,
  client: TypedPocketBase = pb
): Promise<AgentExpanded> {
  try {
    return await client.collection(Collections.Agents).update<AgentExpanded>(
      id,
      {
        displayName: payload.displayName.trim(),
        contactPhone: payload.contactPhone.trim(),
        role: payload.role,
        isActive: payload.isActive,
      },
      { expand: 'staffUser' }
    )
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to update agent profile')
  }
}

export async function toggleAgentActive(
  id: string,
  isActive: boolean,
  client: TypedPocketBase = pb
): Promise<AgentExpanded> {
  try {
    return await client
      .collection(Collections.Agents)
      .update<AgentExpanded>(id, { isActive }, { expand: 'staffUser' })
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to update agent status')
  }
}
