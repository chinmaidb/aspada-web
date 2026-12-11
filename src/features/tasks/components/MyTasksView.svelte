<script lang="ts">
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import {
    getMyTaskSummary,
    listMyTasks,
    listTaskProjects,
    subscribeToTaskChanges,
    updateTaskStatus,
  } from '../data/tasks.repository'
  import {
    TasksTaskStatusOptions,
    type PaginatedTasksResult,
    type ProjectsResponse,
    type TaskFilterState,
    type TaskSummaryCounts,
  } from '../types/task.types'
  import { getTaskErrorMessage, isPermissionDeniedError } from '../utils/task.utils'
  import TaskFilters from './TaskFilters.svelte'
  import TaskListItem from './TaskListItem.svelte'
  import TaskSummaryBar from './TaskSummaryBar.svelte'

  interface Props {
    userId: string
  }

  let { userId }: Props = $props()

  const DEFAULT_FILTERS: TaskFilterState = {
    search: '',
    status: 'all',
    priority: 'all',
    project: 'all',
    dueWindow: 'all',
    includeArchived: false,
    sort: 'due_asc',
    page: 1,
    perPage: 20,
  }

  let filters = $state<TaskFilterState>({ ...DEFAULT_FILTERS })
  let result = $state<PaginatedTasksResult>({
    items: [],
    page: 1,
    perPage: 20,
    totalItems: 0,
    totalPages: 0,
  })
  let summary = $state<TaskSummaryCounts>({
    active: 0,
    overdue: 0,
    dueSoon: 0,
    locked: 0,
    done: 0,
  })

  let initialLoading = $state(true)
  let refreshing = $state(false)
  let summaryLoading = $state(true)
  let errorMessage = $state<string | null>(null)
  let permissionDenied = $state(false)
  let updatingIds = $state<Record<string, boolean>>({})
  let projects = $state<Array<Pick<ProjectsResponse, 'id' | 'title'>>>([])
  let searchDebounceTimer: ReturnType<typeof setTimeout> | undefined

  interface SavedPreset {
    id: string
    name: string
    filters: TaskFilterState
  }
  const PRESET_STORAGE_KEY = 'aspada_tms_saved_filters_v1'
  let savedPresets = $state<SavedPreset[]>([])
  let newPresetName = $state('')
  let showSavePreset = $state(false)

  const hasActiveFilters = $derived(
    filters.search !== '' ||
      filters.status !== 'all' ||
      filters.priority !== 'all' ||
      filters.project !== 'all' ||
      filters.dueWindow !== 'all' ||
      filters.includeArchived
  )

  async function fetchTasks(isInitial = false) {
    if (isInitial) {
      initialLoading = true
    } else {
      refreshing = true
    }
    errorMessage = null
    permissionDenied = false

    try {
      result = await listMyTasks(userId, filters)
    } catch (err) {
      permissionDenied = isPermissionDeniedError(err)
      errorMessage = getTaskErrorMessage(err, 'Unable to load your assigned tasks.')
    } finally {
      initialLoading = false
      refreshing = false
    }
  }

  async function fetchSummary() {
    summaryLoading = true
    try {
      summary = await getMyTaskSummary(userId)
    } catch {
      // Summary errors are non-blocking if task list succeeds or reports the primary error
    } finally {
      summaryLoading = false
    }
  }

  function handleFilterUpdate(patch: Partial<TaskFilterState>) {
    const isSearchOnly =
      Object.keys(patch).every((k) => k === 'search' || k === 'page') && 'search' in patch
    filters = { ...filters, ...patch }

    if (isSearchOnly) {
      clearTimeout(searchDebounceTimer)
      searchDebounceTimer = setTimeout(() => {
        fetchTasks(false)
      }, 250)
      return
    }

    fetchTasks(false)
  }

  function handleResetFilters() {
    clearTimeout(searchDebounceTimer)
    filters = { ...DEFAULT_FILTERS }
    fetchTasks(false)
  }

  function handleSummaryPreset(preset: 'active' | 'overdue' | 'due_soon' | 'locked' | 'done') {
    if (preset === 'active') {
      filters = { ...DEFAULT_FILTERS }
    } else if (preset === 'overdue') {
      filters = { ...DEFAULT_FILTERS, dueWindow: 'overdue' }
    } else if (preset === 'due_soon') {
      filters = { ...DEFAULT_FILTERS, dueWindow: 'due_soon' }
    } else if (preset === 'locked') {
      filters = { ...DEFAULT_FILTERS, status: TasksTaskStatusOptions.locked }
    } else if (preset === 'done') {
      filters = { ...DEFAULT_FILTERS, status: TasksTaskStatusOptions.done }
    }
    fetchTasks(false)
  }

  async function handleStatusChange(taskId: string, nextStatus: TasksTaskStatusOptions) {
    if (updatingIds[taskId]) return
    updatingIds = { ...updatingIds, [taskId]: true }

    try {
      const updated = await updateTaskStatus(taskId, nextStatus)
      result = {
        ...result,
        items: result.items.map((item) => (item.id === taskId ? updated : item)),
      }
      toast.success('Task status updated')
      fetchSummary()
    } catch (err) {
      toast.error(getTaskErrorMessage(err, 'Failed to update task status.'))
      // Re-fetch to ensure UI select reflects authoritative backend state
      await fetchTasks(false)
    } finally {
      const next = { ...updatingIds }
      delete next[taskId]
      updatingIds = next
    }
  }

  function goToPage(nextPage: number) {
    if (nextPage < 1 || nextPage > result.totalPages) return
    filters = { ...filters, page: nextPage }
    fetchTasks(false)
  }

  function loadSavedPresets() {
    if (typeof window === 'undefined') return
    try {
      const raw = window.localStorage.getItem(PRESET_STORAGE_KEY)
      if (raw) savedPresets = JSON.parse(raw) as SavedPreset[]
    } catch {
      savedPresets = []
    }
  }

  function persistSavedPresets(next: SavedPreset[]) {
    savedPresets = next
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage quota errors
    }
  }

  function handleSavePreset(e: SubmitEvent) {
    e.preventDefault()
    const trimmed = newPresetName.trim()
    if (!trimmed) return
    const next: SavedPreset[] = [
      ...savedPresets,
      { id: `${Date.now()}`, name: trimmed, filters: { ...filters, page: 1 } },
    ]
    persistSavedPresets(next)
    newPresetName = ''
    showSavePreset = false
    toast.success(`Saved filter "${trimmed}"`)
  }

  function applyPreset(preset: SavedPreset) {
    clearTimeout(searchDebounceTimer)
    filters = { ...preset.filters, page: 1 }
    fetchTasks(false)
  }

  function deletePreset(id: string) {
    persistSavedPresets(savedPresets.filter((p) => p.id !== id))
  }

  onMount(() => {
    loadSavedPresets()
    fetchTasks(true)
    fetchSummary()
    listTaskProjects().then((p) => (projects = p))
    const unsubRealtime = subscribeToTaskChanges(() => {
      fetchTasks(false)
      fetchSummary()
    })
    return () => {
      clearTimeout(searchDebounceTimer)
      unsubRealtime()
    }
  })
</script>

<div class="space-y-6">
  <TaskSummaryBar {summary} loading={summaryLoading} onSelectFilter={handleSummaryPreset} />

  <TaskFilters {filters} {projects} onUpdate={handleFilterUpdate} onReset={handleResetFilters} />

  <div class="flex flex-wrap items-center justify-between gap-2 px-1">
    <div class="flex flex-wrap items-center gap-2">
      {#each savedPresets as preset (preset.id)}
        <div
          class="inline-flex items-center rounded-full border border-slate-200 bg-white text-xs font-semibold text-aspada-navy overflow-hidden"
        >
          <button
            type="button"
            onclick={() => applyPreset(preset)}
            class="px-3 py-1 hover:bg-slate-50 cursor-pointer"
          >
            {preset.name}
          </button>
          <button
            type="button"
            onclick={() => deletePreset(preset.id)}
            aria-label={`Delete saved filter ${preset.name}`}
            class="px-2 py-1 text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer border-l border-slate-100"
          >
            ×
          </button>
        </div>
      {/each}
    </div>

    {#if showSavePreset}
      <form onsubmit={handleSavePreset} class="flex items-center gap-2">
        <input
          type="text"
          bind:value={newPresetName}
          placeholder="Preset name..."
          aria-label="Filter preset name"
          class="!p-1.5 !px-3 !rounded-lg !text-xs w-40"
        />
        <button
          type="submit"
          class="px-3 py-1.5 rounded-lg bg-aspada-navy text-white text-xs font-bold cursor-pointer"
        >
          Save
        </button>
        <button
          type="button"
          onclick={() => (showSavePreset = false)}
          class="px-2 py-1.5 text-xs font-semibold text-aspada-steel cursor-pointer"
        >
          Cancel
        </button>
      </form>
    {:else}
      <button
        type="button"
        onclick={() => (showSavePreset = true)}
        class="inline-flex items-center gap-1 text-xs font-bold text-aspada-steel hover:text-aspada-navy cursor-pointer"
      >
        <span class="i-lucide-bookmark-plus text-xs" aria-hidden="true"></span>
        Save filter preset
      </button>
    {/if}
  </div>

  {#if initialLoading}
    <div class="space-y-3" aria-busy="true" aria-label="Loading tasks">
      {#each Array.from({ length: 4 }) as _, idx (idx)}
        <div class="h-28 rounded-2xl bg-white border border-slate-200 p-5 animate-pulse">
          <div class="h-5 w-1/3 bg-slate-200 rounded mb-3"></div>
          <div class="h-4 w-1/2 bg-slate-100 rounded"></div>
        </div>
      {/each}
    </div>
  {:else if permissionDenied}
    <div
      role="alert"
      class="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center space-y-2"
    >
      <span class="i-lucide-shield-alert text-3xl text-amber-700 inline-block" aria-hidden="true"
      ></span>
      <h2 class="text-lg font-bold text-amber-900">Access Restricted</h2>
      <p class="text-sm text-amber-800 max-w-md mx-auto">
        {errorMessage}
      </p>
    </div>
  {:else if errorMessage}
    <div role="alert" class="bg-red-50 border border-red-200 rounded-2xl p-8 text-center space-y-3">
      <span class="i-lucide-wifi-off text-3xl text-red-600 inline-block" aria-hidden="true"></span>
      <h2 class="text-lg font-bold text-red-900">Could not load tasks</h2>
      <p class="text-sm text-red-700 max-w-md mx-auto">{errorMessage}</p>
      <button
        type="button"
        onclick={() => fetchTasks(false)}
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-navy text-white text-sm font-semibold hover:bg-aspada-steel transition-colors cursor-pointer"
      >
        <span class="i-lucide-refresh-cw text-sm" aria-hidden="true"></span>
        Retry
      </button>
    </div>
  {:else if result.items.length === 0}
    <div class="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
      <span
        class="i-lucide-clipboard-check text-4xl text-aspada-steel/50 inline-block"
        aria-hidden="true"
      ></span>
      {#if hasActiveFilters}
        <h2 class="text-lg font-bold text-aspada-navy">No matching tasks</h2>
        <p class="text-sm text-aspada-steel max-w-md mx-auto">
          No assigned tasks match your current filters.
        </p>
        <button
          type="button"
          onclick={handleResetFilters}
          class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-silver/40 text-aspada-navy text-sm font-semibold hover:bg-aspada-silver/70 transition-colors cursor-pointer"
        >
          Clear filters
        </button>
      {:else}
        <h2 class="text-lg font-bold text-aspada-navy">No tasks assigned yet</h2>
        <p class="text-sm text-aspada-steel max-w-md mx-auto">
          Active tasks assigned to you will appear here.
        </p>
      {/if}
    </div>
  {:else}
    <div class="space-y-3">
      <div class="flex items-center justify-between text-xs font-semibold text-aspada-steel px-1">
        <span>
          Showing {result.items.length} of {result.totalItems} task{result.totalItems === 1
            ? ''
            : 's'}
        </span>
        {#if refreshing}
          <span class="inline-flex items-center gap-1.5 text-aspada-navy">
            <span class="i-lucide-loader-circle animate-spin text-sm" aria-hidden="true"></span>
            Updating...
          </span>
        {/if}
      </div>

      <div class="space-y-3" class:opacity-70={refreshing}>
        {#each result.items as task (task.id)}
          <TaskListItem
            {task}
            updating={Boolean(updatingIds[task.id])}
            onStatusChange={handleStatusChange}
          />
        {/each}
      </div>

      {#if result.totalPages > 1}
        <nav
          aria-label="Task pagination"
          class="flex items-center justify-between pt-3 border-t border-slate-200"
        >
          <p class="text-xs font-semibold text-aspada-steel">
            Page {result.page} of {result.totalPages}
          </p>
          <div class="flex items-center gap-2">
            <button
              type="button"
              disabled={result.page <= 1 || refreshing}
              onclick={() => goToPage(result.page - 1)}
              class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={result.page >= result.totalPages || refreshing}
              onclick={() => goToPage(result.page + 1)}
              class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </nav>
      {/if}
    </div>
  {/if}
</div>
