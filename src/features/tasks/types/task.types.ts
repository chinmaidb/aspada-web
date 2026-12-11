import {
  TaskActivitiesActivityTypeOptions,
  TaskAssigneesAssignmentStatusOptions,
  TasksPriorityOptions,
  TasksTaskStatusOptions,
  type AttachmentsResponse,
  type ProjectsResponse,
  type TaskActivitiesResponse,
  type TaskAssigneesResponse,
  type TaskChecklistsResponse,
  type TaskCommentsResponse,
  type TaskLabelsResponse,
  type TaskWatchersResponse,
  type TasksRecord,
  type TasksResponse,
  type UsersResponse,
  type VouchersResponse,
} from '$types/pocketbase-types'

export type {
  ProjectsResponse,
  TaskActivitiesResponse,
  TaskAssigneesResponse,
  TaskChecklistsResponse,
  TaskCommentsResponse,
  TaskLabelsResponse,
  TaskWatchersResponse,
  TasksRecord,
  TasksResponse,
  UsersResponse,
}
export {
  TaskActivitiesActivityTypeOptions,
  TaskAssigneesAssignmentStatusOptions,
  TasksPriorityOptions,
  TasksTaskStatusOptions,
}

export type TaskDueWindow = 'all' | 'overdue' | 'due_soon' | 'upcoming' | 'no_due_date'

export type TaskDueState = 'overdue' | 'due_soon' | 'on_track' | 'completed' | 'cancelled' | 'none'

export type TaskSortOption = 'due_asc' | 'updated_desc' | 'priority_desc' | 'position_asc'

export interface TaskFilterState {
  search: string
  status: TasksTaskStatusOptions | 'all'
  priority: TasksPriorityOptions | 'all'
  project: string
  dueWindow: TaskDueWindow
  includeArchived: boolean
  sort: TaskSortOption
  page: number
  perPage: number
}

export interface TaskListExpand {
  project?: ProjectsResponse
}

export type TaskListItemResponse = TasksResponse<TaskListExpand>

export interface PaginatedTasksResult {
  items: TaskListItemResponse[]
  page: number
  perPage: number
  totalItems: number
  totalPages: number
}

export interface TaskSummaryCounts {
  active: number
  overdue: number
  dueSoon: number
  locked: number
  done: number
}

export interface TaskExpand {
  createdBy?: UsersResponse
  parentTask?: TasksResponse
  labels?: TaskLabelsResponse[]
  project?: ProjectsResponse
  voucher?: VouchersResponse
}

export type TaskDetailResponse = TasksResponse<TaskExpand> & {
  labels?: string[]
}

export interface TmsUserDirectoryItem {
  id: string
  name: string
  email?: string
  avatar?: string
  role?: string
}

export interface TaskAssigneeExpand {
  user?: UsersResponse
  assignedBy?: UsersResponse
}

export type TaskAssigneeItem = TaskAssigneesResponse<TaskAssigneeExpand>

export interface TaskChecklistExpand {
  createdBy?: UsersResponse
  completedBy?: UsersResponse
}

export type TaskChecklistItem = TaskChecklistsResponse<TaskChecklistExpand>

export interface TaskCommentExpand {
  sender?: UsersResponse
  attachments?: AttachmentsResponse[]
}

export type TaskCommentItem = TaskCommentsResponse<TaskCommentExpand>

export interface TaskActivityExpand {
  actor?: UsersResponse
}

export type TaskActivityItem = TaskActivitiesResponse<unknown, unknown, TaskActivityExpand>

export interface TaskWatcherExpand {
  user?: UsersResponse
  addedBy?: UsersResponse
}

export type TaskWatcherItem = TaskWatchersResponse<TaskWatcherExpand>

export interface TaskUpsertInput {
  title: string
  description?: string
  taskStatus: TasksTaskStatusOptions
  priority: TasksPriorityOptions
  startDate?: string
  dueDate?: string
  parentTask?: string
  project?: string
  position?: number
  isArchived?: boolean
  labels?: string[]
}
