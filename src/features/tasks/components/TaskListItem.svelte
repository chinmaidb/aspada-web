<script lang="ts">
  import { TasksTaskStatusOptions, type TaskListItemResponse } from '../types/task.types'
  import { TASK_STATUS_META, formatTaskDate, getTaskDueState } from '../utils/task.utils'
  import TaskPriorityBadge from './TaskPriorityBadge.svelte'
  import TaskStatusBadge from './TaskStatusBadge.svelte'

  interface Props {
    task: TaskListItemResponse
    updating?: boolean
    onStatusChange: (taskId: string, nextStatus: TasksTaskStatusOptions) => void
  }

  let { task, updating = false, onStatusChange }: Props = $props()

  const dueState = $derived(getTaskDueState(task))

  const dueIndicator = $derived.by(() => {
    switch (dueState) {
      case 'overdue':
        return {
          label: `Overdue · ${formatTaskDate(task.dueDate)}`,
          icon: 'i-lucide-alert-triangle',
          cls: 'text-red-700 bg-red-50 border-red-200',
        }
      case 'due_soon':
        return {
          label: `Due Soon · ${formatTaskDate(task.dueDate)}`,
          icon: 'i-lucide-clock',
          cls: 'text-amber-800 bg-amber-50 border-amber-200',
        }
      case 'completed':
        return {
          label: `Completed · ${formatTaskDate(task.completedAt || task.dueDate)}`,
          icon: 'i-lucide-check',
          cls: 'text-emerald-800 bg-emerald-50 border-emerald-200',
        }
      case 'cancelled':
        return {
          label: 'Cancelled',
          icon: 'i-lucide-ban',
          cls: 'text-zinc-600 bg-zinc-100 border-zinc-200',
        }
      case 'on_track':
        return {
          label: `Due ${formatTaskDate(task.dueDate)}`,
          icon: 'i-lucide-calendar',
          cls: 'text-aspada-steel bg-slate-50 border-slate-200',
        }
      default:
        return {
          label: 'No due date',
          icon: 'i-lucide-calendar-off',
          cls: 'text-slate-500 bg-slate-50 border-slate-200',
        }
    }
  })

  function plainExcerpt(html?: string): string {
    if (!html) return ''
    return html
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  }

  const excerpt = $derived(plainExcerpt(task.description))
</script>

<article
  class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4"
>
  <div class="min-w-0 flex-1 space-y-2">
    <div class="flex flex-wrap items-center gap-2">
      <a
        href={`/admin/tasks/${task.id}`}
        class="text-base sm:text-lg font-bold text-aspada-navy hover:text-aspada-steel transition-colors truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aspada-gold rounded"
      >
        {task.title}
      </a>
      {#if task.isArchived}
        <span
          class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200"
        >
          <span class="i-lucide-archive text-[11px]" aria-hidden="true"></span>
          Archived
        </span>
      {/if}
    </div>

    {#if excerpt}
      <p class="text-sm text-aspada-steel/80 line-clamp-1">{excerpt}</p>
    {/if}

    <div class="flex flex-wrap items-center gap-2 pt-0.5">
      <TaskStatusBadge status={task.taskStatus} />
      <TaskPriorityBadge priority={task.priority} />
      {#if task.expand?.project?.title}
        <span
          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border bg-aspada-silver/30 text-aspada-navy border-aspada-steel/15"
        >
          <span class="i-lucide-building-2 text-xs shrink-0" aria-hidden="true"></span>
          <span>{task.expand.project.title}</span>
        </span>
      {/if}
      <span
        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border {dueIndicator.cls}"
      >
        <span class="{dueIndicator.icon} text-xs shrink-0" aria-hidden="true"></span>
        <span>{dueIndicator.label}</span>
      </span>
    </div>
  </div>

  <div class="flex items-center gap-3 shrink-0">
    <div class="w-44">
      <label for={`status-${task.id}`} class="sr-only">Change status for {task.title}</label>
      <select
        id={`status-${task.id}`}
        value={task.taskStatus || TasksTaskStatusOptions.backlog}
        disabled={updating}
        onchange={(e) => onStatusChange(task.id, e.currentTarget.value as TasksTaskStatusOptions)}
        class="!p-2 !pr-8 !rounded-xl !text-xs !font-semibold disabled:opacity-60"
      >
        {#each Object.entries(TASK_STATUS_META) as [value, meta] (value)}
          <option {value}>{meta.label}</option>
        {/each}
      </select>
    </div>

    <a
      href={`/admin/tasks/${task.id}`}
      aria-label={`Open details for ${task.title}`}
      class="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 text-aspada-steel hover:bg-aspada-silver/40 hover:text-aspada-navy transition-colors"
    >
      <span class="i-lucide-chevron-right text-base" aria-hidden="true"></span>
    </a>
  </div>
</article>
