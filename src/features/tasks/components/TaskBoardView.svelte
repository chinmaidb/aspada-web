<script lang="ts">
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import {
    listTaskProjects,
    listTasksForBoard,
    subscribeToTaskChanges,
    updateTaskStatus,
  } from '../data/tasks.repository'
  import {
    TasksPriorityOptions,
    TasksTaskStatusOptions,
    type ProjectsResponse,
    type TaskListItemResponse,
  } from '../types/task.types'
  import {
    TASK_PRIORITY_META,
    TASK_STATUS_META,
    getTaskErrorMessage,
    isPermissionDeniedError,
  } from '../utils/task.utils'
  import TaskBoardCard from './TaskBoardCard.svelte'

  interface Props {
    userId: string
  }

  let { userId }: Props = $props()

  const BASE_COLUMNS: TasksTaskStatusOptions[] = [
    TasksTaskStatusOptions.backlog,
    TasksTaskStatusOptions.todo,
    TasksTaskStatusOptions.in_progress,
    TasksTaskStatusOptions.review,
    TasksTaskStatusOptions.locked,
    TasksTaskStatusOptions.done,
  ]

  let scope = $state<'my' | 'all'>('my')
  let search = $state('')
  let priority = $state<TasksPriorityOptions | 'all'>('all')
  let project = $state<string>('all')
  let includeCancelled = $state(false)

  let projects = $state<Array<Pick<ProjectsResponse, 'id' | 'title'>>>([])
  let items = $state<TaskListItemResponse[]>([])
  let totalItems = $state(0)
  let loading = $state(true)
  let refreshing = $state(false)
  let errorMessage = $state<string | null>(null)
  let permissionDenied = $state(false)

  let updatingIds = $state<Record<string, boolean>>({})
  let draggingTaskId = $state<string | null>(null)
  let dragOverColumn = $state<TasksTaskStatusOptions | null>(null)

  let searchTimer: ReturnType<typeof setTimeout> | undefined

  const columns = $derived(
    includeCancelled ? [...BASE_COLUMNS, TasksTaskStatusOptions.cancelled] : BASE_COLUMNS
  )

  const groupedTasks = $derived.by(() => {
    const map: Record<TasksTaskStatusOptions, TaskListItemResponse[]> = {
      [TasksTaskStatusOptions.backlog]: [],
      [TasksTaskStatusOptions.todo]: [],
      [TasksTaskStatusOptions.in_progress]: [],
      [TasksTaskStatusOptions.review]: [],
      [TasksTaskStatusOptions.locked]: [],
      [TasksTaskStatusOptions.done]: [],
      [TasksTaskStatusOptions.cancelled]: [],
    }
    for (const task of items) {
      const col = task.taskStatus ?? TasksTaskStatusOptions.backlog
      map[col].push(task)
    }
    return map
  })

  async function loadBoard(isInitial = false) {
    if (isInitial) {
      loading = true
    } else {
      refreshing = true
    }
    errorMessage = null
    permissionDenied = false

    try {
      const res = await listTasksForBoard({
        userId,
        scope,
        search,
        priority,
        project,
        includeCancelled,
        limit: 80,
      })
      items = res.items
      totalItems = res.totalItems
    } catch (err) {
      permissionDenied = isPermissionDeniedError(err)
      errorMessage = getTaskErrorMessage(err, 'Unable to load Kanban board.')
    } finally {
      loading = false
      refreshing = false
    }
  }

  function handleSearchInput(val: string) {
    search = val
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => loadBoard(false), 250)
  }

  async function handleStatusChange(taskId: string, nextStatus: TasksTaskStatusOptions) {
    const currentTask = items.find((t) => t.id === taskId)
    if (!currentTask || currentTask.taskStatus === nextStatus || updatingIds[taskId]) return

    const previousItems = items
    updatingIds = { ...updatingIds, [taskId]: true }
    // Optimistically move card, with guaranteed rollback if mutation fails
    items = items.map((t) => (t.id === taskId ? { ...t, taskStatus: nextStatus } : t))

    try {
      const updated = await updateTaskStatus(taskId, nextStatus)
      items = items.map((t) => (t.id === taskId ? updated : t))
      toast.success(`Moved to ${TASK_STATUS_META[nextStatus].label}`)
    } catch (err) {
      items = previousItems
      toast.error(getTaskErrorMessage(err, 'Failed to move task.'))
    } finally {
      const next = { ...updatingIds }
      delete next[taskId]
      updatingIds = next
    }
  }

  function handleDrop(columnStatus: TasksTaskStatusOptions, e: DragEvent) {
    e.preventDefault()
    dragOverColumn = null
    const droppedId = draggingTaskId || e.dataTransfer?.getData('text/plain')
    draggingTaskId = null
    if (!droppedId) return
    handleStatusChange(droppedId, columnStatus)
  }

  onMount(() => {
    loadBoard(true)
    listTaskProjects().then((p) => (projects = p))
    const unsubRealtime = subscribeToTaskChanges(() => {
      loadBoard(false)
    })
    return () => {
      clearTimeout(searchTimer)
      unsubRealtime()
    }
  })
</script>

<div class="space-y-5">
  <section
    aria-label="Board filters"
    class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-end gap-3"
  >
    <div class="flex-1 min-w-[200px]">
      <label for="board-search" class="block text-xs font-bold text-aspada-steel mb-1">
        Search
      </label>
      <input
        id="board-search"
        type="text"
        value={search}
        oninput={(e) => handleSearchInput(e.currentTarget.value)}
        placeholder="Filter board tasks..."
        class="!p-2.5 !rounded-xl !text-sm !font-medium"
      />
    </div>

    <div class="w-40">
      <label for="board-priority" class="block text-xs font-bold text-aspada-steel mb-1">
        Priority
      </label>
      <select
        id="board-priority"
        value={priority}
        onchange={(e) => {
          priority = e.currentTarget.value as TasksPriorityOptions | 'all'
          loadBoard(false)
        }}
        class="!p-2.5 !pr-8 !rounded-xl !text-sm !font-medium"
      >
        <option value="all">All priorities</option>
        {#each Object.entries(TASK_PRIORITY_META) as [val, meta] (val)}
          <option value={val}>{meta.label}</option>
        {/each}
      </select>
    </div>

    <div class="w-44">
      <label for="board-project" class="block text-xs font-bold text-aspada-steel mb-1">
        Project
      </label>
      <select
        id="board-project"
        value={project}
        onchange={(e) => {
          project = e.currentTarget.value
          loadBoard(false)
        }}
        class="!p-2.5 !pr-8 !rounded-xl !text-sm !font-medium"
      >
        <option value="all">All projects</option>
        <option value="unassigned">Ad-hoc (No project)</option>
        {#each projects as proj (proj.id)}
          <option value={proj.id}>{proj.title}</option>
        {/each}
      </select>
    </div>

    <div class="w-44">
      <label for="board-scope" class="block text-xs font-bold text-aspada-steel mb-1">
        Scope
      </label>
      <select
        id="board-scope"
        value={scope}
        onchange={(e) => {
          scope = e.currentTarget.value as 'my' | 'all'
          loadBoard(false)
        }}
        class="!p-2.5 !pr-8 !rounded-xl !text-sm !font-medium"
      >
        <option value="my">My Assigned</option>
        <option value="all">All Visible Tasks</option>
      </select>
    </div>

    <label
      class="inline-flex items-center gap-2 text-xs font-semibold text-aspada-steel pb-2.5 cursor-pointer"
    >
      <input
        type="checkbox"
        checked={includeCancelled}
        onchange={(e) => {
          includeCancelled = e.currentTarget.checked
          loadBoard(false)
        }}
        class="rounded border-slate-300 text-aspada-navy focus:ring-aspada-gold"
      />
      Show cancelled
    </label>

    <button
      type="button"
      disabled={refreshing}
      onclick={() => loadBoard(false)}
      class="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50 cursor-pointer disabled:opacity-50"
    >
      {refreshing ? 'Refreshing...' : 'Refresh'}
    </button>
  </section>

  {#if totalItems > items.length}
    <p class="text-xs font-semibold text-aspada-steel px-1">
      Showing {items.length} of {totalItems} tasks (narrow filters to view specific items).
    </p>
  {/if}

  {#if loading}
    <div class="flex gap-4 overflow-x-auto pb-4" aria-busy="true">
      {#each columns as col (col)}
        <div class="w-72 shrink-0 rounded-2xl border border-slate-200 bg-slate-50 p-3 space-y-3">
          <div class="h-5 w-28 bg-slate-200 rounded animate-pulse"></div>
          <div class="h-24 bg-white rounded-xl animate-pulse"></div>
          <div class="h-24 bg-white rounded-xl animate-pulse"></div>
        </div>
      {/each}
    </div>
  {:else if permissionDenied}
    <div role="alert" class="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center">
      <p class="text-sm font-semibold text-amber-900">{errorMessage}</p>
    </div>
  {:else if errorMessage}
    <div role="alert" class="bg-red-50 border border-red-200 rounded-2xl p-8 text-center space-y-3">
      <p class="text-sm font-semibold text-red-800">{errorMessage}</p>
      <button
        type="button"
        onclick={() => loadBoard(false)}
        class="px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs font-bold cursor-pointer"
      >
        Retry
      </button>
    </div>
  {:else}
    <div class="flex gap-4 overflow-x-auto pb-4 items-start">
      {#each columns as colStatus (colStatus)}
        {@const meta = TASK_STATUS_META[colStatus]}
        {@const colTasks = groupedTasks[colStatus]}
        {@const isDropTarget = dragOverColumn === colStatus}

        <section
          aria-label={`${meta.label} column`}
          ondragover={(e) => {
            e.preventDefault()
            dragOverColumn = colStatus
          }}
          ondragleave={() => {
            if (dragOverColumn === colStatus) dragOverColumn = null
          }}
          ondrop={(e) => handleDrop(colStatus, e)}
          class="w-76 shrink-0 rounded-2xl border p-3 space-y-3 transition-colors {isDropTarget
            ? 'border-aspada-gold bg-amber-50/40'
            : 'border-slate-200 bg-slate-50/80'}"
        >
          <header class="flex items-center justify-between gap-2 px-1">
            <div class="flex items-center gap-2">
              <span class="{meta.icon} text-sm text-aspada-navy" aria-hidden="true"></span>
              <h2 class="text-sm font-bold text-aspada-navy">{meta.label}</h2>
            </div>
            <span
              class="inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded-full text-xs font-bold bg-white border border-slate-200 text-aspada-steel"
            >
              {colTasks.length}
            </span>
          </header>

          {#if colTasks.length === 0}
            <div
              class="rounded-xl border border-dashed border-slate-300/80 p-4 text-center text-xs text-aspada-steel/70"
            >
              No tasks
            </div>
          {:else}
            <div class="space-y-2.5">
              {#each colTasks as task (task.id)}
                <TaskBoardCard
                  {task}
                  updating={Boolean(updatingIds[task.id])}
                  availableStatuses={Object.values(TasksTaskStatusOptions)}
                  onStatusChange={handleStatusChange}
                  onDragStartCard={(id) => (draggingTaskId = id)}
                  onDragEndCard={() => {
                    draggingTaskId = null
                    dragOverColumn = null
                  }}
                />
              {/each}
            </div>
          {/if}
        </section>
      {/each}
    </div>
  {/if}
</div>
