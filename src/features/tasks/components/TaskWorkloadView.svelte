<script lang="ts">
  import { onMount } from 'svelte'
  import {
    listActiveAssignmentsForWorkload,
    listTmsUsers,
    type WorkloadAssignmentRecord,
  } from '../data/tasks.repository'
  import {
    TasksTaskStatusOptions,
    type TasksResponse,
    type TmsUserDirectoryItem,
  } from '../types/task.types'
  import {
    getTaskDueState,
    getTaskErrorMessage,
    isPermissionDeniedError,
  } from '../utils/task.utils'
  import TaskStatusBadge from './TaskStatusBadge.svelte'

  interface Props {
    currentUserId: string
  }

  let { currentUserId }: Props = $props()

  let assignments = $state<WorkloadAssignmentRecord[]>([])
  let totalItems = $state(0)
  let loading = $state(true)
  let errorMessage = $state<string | null>(null)
  let permissionDenied = $state(false)
  let directoryUsers = $state<TmsUserDirectoryItem[]>([])

  const userById = $derived(new Map(directoryUsers.map((u) => [u.id, u])))

  interface WorkloadGroup {
    userId: string
    label: string
    tasks: TasksResponse[]
    activeCount: number
    overdueCount: number
    lockedCount: number
    doneCount: number
  }

  const groups = $derived.by(() => {
    const byUser = new Map<string, WorkloadGroup>()

    for (const row of assignments) {
      const task = row.expand?.task
      if (!task || task.isArchived) continue

      const existing = byUser.get(row.user)
      const label =
        row.expand?.user?.name ||
        row.expand?.user?.email ||
        userById.get(row.user)?.name ||
        (row.user === currentUserId ? 'You' : `User (${row.user.slice(0, 8)})`)

      const group: WorkloadGroup = existing ?? {
        userId: row.user,
        label,
        tasks: [],
        activeCount: 0,
        overdueCount: 0,
        lockedCount: 0,
        doneCount: 0,
      }

      if (!group.tasks.some((t) => t.id === task.id)) {
        group.tasks.push(task)
        const dueState = getTaskDueState(task)
        if (
          task.taskStatus !== TasksTaskStatusOptions.done &&
          task.taskStatus !== TasksTaskStatusOptions.cancelled
        ) {
          group.activeCount += 1
        }
        if (dueState === 'overdue') group.overdueCount += 1
        if (task.taskStatus === TasksTaskStatusOptions.locked) group.lockedCount += 1
        if (task.taskStatus === TasksTaskStatusOptions.done) group.doneCount += 1
      }

      byUser.set(row.user, group)
    }

    return Array.from(byUser.values()).sort((a, b) => b.activeCount - a.activeCount)
  })

  async function loadWorkload() {
    loading = true
    errorMessage = null
    permissionDenied = false
    try {
      const res = await listActiveAssignmentsForWorkload()
      assignments = res.assignments
      totalItems = res.totalItems
    } catch (err) {
      permissionDenied = isPermissionDeniedError(err)
      errorMessage = getTaskErrorMessage(err, 'Unable to load team workload.')
    } finally {
      loading = false
    }
  }

  onMount(async () => {
    const [, users] = await Promise.all([loadWorkload(), listTmsUsers()])
    directoryUsers = users
  })
</script>

<div class="space-y-5">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <p class="text-sm text-aspada-steel">
      Active task distribution across visible team assignments.
    </p>
    <button
      type="button"
      onclick={loadWorkload}
      class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50 cursor-pointer"
    >
      Refresh
    </button>
  </div>

  {#if totalItems > assignments.length}
    <p class="text-xs font-semibold text-aspada-steel">
      Showing {assignments.length} of {totalItems} active assignments.
    </p>
  {/if}

  {#if loading}
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4" aria-busy="true">
      <div class="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse"></div>
      <div class="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse"></div>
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
        onclick={loadWorkload}
        class="px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs font-bold cursor-pointer"
      >
        Retry
      </button>
    </div>
  {:else if groups.length === 0}
    <div class="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
      <h2 class="text-lg font-bold text-aspada-navy">No active workload data</h2>
      <p class="text-sm text-aspada-steel">
        Active task assignments visible to your account will appear here.
      </p>
    </div>
  {:else}
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {#each groups as group (group.userId)}
        <section
          aria-label={`Workload for ${group.label}`}
          class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
        >
          <header
            class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3"
          >
            <div>
              <h2 class="text-base font-bold text-aspada-navy">{group.label}</h2>
              <p class="text-xs text-aspada-steel/70 font-mono">{group.userId}</p>
            </div>
            <div class="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span class="px-2.5 py-1 rounded-full bg-aspada-silver/40 text-aspada-navy">
                {group.activeCount} active
              </span>
              {#if group.overdueCount > 0}
                <span class="px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
                  {group.overdueCount} overdue
                </span>
              {/if}
              {#if group.lockedCount > 0}
                <span
                  class="px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200"
                >
                  {group.lockedCount} locked
                </span>
              {/if}
            </div>
          </header>

          <ul class="space-y-2 max-h-64 overflow-y-auto pr-1">
            {#each group.tasks as task (task.id)}
              <li class="flex items-center justify-between gap-2 text-sm">
                <a
                  href={`/admin/tasks/${task.id}`}
                  class="font-semibold text-aspada-navy hover:text-aspada-steel truncate"
                >
                  {task.title}
                </a>
                <TaskStatusBadge status={task.taskStatus} />
              </li>
            {/each}
          </ul>
        </section>
      {/each}
    </div>
  {/if}
</div>
