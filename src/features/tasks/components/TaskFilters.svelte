<script lang="ts">
  import {
    TasksPriorityOptions,
    TasksTaskStatusOptions,
    type ProjectsResponse,
    type TaskDueWindow,
    type TaskFilterState,
    type TaskSortOption,
  } from '../types/task.types'
  import { TASK_PRIORITY_META, TASK_STATUS_META } from '../utils/task.utils'

  interface Props {
    filters: TaskFilterState
    projects?: Array<Pick<ProjectsResponse, 'id' | 'title'>>
    onUpdate: (patch: Partial<TaskFilterState>) => void
    onReset: () => void
  }

  let { filters, projects = [], onUpdate, onReset }: Props = $props()

  const hasActiveFilters = $derived(
    filters.search !== '' ||
      filters.status !== 'all' ||
      filters.priority !== 'all' ||
      filters.project !== 'all' ||
      filters.dueWindow !== 'all' ||
      filters.includeArchived
  )
</script>

<section
  aria-label="Filter tasks"
  class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3"
>
  <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3">
    <div>
      <label for="task-search" class="block text-xs font-bold text-aspada-steel mb-1">
        Search
      </label>
      <input
        id="task-search"
        type="text"
        value={filters.search}
        oninput={(e) => onUpdate({ search: e.currentTarget.value, page: 1 })}
        placeholder="Title or description..."
        class="!p-2.5 !rounded-xl !text-sm !font-medium"
      />
    </div>

    <div>
      <label for="task-status-filter" class="block text-xs font-bold text-aspada-steel mb-1">
        Status
      </label>
      <select
        id="task-status-filter"
        value={filters.status}
        onchange={(e) =>
          onUpdate({
            status: e.currentTarget.value as TasksTaskStatusOptions | 'all',
            page: 1,
          })}
        class="!p-2.5 !pr-9 !rounded-xl !text-sm !font-medium"
      >
        <option value="all">All statuses</option>
        {#each Object.entries(TASK_STATUS_META) as [value, meta] (value)}
          <option {value}>{meta.label}</option>
        {/each}
      </select>
    </div>

    <div>
      <label for="task-priority-filter" class="block text-xs font-bold text-aspada-steel mb-1">
        Priority
      </label>
      <select
        id="task-priority-filter"
        value={filters.priority}
        onchange={(e) =>
          onUpdate({
            priority: e.currentTarget.value as TasksPriorityOptions | 'all',
            page: 1,
          })}
        class="!p-2.5 !pr-9 !rounded-xl !text-sm !font-medium"
      >
        <option value="all">All priorities</option>
        {#each Object.entries(TASK_PRIORITY_META) as [value, meta] (value)}
          <option {value}>{meta.label}</option>
        {/each}
      </select>
    </div>

    <div>
      <label for="task-project-filter" class="block text-xs font-bold text-aspada-steel mb-1">
        Project
      </label>
      <select
        id="task-project-filter"
        value={filters.project}
        onchange={(e) =>
          onUpdate({
            project: e.currentTarget.value,
            page: 1,
          })}
        class="!p-2.5 !pr-9 !rounded-xl !text-sm !font-medium"
      >
        <option value="all">All projects</option>
        <option value="unassigned">Ad-hoc (No project)</option>
        {#each projects as proj (proj.id)}
          <option value={proj.id}>{proj.title}</option>
        {/each}
      </select>
    </div>

    <div>
      <label for="task-due-filter" class="block text-xs font-bold text-aspada-steel mb-1">
        Due Date
      </label>
      <select
        id="task-due-filter"
        value={filters.dueWindow}
        onchange={(e) =>
          onUpdate({
            dueWindow: e.currentTarget.value as TaskDueWindow,
            page: 1,
          })}
        class="!p-2.5 !pr-9 !rounded-xl !text-sm !font-medium"
      >
        <option value="all">Any due date</option>
        <option value="overdue">Overdue</option>
        <option value="due_soon">Due within 48h</option>
        <option value="upcoming">Upcoming</option>
        <option value="no_due_date">No due date</option>
      </select>
    </div>

    <div>
      <label for="task-sort" class="block text-xs font-bold text-aspada-steel mb-1">
        Sort by
      </label>
      <select
        id="task-sort"
        value={filters.sort}
        onchange={(e) =>
          onUpdate({
            sort: e.currentTarget.value as TaskSortOption,
            page: 1,
          })}
        class="!p-2.5 !pr-9 !rounded-xl !text-sm !font-medium"
      >
        <option value="due_asc">Due date (earliest)</option>
        <option value="priority_desc">Priority (highest)</option>
        <option value="updated_desc">Recently updated</option>
        <option value="position_asc">Board order</option>
      </select>
    </div>
  </div>

  <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
    <label
      class="inline-flex items-center gap-2 text-xs font-semibold text-aspada-steel cursor-pointer"
    >
      <input
        type="checkbox"
        checked={filters.includeArchived}
        onchange={(e) => onUpdate({ includeArchived: e.currentTarget.checked, page: 1 })}
        class="rounded border-slate-300 text-aspada-navy focus:ring-aspada-gold"
      />
      Include archived tasks
    </label>

    {#if hasActiveFilters}
      <button
        type="button"
        onclick={onReset}
        class="inline-flex items-center gap-1.5 text-xs font-bold text-aspada-steel hover:text-aspada-navy cursor-pointer"
      >
        <span class="i-lucide-rotate-ccw text-xs" aria-hidden="true"></span>
        Clear filters
      </button>
    {/if}
  </div>
</section>
