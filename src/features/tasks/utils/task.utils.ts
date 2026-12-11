import { ClientResponseError } from 'pocketbase'
import {
  TasksPriorityOptions,
  TasksTaskStatusOptions,
  type TaskDueState,
  type TasksResponse,
} from '../types/task.types'

export interface StatusMeta {
  label: string
  icon: string
  badgeClass: string
}

export const TASK_STATUS_META: Record<TasksTaskStatusOptions, StatusMeta> = {
  [TasksTaskStatusOptions.backlog]: {
    label: 'Backlog',
    icon: 'i-lucide-inbox',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  [TasksTaskStatusOptions.todo]: {
    label: 'To Do',
    icon: 'i-lucide-circle-dashed',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  [TasksTaskStatusOptions.in_progress]: {
    label: 'In Progress',
    icon: 'i-lucide-loader-circle',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  [TasksTaskStatusOptions.review]: {
    label: 'In Review',
    icon: 'i-lucide-eye',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  [TasksTaskStatusOptions.locked]: {
    label: 'Locked',
    icon: 'i-lucide-lock',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  [TasksTaskStatusOptions.done]: {
    label: 'Done',
    icon: 'i-lucide-check-circle-2',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  [TasksTaskStatusOptions.cancelled]: {
    label: 'Cancelled',
    icon: 'i-lucide-x-circle',
    badgeClass: 'bg-zinc-100 text-zinc-600 border-zinc-200',
  },
}

export const TASK_PRIORITY_META: Record<TasksPriorityOptions, StatusMeta> = {
  [TasksPriorityOptions.low]: {
    label: 'Low',
    icon: 'i-lucide-arrow-down',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  [TasksPriorityOptions.medium]: {
    label: 'Medium',
    icon: 'i-lucide-minus',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  [TasksPriorityOptions.high]: {
    label: 'High',
    icon: 'i-lucide-arrow-up',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  [TasksPriorityOptions.urgent]: {
    label: 'Urgent',
    icon: 'i-lucide-flame',
    badgeClass: 'bg-red-50 text-red-800 border-red-200',
  },
}

const DUE_SOON_MS = 48 * 60 * 60 * 1000

export function getTaskDueState(task: Pick<TasksResponse, 'dueDate' | 'taskStatus'>): TaskDueState {
  if (task.taskStatus === TasksTaskStatusOptions.done) return 'completed'
  if (task.taskStatus === TasksTaskStatusOptions.cancelled) return 'cancelled'
  if (!task.dueDate) return 'none'

  const dueMs = Date.parse(task.dueDate)
  if (Number.isNaN(dueMs)) return 'none'

  const nowMs = Date.now()
  if (dueMs < nowMs) return 'overdue'
  if (dueMs - nowMs <= DUE_SOON_MS) return 'due_soon'
  return 'on_track'
}

export function formatTaskDate(isoDate?: string): string {
  if (!isoDate) return 'No due date'
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return 'Invalid date'
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function isPermissionDeniedError(err: unknown): boolean {
  return err instanceof ClientResponseError && (err.status === 401 || err.status === 403)
}

export function getTaskErrorMessage(err: unknown, fallback = 'Something went wrong.'): string {
  if (err instanceof ClientResponseError) {
    if (err.status === 403) {
      return 'You do not have permission to perform this action.'
    }
    if (err.status === 401) {
      return 'Your session has expired. Please sign in again.'
    }
    if (err.status === 404) {
      return 'This task could not be found or is no longer accessible.'
    }
    if (err.status === 0) {
      return 'Network error. Please check your connection and try again.'
    }
    return err.message || fallback
  }
  if (err instanceof Error && err.message) {
    return err.message
  }
  return fallback
}
