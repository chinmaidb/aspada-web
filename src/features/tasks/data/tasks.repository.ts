import pb from '$lib/pb'
import {
  Collections,
  type AttachmentsResponse,
  type TypedPocketBase,
} from '$types/pocketbase-types'
import {
  taskAssigneeAddSchema,
  taskChecklistCreateSchema,
  taskChecklistUpdateSchema,
  taskCommentSchema,
  taskFilterSchema,
  taskStatusUpdateSchema,
  taskUpsertSchema,
  taskWatcherAddSchema,
} from '../schemas/task.schemas'
import {
  TaskAssigneesAssignmentStatusOptions,
  TasksTaskStatusOptions,
  type PaginatedTasksResult,
  type ProjectsResponse,
  type TaskActivityItem,
  type TaskAssigneeExpand,
  type TaskAssigneeItem,
  type TaskAssigneesResponse,
  type TaskChecklistItem,
  type TaskCommentItem,
  type TaskDetailResponse,
  type TaskFilterState,
  type TaskLabelsResponse,
  type TaskListItemResponse,
  type TaskSortOption,
  type TaskSummaryCounts,
  type TaskUpsertInput,
  type TaskWatcherItem,
  type TasksResponse,
  type TmsUserDirectoryItem,
} from '../types/task.types'

const SORT_MAP: Record<TaskSortOption, string> = {
  due_asc: 'dueDate,position,-updated',
  updated_desc: '-updated',
  priority_desc: '-priority,dueDate',
  position_asc: 'position,-updated',
}

function toPbIso(date: Date): string {
  return date.toISOString().replace('T', ' ')
}

function toPbDateInput(value?: string): string {
  if (!value) return ''
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return ''
  return toPbIso(parsed)
}

async function getActiveAssignedTaskIds(
  userId: string,
  client: TypedPocketBase
): Promise<string[]> {
  const res = await client.collection(Collections.TaskAssignees).getList<{ task: string }>(1, 200, {
    filter: client.filter('user = {:userId} && assignmentStatus = {:status}', {
      userId,
      status: TaskAssigneesAssignmentStatusOptions.active,
    }),
    fields: 'task',
    requestKey: null,
  })
  return Array.from(new Set(res.items.map((item) => item.task).filter(Boolean)))
}

function buildAssignedTaskIdFilter(taskIds: string[], client: TypedPocketBase): string {
  const clauses = taskIds.map((id, idx) =>
    client.filter(`id = {:tid${idx}}`, { [`tid${idx}`]: id })
  )
  return `(${clauses.join(' || ')})`
}

function buildMyTasksFilter(
  client: TypedPocketBase,
  assignedTaskIds: string[],
  filters: TaskFilterState
): string {
  const parts: string[] = [buildAssignedTaskIdFilter(assignedTaskIds, client)]

  if (!filters.includeArchived) {
    parts.push('isArchived != true')
  }

  if (filters.status !== 'all') {
    parts.push(client.filter('taskStatus = {:status}', { status: filters.status }))
  }

  if (filters.priority !== 'all') {
    parts.push(client.filter('priority = {:priority}', { priority: filters.priority }))
  }

  if (filters.project === 'unassigned') {
    parts.push('project = ""')
  } else if (filters.project && filters.project !== 'all') {
    parts.push(client.filter('project = {:project}', { project: filters.project }))
  }

  if (filters.search) {
    parts.push(
      client.filter('(title ~ {:search} || description ~ {:search})', {
        search: filters.search,
      })
    )
  }

  const now = new Date()
  const soon = new Date(now.getTime() + 48 * 60 * 60 * 1000)

  if (filters.dueWindow === 'overdue') {
    parts.push(
      client.filter(
        'dueDate != "" && dueDate < {:now} && taskStatus != {:done} && taskStatus != {:cancelled}',
        {
          now: toPbIso(now),
          done: TasksTaskStatusOptions.done,
          cancelled: TasksTaskStatusOptions.cancelled,
        }
      )
    )
  } else if (filters.dueWindow === 'due_soon') {
    parts.push(
      client.filter(
        'dueDate != "" && dueDate >= {:now} && dueDate <= {:soon} && taskStatus != {:done} && taskStatus != {:cancelled}',
        {
          now: toPbIso(now),
          soon: toPbIso(soon),
          done: TasksTaskStatusOptions.done,
          cancelled: TasksTaskStatusOptions.cancelled,
        }
      )
    )
  } else if (filters.dueWindow === 'upcoming') {
    parts.push(
      client.filter('dueDate != "" && dueDate > {:soon}', {
        soon: toPbIso(soon),
      })
    )
  } else if (filters.dueWindow === 'no_due_date') {
    parts.push('dueDate = ""')
  }

  return parts.join(' && ')
}

export async function listMyTasks(
  userId: string,
  rawFilters: Partial<TaskFilterState> = {},
  client: TypedPocketBase = pb
): Promise<PaginatedTasksResult> {
  const filters = taskFilterSchema.parse(rawFilters)
  const assignedTaskIds = await getActiveAssignedTaskIds(userId, client)
  if (assignedTaskIds.length === 0) {
    return {
      items: [],
      page: filters.page,
      perPage: filters.perPage,
      totalItems: 0,
      totalPages: 0,
    }
  }

  const filter = buildMyTasksFilter(client, assignedTaskIds, filters)

  const result = await client
    .collection(Collections.Tasks)
    .getList<TaskListItemResponse>(filters.page, filters.perPage, {
      filter,
      sort: SORT_MAP[filters.sort],
      expand: 'project',
    })

  return {
    items: result.items,
    page: result.page,
    perPage: result.perPage,
    totalItems: result.totalItems,
    totalPages: result.totalPages,
  }
}

export async function listTasksForBoard(
  options: {
    userId: string
    scope?: 'my' | 'all'
    search?: string
    priority?: string
    project?: string
    includeCancelled?: boolean
    limit?: number
  },
  client: TypedPocketBase = pb
): Promise<PaginatedTasksResult> {
  const perPage = Math.min(Math.max(options.limit ?? 50, 1), 100)
  const parts: string[] = ['isArchived != true']

  if (options.scope === 'my') {
    const assignedTaskIds = await getActiveAssignedTaskIds(options.userId, client)
    if (assignedTaskIds.length === 0) {
      return {
        items: [],
        page: 1,
        perPage,
        totalItems: 0,
        totalPages: 0,
      }
    }
    parts.push(buildAssignedTaskIdFilter(assignedTaskIds, client))
  }

  if (!options.includeCancelled) {
    parts.push(
      client.filter('taskStatus != {:cancelled}', { cancelled: TasksTaskStatusOptions.cancelled })
    )
  }

  if (options.priority && options.priority !== 'all') {
    parts.push(client.filter('priority = {:priority}', { priority: options.priority }))
  }

  if (options.project === 'unassigned') {
    parts.push('project = ""')
  } else if (options.project && options.project !== 'all') {
    parts.push(client.filter('project = {:project}', { project: options.project }))
  }

  if (options.search?.trim()) {
    parts.push(
      client.filter('(title ~ {:search} || description ~ {:search})', {
        search: options.search.trim(),
      })
    )
  }

  const result = await client
    .collection(Collections.Tasks)
    .getList<TaskListItemResponse>(1, perPage, {
      filter: parts.join(' && '),
      sort: 'position,dueDate,-updated',
      expand: 'project',
    })

  return {
    items: result.items,
    page: result.page,
    perPage: result.perPage,
    totalItems: result.totalItems,
    totalPages: result.totalPages,
  }
}

async function countMatchingTasks(filter: string, client: TypedPocketBase): Promise<number> {
  const res = await client.collection(Collections.Tasks).getList(1, 1, {
    filter,
    fields: 'id',
    requestKey: null,
  })
  return res.totalItems
}

export async function getMyTaskSummary(
  userId: string,
  client: TypedPocketBase = pb
): Promise<TaskSummaryCounts> {
  const assignedTaskIds = await getActiveAssignedTaskIds(userId, client)
  if (assignedTaskIds.length === 0) {
    return { active: 0, overdue: 0, dueSoon: 0, locked: 0, done: 0 }
  }

  const baseAssignment = `${buildAssignedTaskIdFilter(assignedTaskIds, client)} && isArchived != true`

  const now = new Date()
  const soon = new Date(now.getTime() + 48 * 60 * 60 * 1000)

  const [active, overdue, dueSoon, locked, done] = await Promise.all([
    countMatchingTasks(
      `${baseAssignment} && ${client.filter('taskStatus != {:done} && taskStatus != {:cancelled}', { done: TasksTaskStatusOptions.done, cancelled: TasksTaskStatusOptions.cancelled })}`,
      client
    ),
    countMatchingTasks(
      `${baseAssignment} && ${client.filter('dueDate != "" && dueDate < {:now} && taskStatus != {:done} && taskStatus != {:cancelled}', { now: toPbIso(now), done: TasksTaskStatusOptions.done, cancelled: TasksTaskStatusOptions.cancelled })}`,
      client
    ),
    countMatchingTasks(
      `${baseAssignment} && ${client.filter('dueDate != "" && dueDate >= {:now} && dueDate <= {:soon} && taskStatus != {:done} && taskStatus != {:cancelled}', { now: toPbIso(now), soon: toPbIso(soon), done: TasksTaskStatusOptions.done, cancelled: TasksTaskStatusOptions.cancelled })}`,
      client
    ),
    countMatchingTasks(
      `${baseAssignment} && ${client.filter('taskStatus = {:locked}', { locked: TasksTaskStatusOptions.locked })}`,
      client
    ),
    countMatchingTasks(
      `${baseAssignment} && ${client.filter('taskStatus = {:done}', { done: TasksTaskStatusOptions.done })}`,
      client
    ),
  ])

  return { active, overdue, dueSoon, locked, done }
}

export async function getTaskById(
  taskId: string,
  client: TypedPocketBase = pb
): Promise<TaskDetailResponse> {
  return client.collection(Collections.Tasks).getOne<TaskDetailResponse>(taskId, {
    expand: 'createdBy,parentTask,labels,project,voucher',
  })
}

export async function createTask(
  input: TaskUpsertInput,
  client: TypedPocketBase = pb
): Promise<TasksResponse> {
  const parsed = taskUpsertSchema.parse(input)
  return client.collection(Collections.Tasks).create<TasksResponse>({
    title: parsed.title,
    description: parsed.description || '',
    taskStatus: parsed.taskStatus,
    priority: parsed.priority,
    startDate: toPbDateInput(parsed.startDate),
    dueDate: toPbDateInput(parsed.dueDate),
    project: parsed.project || '',
    parentTask: parsed.parentTask || '',
    position: parsed.position,
    isArchived: parsed.isArchived,
    labels: parsed.labels,
  })
}

export async function updateTask(
  taskId: string,
  input: TaskUpsertInput,
  client: TypedPocketBase = pb
): Promise<TasksResponse> {
  const parsed = taskUpsertSchema.parse(input)
  return client.collection(Collections.Tasks).update<TasksResponse>(taskId, {
    title: parsed.title,
    description: parsed.description || '',
    taskStatus: parsed.taskStatus,
    priority: parsed.priority,
    startDate: toPbDateInput(parsed.startDate),
    dueDate: toPbDateInput(parsed.dueDate),
    project: parsed.project || '',
    parentTask: parsed.parentTask || '',
    position: parsed.position,
    isArchived: parsed.isArchived,
    labels: parsed.labels,
  })
}

export async function updateTaskStatus(
  taskId: string,
  taskStatus: TasksTaskStatusOptions,
  client: TypedPocketBase = pb
): Promise<TaskListItemResponse> {
  const parsed = taskStatusUpdateSchema.parse({ taskStatus })
  return client.collection(Collections.Tasks).update<TaskListItemResponse>(
    taskId,
    {
      taskStatus: parsed.taskStatus,
    },
    { expand: 'project' }
  )
}

export async function listTmsUsers(client: TypedPocketBase = pb): Promise<TmsUserDirectoryItem[]> {
  try {
    const res = await client.send<{ items?: TmsUserDirectoryItem[] }>('/api/tms/users', {
      method: 'GET',
      requestKey: null,
    })
    return Array.isArray(res?.items) ? res.items : []
  } catch {
    return []
  }
}

export async function listTaskLabels(client: TypedPocketBase = pb): Promise<TaskLabelsResponse[]> {
  try {
    const res = await client.collection(Collections.TaskLabels).getList<TaskLabelsResponse>(1, 50, {
      sort: 'name',
      requestKey: null,
    })
    return res.items
  } catch {
    return []
  }
}

export async function listTaskProjects(
  client: TypedPocketBase = pb
): Promise<Array<Pick<ProjectsResponse, 'id' | 'title'>>> {
  try {
    const res = await client.collection(Collections.Projects).getList<ProjectsResponse>(1, 200, {
      sort: 'title',
      fields: 'id,title',
      requestKey: null,
    })
    return res.items
  } catch {
    return []
  }
}

export async function deleteTask(taskId: string, client: TypedPocketBase = pb): Promise<boolean> {
  return client.collection(Collections.Tasks).delete(taskId)
}

export async function listTaskAssignees(
  taskId: string,
  client: TypedPocketBase = pb
): Promise<TaskAssigneeItem[]> {
  const res = await client.collection(Collections.TaskAssignees).getList<TaskAssigneeItem>(1, 50, {
    filter: client.filter('task = {:taskId} && assignmentStatus = {:status}', {
      taskId,
      status: TaskAssigneesAssignmentStatusOptions.active,
    }),
    expand: 'user,assignedBy',
    sort: 'created',
  })
  return res.items
}

export async function addTaskAssignee(
  taskId: string,
  userId: string,
  assignedByUserId: string,
  client: TypedPocketBase = pb
): Promise<TaskAssigneeItem> {
  const parsed = taskAssigneeAddSchema.parse({ userId })
  return client.collection(Collections.TaskAssignees).create<TaskAssigneeItem>({
    task: taskId,
    user: parsed.userId,
    assignedBy: assignedByUserId,
    assignmentStatus: TaskAssigneesAssignmentStatusOptions.active,
  })
}

export async function removeTaskAssignee(
  assigneeRecordId: string,
  client: TypedPocketBase = pb
): Promise<TaskAssigneeItem> {
  return client.collection(Collections.TaskAssignees).update<TaskAssigneeItem>(assigneeRecordId, {
    assignmentStatus: TaskAssigneesAssignmentStatusOptions.removed,
  })
}

export async function listTaskChecklists(
  taskId: string,
  client: TypedPocketBase = pb
): Promise<TaskChecklistItem[]> {
  const res = await client
    .collection(Collections.TaskChecklists)
    .getList<TaskChecklistItem>(1, 100, {
      filter: client.filter('task = {:taskId}', { taskId }),
      sort: 'position,created',
      expand: 'createdBy,completedBy',
    })
  return res.items
}

export async function createChecklistItem(
  taskId: string,
  title: string,
  position: number,
  createdByUserId: string,
  client: TypedPocketBase = pb
): Promise<TaskChecklistItem> {
  const parsed = taskChecklistCreateSchema.parse({ title, position })
  return client.collection(Collections.TaskChecklists).create<TaskChecklistItem>({
    task: taskId,
    title: parsed.title,
    position: parsed.position,
    isCompleted: false,
    createdBy: createdByUserId,
  })
}

export async function updateChecklistItem(
  itemId: string,
  patch: { title?: string; isCompleted?: boolean; position?: number },
  client: TypedPocketBase = pb
): Promise<TaskChecklistItem> {
  const parsed = taskChecklistUpdateSchema.parse(patch)
  return client.collection(Collections.TaskChecklists).update<TaskChecklistItem>(itemId, parsed)
}

export async function deleteChecklistItem(
  itemId: string,
  client: TypedPocketBase = pb
): Promise<boolean> {
  return client.collection(Collections.TaskChecklists).delete(itemId)
}

export async function listTaskComments(
  taskId: string,
  page = 1,
  perPage = 30,
  client: TypedPocketBase = pb
): Promise<{ items: TaskCommentItem[]; totalItems: number; totalPages: number; page: number }> {
  const res = await client
    .collection(Collections.TaskComments)
    .getList<TaskCommentItem>(page, Math.min(perPage, 50), {
      filter: client.filter('task = {:taskId}', { taskId }),
      sort: 'created',
      expand: 'sender,attachments',
    })
  return {
    items: res.items,
    totalItems: res.totalItems,
    totalPages: res.totalPages,
    page: res.page,
  }
}

export async function uploadTaskCommentAttachment(
  file: File,
  client: TypedPocketBase = pb
): Promise<AttachmentsResponse> {
  const formData = new FormData()
  formData.append('title', file.name)
  formData.append('attachment', file)
  return client.collection(Collections.Attachments).create<AttachmentsResponse>(formData)
}

export async function createTaskComment(
  taskId: string,
  message: string,
  senderUserId: string,
  attachmentIds: string[] = [],
  client: TypedPocketBase = pb
): Promise<TaskCommentItem> {
  const parsed = taskCommentSchema.parse({ message })
  if (!parsed.message && attachmentIds.length === 0) {
    throw new Error('Comment or attachment is required')
  }
  return client.collection(Collections.TaskComments).create<TaskCommentItem>(
    {
      task: taskId,
      sender: senderUserId,
      message: parsed.message,
      attachments: attachmentIds.length > 0 ? attachmentIds : undefined,
    },
    { expand: 'sender,attachments' }
  )
}

export async function updateTaskComment(
  commentId: string,
  message: string,
  client: TypedPocketBase = pb
): Promise<TaskCommentItem> {
  const parsed = taskCommentSchema.parse({ message })
  return client.collection(Collections.TaskComments).update<TaskCommentItem>(
    commentId,
    {
      message: parsed.message,
    },
    { expand: 'sender,attachments' }
  )
}

export async function listTaskActivities(
  taskId: string,
  page = 1,
  perPage = 25,
  client: TypedPocketBase = pb
): Promise<{ items: TaskActivityItem[]; totalItems: number; totalPages: number; page: number }> {
  const res = await client
    .collection(Collections.TaskActivities)
    .getList<TaskActivityItem>(page, Math.min(perPage, 50), {
      filter: client.filter('task = {:taskId}', { taskId }),
      sort: '-created',
      expand: 'actor',
    })
  return {
    items: res.items,
    totalItems: res.totalItems,
    totalPages: res.totalPages,
    page: res.page,
  }
}

export async function listTaskWatchers(
  taskId: string,
  client: TypedPocketBase = pb
): Promise<TaskWatcherItem[]> {
  const res = await client.collection(Collections.TaskWatchers).getList<TaskWatcherItem>(1, 50, {
    filter: client.filter('task = {:taskId}', { taskId }),
    sort: 'created',
    expand: 'user,addedBy',
  })
  return res.items
}

export async function addTaskWatcher(
  taskId: string,
  userId: string,
  addedByUserId: string,
  client: TypedPocketBase = pb
): Promise<TaskWatcherItem> {
  const parsed = taskWatcherAddSchema.parse({ userId })
  return client.collection(Collections.TaskWatchers).create<TaskWatcherItem>(
    {
      task: taskId,
      user: parsed.userId,
      addedBy: addedByUserId,
    },
    { expand: 'user,addedBy' }
  )
}

export async function removeTaskWatcher(
  watcherRecordId: string,
  client: TypedPocketBase = pb
): Promise<boolean> {
  return client.collection(Collections.TaskWatchers).delete(watcherRecordId)
}

export async function listTasksForCalendar(
  options: {
    userId: string
    monthStart: Date
    monthEnd: Date
    scope?: 'my' | 'all'
    project?: string
  },
  client: TypedPocketBase = pb
): Promise<TaskListItemResponse[]> {
  const parts: string[] = [
    'isArchived != true',
    client.filter('dueDate != "" && dueDate >= {:start} && dueDate <= {:end}', {
      start: toPbIso(options.monthStart),
      end: toPbIso(options.monthEnd),
    }),
  ]

  if (options.project === 'unassigned') {
    parts.push('project = ""')
  } else if (options.project && options.project !== 'all') {
    parts.push(client.filter('project = {:project}', { project: options.project }))
  }

  if (options.scope === 'my') {
    const assignedTaskIds = await getActiveAssignedTaskIds(options.userId, client)
    if (assignedTaskIds.length === 0) {
      return []
    }
    parts.push(buildAssignedTaskIdFilter(assignedTaskIds, client))
  }

  const res = await client.collection(Collections.Tasks).getList<TaskListItemResponse>(1, 100, {
    filter: parts.join(' && '),
    sort: 'dueDate,priority',
    expand: 'project',
  })
  return res.items
}

export type WorkloadAssignmentRecord = TaskAssigneesResponse<
  TaskAssigneeExpand & {
    task?: TasksResponse
  }
>

export async function listActiveAssignmentsForWorkload(
  client: TypedPocketBase = pb
): Promise<PaginatedTasksResult & { assignments: WorkloadAssignmentRecord[] }> {
  const res = await client
    .collection(Collections.TaskAssignees)
    .getList<WorkloadAssignmentRecord>(1, 100, {
      filter: client.filter('assignmentStatus = {:status}', {
        status: TaskAssigneesAssignmentStatusOptions.active,
      }),
      expand: 'task,user',
      sort: '-created',
    })

  return {
    items: [],
    assignments: res.items,
    page: res.page,
    perPage: res.perPage,
    totalItems: res.totalItems,
    totalPages: res.totalPages,
  }
}

export function subscribeToTaskChanges(
  onEvent: () => void,
  client: TypedPocketBase = pb
): () => void {
  let active = true
  let unsubscribeFn: (() => Promise<void>) | null = null

  client
    .collection(Collections.Tasks)
    .subscribe('*', () => {
      if (active) onEvent()
    })
    .then((unsub) => {
      if (!active) {
        unsub().catch(() => {})
      } else {
        unsubscribeFn = unsub
      }
    })
    .catch(() => {
      // Realtime may be unavailable in restricted/offline environments
    })

  return () => {
    active = false
    if (unsubscribeFn) {
      unsubscribeFn().catch(() => {})
    }
  }
}
