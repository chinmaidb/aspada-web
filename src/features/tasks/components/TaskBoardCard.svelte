<script lang="ts">
  import { TasksTaskStatusOptions, type TaskListItemResponse } from '../types/task.types'
  import { TASK_STATUS_META, formatTaskDate, getTaskDueState } from '../utils/task.utils'
  import TaskPriorityBadge from './TaskPriorityBadge.svelte'

  interface Props {
    task: TaskListItemResponse
    updating?: boolean
    availableStatuses: TasksTaskStatusOptions[]
    onStatusChange: (taskId: string, nextStatus: TasksTaskStatusOptions) => void
    onDragStartCard: (taskId: string) => void
    onDragEndCard: () => void
  }

  let {
    task,
    updating = false,
    availableStatuses,
    onStatusChange,
    onDragStartCard,
    onDragEndCard,
  }: Props = $props()

  const dueState = $derived(getTaskDueState(task))
</script>

<article
  draggable={!updating}
  ondragstart={(e) => {
    e.dataTransfer?.setData('text/plain', task.id)
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
    onDragStartCard(task.id)
  }}
  ondragend={onDragEndCard}
  class="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm hover:shadow-md transition-all space-y-2.5 cursor-grab active:cursor-grabbing {updating
    ? 'opacity-60 pointer-events-none'
    : ''}"
>
  <div class="flex items-start justify-between gap-2">
    <a
      href={`/admin/tasks/${task.id}`}
      class="text-sm font-bold text-aspada-navy hover:text-aspada-steel leading-snug line-clamp-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aspada-gold rounded"
    >
      {task.title}
    </a>
  </div>

  <div class="flex flex-wrap items-center gap-1.5">
    <TaskPriorityBadge priority={task.priority} />

    {#if task.expand?.project?.title}
      <span
        class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border bg-aspada-silver/30 text-aspada-navy border-aspada-steel/15 max-w-full truncate"
      >
        <span class="i-lucide-building-2 text-[11px] shrink-0" aria-hidden="true"></span>
        <span class="truncate">{task.expand.project.title}</span>
      </span>
    {/if}

    {#if dueState === 'overdue'}
      <span
        class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border bg-red-50 text-red-700 border-red-200"
      >
        <span class="i-lucide-alert-triangle text-[11px]" aria-hidden="true"></span>
        Overdue
      </span>
    {:else if dueState === 'due_soon'}
      <span
        class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border bg-amber-50 text-amber-800 border-amber-200"
      >
        <span class="i-lucide-clock text-[11px]" aria-hidden="true"></span>
        Due Soon
      </span>
    {:else if task.dueDate}
      <span class="text-[11px] font-medium text-aspada-steel/80">
        {formatTaskDate(task.dueDate)}
      </span>
    {/if}
  </div>

  <div class="pt-1 border-t border-slate-100">
    <label for={`board-status-${task.id}`} class="sr-only">Move {task.title} to status</label>
    <select
      id={`board-status-${task.id}`}
      value={task.taskStatus || TasksTaskStatusOptions.backlog}
      disabled={updating}
      onchange={(e) => onStatusChange(task.id, e.currentTarget.value as TasksTaskStatusOptions)}
      class="!p-1.5 !pr-7 !rounded-lg !text-xs !font-semibold w-full"
    >
      {#each availableStatuses as status (status)}
        <option value={status}>{TASK_STATUS_META[status].label}</option>
      {/each}
    </select>
  </div>
</article>
