import { z } from 'zod'
import { TasksPriorityOptions, TasksTaskStatusOptions } from '../types/task.types'

export const taskStatusValues = [
  TasksTaskStatusOptions.backlog,
  TasksTaskStatusOptions.todo,
  TasksTaskStatusOptions.in_progress,
  TasksTaskStatusOptions.review,
  TasksTaskStatusOptions.locked,
  TasksTaskStatusOptions.done,
  TasksTaskStatusOptions.cancelled,
] as const

export const taskPriorityValues = [
  TasksPriorityOptions.low,
  TasksPriorityOptions.medium,
  TasksPriorityOptions.high,
  TasksPriorityOptions.urgent,
] as const

export const taskFilterSchema = z.object({
  search: z.string().trim().max(120).default(''),
  status: z.enum(['all', ...taskStatusValues]).default('all'),
  priority: z.enum(['all', ...taskPriorityValues]).default('all'),
  project: z.string().trim().default('all'),
  dueWindow: z.enum(['all', 'overdue', 'due_soon', 'upcoming', 'no_due_date']).default('all'),
  includeArchived: z.boolean().default(false),
  sort: z.enum(['due_asc', 'updated_desc', 'priority_desc', 'position_asc']).default('due_asc'),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(50).default(20),
})

export const taskStatusUpdateSchema = z.object({
  taskStatus: z.enum(taskStatusValues),
})

export const taskUpsertSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(255, 'Title is too long'),
    description: z.string().optional().default(''),
    taskStatus: z.enum(taskStatusValues).default(TasksTaskStatusOptions.todo),
    priority: z.enum(taskPriorityValues).default(TasksPriorityOptions.medium),
    startDate: z.string().trim().optional().default(''),
    dueDate: z.string().trim().optional().default(''),
    project: z.string().trim().optional().default(''),
    parentTask: z.string().trim().optional().default(''),
    position: z.coerce.number().int().min(0).optional().default(0),
    isArchived: z.boolean().optional().default(false),
    labels: z.array(z.string()).max(10).optional().default([]),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.dueDate) return true
      const start = Date.parse(data.startDate)
      const due = Date.parse(data.dueDate)
      if (Number.isNaN(start) || Number.isNaN(due)) return true
      return due >= start
    },
    {
      message: 'Due date must be on or after the start date',
      path: ['dueDate'],
    }
  )

export const taskAssigneeAddSchema = z.object({
  userId: z.string().trim().min(1, 'User ID is required'),
})

export const taskChecklistCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Checklist item title is required')
    .max(255, 'Max 255 characters'),
  position: z.number().int().min(0).default(0),
})

export const taskChecklistUpdateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title cannot be empty')
    .max(255, 'Max 255 characters')
    .optional(),
  isCompleted: z.boolean().optional(),
  position: z.number().int().min(0).optional(),
})

export const taskCommentSchema = z.object({
  message: z.string().trim().max(5000, 'Comment is too long').default(''),
})

export const taskWatcherAddSchema = z.object({
  userId: z.string().trim().min(1, 'User ID is required'),
})
