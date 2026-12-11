import pb from '$lib/pb'
import type { TaskAssigneeItem, TaskDetailResponse } from '$features/tasks/types/task.types'
import {
  Collections,
  TaskAssigneesAssignmentStatusOptions,
  TasksPriorityOptions,
  TasksTaskStatusOptions,
  type AgentsResponse,
  type TypedPocketBase,
} from '$types/pocketbase-types'
import { VouchersStatusOptions, type VoucherExpanded } from '../types/finance.types'
import { formatINR } from '../utils/money'
import { classifyFinanceError } from './errors'

export interface VoucherFollowUpBundle {
  task: TaskDetailResponse
  assignedAgentName: string | null
  assignedUserId: string | null
  lastActivityAt: string
}

async function resolveAssigneeDetails(
  taskId: string,
  client: TypedPocketBase
): Promise<{ assignedAgentName: string | null; assignedUserId: string | null }> {
  try {
    const assigneesRes = await client
      .collection(Collections.TaskAssignees)
      .getList<TaskAssigneeItem>(1, 5, {
        filter: client.filter('task = {:taskId} && assignmentStatus = {:active}', {
          taskId,
          active: TaskAssigneesAssignmentStatusOptions.active,
        }),
        sort: 'created',
        expand: 'user',
      })

    const first = assigneesRes.items[0]
    if (!first?.user) {
      return { assignedAgentName: null, assignedUserId: null }
    }

    // Prefer operational agent displayName if this user has an agent profile
    const agentRes = await client.collection(Collections.Agents).getList<AgentsResponse>(1, 1, {
      filter: client.filter('staffUser = {:uid}', { uid: first.user }),
      fields: 'id,displayName,isActive',
    })

    const agent = agentRes.items[0]
    if (agent?.displayName) {
      return {
        assignedAgentName: agent.displayName,
        assignedUserId: first.user,
      }
    }

    const user = first.expand?.user
    return {
      assignedAgentName: user?.name || user?.email || `User ${first.user.slice(0, 6)}`,
      assignedUserId: first.user,
    }
  } catch {
    return { assignedAgentName: null, assignedUserId: null }
  }
}

async function resolveLastActivityAt(
  task: TaskDetailResponse,
  client: TypedPocketBase
): Promise<string> {
  let latest: string = task.updated || task.created
  try {
    const [latestComment, latestActivity] = await Promise.all([
      client.collection(Collections.TaskComments).getList(1, 1, {
        filter: client.filter('task = {:taskId}', { taskId: task.id }),
        sort: '-created',
        fields: 'created',
      }),
      client.collection(Collections.TaskActivities).getList(1, 1, {
        filter: client.filter('task = {:taskId}', { taskId: task.id }),
        sort: '-created',
        fields: 'created',
      }),
    ])

    const candidates = [
      latest,
      latestComment.items[0]?.created,
      latestActivity.items[0]?.created,
    ].filter(Boolean) as string[]

    candidates.sort((a, b) => Date.parse(b) - Date.parse(a))
    if (candidates[0]) latest = candidates[0]
  } catch {
    // Keep task.updated fallback
  }
  return latest
}

export async function getVoucherFollowUpTask(
  voucherId: string,
  client: TypedPocketBase = pb
): Promise<VoucherFollowUpBundle | null> {
  try {
    const res = await client.collection(Collections.Tasks).getList<TaskDetailResponse>(1, 1, {
      filter: client.filter('voucher = {:voucherId}', { voucherId }),
      sort: 'created',
      expand: 'createdBy,parentTask,labels,project,voucher',
    })

    const task = res.items[0]
    if (!task) return null

    const [assignee, lastActivityAt] = await Promise.all([
      resolveAssigneeDetails(task.id, client),
      resolveLastActivityAt(task, client),
    ])

    return {
      task,
      assignedAgentName: assignee.assignedAgentName,
      assignedUserId: assignee.assignedUserId,
      lastActivityAt,
    }
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to load follow-up task')
  }
}

/**
 * Idempotently ensures a single follow-up task exists for a posted voucher.
 * Retrying voucher posting will return the existing task without creating duplicates.
 */
export async function ensureVoucherFollowUpTask(
  voucher: VoucherExpanded,
  actorUserId?: string,
  client: TypedPocketBase = pb
): Promise<VoucherFollowUpBundle> {
  try {
    const existing = await getVoucherFollowUpTask(voucher.id, client)
    if (existing) {
      return existing
    }

    if (voucher.status !== VouchersStatusOptions.posted) {
      throw new Error('Follow-up tasks can only be created for posted vouchers.')
    }

    const voucherRef = voucher.voucherNo || voucher.id.slice(0, 8).toUpperCase()
    const amountLabel = formatINR(voucher.totalAmountMinor ?? 0)
    const creatorId =
      actorUserId || voucher.postedBy || voucher.createdBy || client.authStore.record?.id

    const createdTask = await client.collection(Collections.Tasks).create<TaskDetailResponse>(
      {
        title: `Follow-up: ${voucherRef} — ${voucher.partyName}`,
        description: `Acknowledgement & document follow-up for ${voucher.voucherType} voucher **${voucherRef}** (${amountLabel}, party: ${voucher.partyName}).`,
        taskStatus: TasksTaskStatusOptions.todo,
        priority: TasksPriorityOptions.medium,
        voucher: voucher.id,
        project: voucher.project || undefined,
        createdBy: creatorId || undefined,
      },
      { expand: 'createdBy,parentTask,labels,project,voucher' }
    )

    const targetAssignee = voucher.postedBy || voucher.createdBy || creatorId
    if (targetAssignee) {
      try {
        await client.collection(Collections.TaskAssignees).create({
          task: createdTask.id,
          user: targetAssignee,
          assignedBy: creatorId || targetAssignee,
          assignmentStatus: TaskAssigneesAssignmentStatusOptions.active,
        })
      } catch {
        // Non-fatal if assignee rule restricts self-assignment
      }
    }

    const bundle = await getVoucherFollowUpTask(voucher.id, client)
    if (bundle) return bundle

    return {
      task: createdTask,
      assignedAgentName: null,
      assignedUserId: targetAssignee ?? null,
      lastActivityAt: createdTask.updated || createdTask.created,
    }
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to create follow-up task')
  }
}

export async function updateFollowUpTaskStatus(
  taskId: string,
  taskStatus: TasksTaskStatusOptions,
  client: TypedPocketBase = pb
): Promise<TaskDetailResponse> {
  try {
    return await client
      .collection(Collections.Tasks)
      .update<TaskDetailResponse>(
        taskId,
        { taskStatus },
        { expand: 'createdBy,parentTask,labels,project,voucher' }
      )
  } catch (err) {
    throw classifyFinanceError(err, 'Failed to update follow-up task status')
  }
}
