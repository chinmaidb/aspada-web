<script lang="ts">
  import { onMount } from 'svelte'
  import { listTaskProjects, listTasksForCalendar } from '../data/tasks.repository'
  import type { ProjectsResponse, TaskListItemResponse } from '../types/task.types'
  import {
    TASK_STATUS_META,
    getTaskDueState,
    getTaskErrorMessage,
    isPermissionDeniedError,
  } from '../utils/task.utils'
  import TaskStatusBadge from './TaskStatusBadge.svelte'

  interface Props {
    userId: string
  }

  let { userId }: Props = $props()

  const now = new Date()
  let year = $state(now.getFullYear())
  let month = $state(now.getMonth())
  let scope = $state<'my' | 'all'>('my')
  let project = $state<string>('all')

  let projects = $state<Array<Pick<ProjectsResponse, 'id' | 'title'>>>([])
  let tasks = $state<TaskListItemResponse[]>([])
  let loading = $state(true)
  let errorMessage = $state<string | null>(null)
  let permissionDenied = $state(false)

  const monthLabel = $derived(
    new Date(year, month, 1).toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    })
  )

  const calendarDays = $derived.by(() => {
    const firstDayOfMonth = new Date(year, month, 1)
    const startWeekday = firstDayOfMonth.getDay() // 0 = Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const cells: Array<{ date: Date | null; key: string }> = []
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ date: null, key: `pad-start-${i}` })
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day)
      cells.push({
        date: d,
        key: `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      })
    }
    return cells
  })

  const tasksByDay = $derived.by(() => {
    const map: Record<string, TaskListItemResponse[]> = {}
    for (const task of tasks) {
      if (!task.dueDate) continue
      const d = new Date(task.dueDate)
      if (Number.isNaN(d.getTime())) continue
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      if (!map[key]) map[key] = []
      map[key].push(task)
    }
    return map
  })

  async function loadMonth() {
    loading = true
    errorMessage = null
    permissionDenied = false
    const monthStart = new Date(year, month, 1, 0, 0, 0, 0)
    const monthEnd = new Date(year, month + 1, 0, 23, 59, 59, 999)

    try {
      tasks = await listTasksForCalendar({ userId, monthStart, monthEnd, scope, project })
    } catch (err) {
      permissionDenied = isPermissionDeniedError(err)
      errorMessage = getTaskErrorMessage(err, 'Unable to load calendar tasks.')
    } finally {
      loading = false
    }
  }

  function shiftMonth(delta: number) {
    const next = new Date(year, month + delta, 1)
    year = next.getFullYear()
    month = next.getMonth()
    loadMonth()
  }

  function goToday() {
    const t = new Date()
    year = t.getFullYear()
    month = t.getMonth()
    loadMonth()
  }

  onMount(() => {
    loadMonth()
    listTaskProjects().then((p) => (projects = p))
  })
</script>

<div class="space-y-5">
  <section
    aria-label="Calendar controls"
    class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3"
  >
    <div class="flex items-center gap-2">
      <button
        type="button"
        onclick={() => shiftMonth(-1)}
        aria-label="Previous month"
        class="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-aspada-navy cursor-pointer"
      >
        <span class="i-lucide-chevron-left text-base block" aria-hidden="true"></span>
      </button>
      <h2 class="text-lg font-extrabold text-aspada-navy min-w-44 text-center">{monthLabel}</h2>
      <button
        type="button"
        onclick={() => shiftMonth(1)}
        aria-label="Next month"
        class="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-aspada-navy cursor-pointer"
      >
        <span class="i-lucide-chevron-right text-base block" aria-hidden="true"></span>
      </button>
      <button
        type="button"
        onclick={goToday}
        class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-aspada-steel hover:bg-slate-50 cursor-pointer"
      >
        Today
      </button>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <div class="w-44">
        <label for="calendar-project" class="sr-only">Filter by project</label>
        <select
          id="calendar-project"
          value={project}
          onchange={(e) => {
            project = e.currentTarget.value
            loadMonth()
          }}
          class="!p-2 !pr-8 !rounded-xl !text-xs !font-bold"
        >
          <option value="all">All projects</option>
          <option value="unassigned">Ad-hoc (No project)</option>
          {#each projects as proj (proj.id)}
            <option value={proj.id}>{proj.title}</option>
          {/each}
        </select>
      </div>

      <div class="w-44">
        <label for="calendar-scope" class="sr-only">Calendar scope</label>
        <select
          id="calendar-scope"
          value={scope}
          onchange={(e) => {
            scope = e.currentTarget.value as 'my' | 'all'
            loadMonth()
          }}
          class="!p-2 !pr-8 !rounded-xl !text-xs !font-bold"
        >
          <option value="my">My Assigned</option>
          <option value="all">All Visible Tasks</option>
        </select>
      </div>
    </div>
  </section>

  {#if loading}
    <div
      class="h-96 rounded-2xl bg-white border border-slate-200 animate-pulse"
      aria-busy="true"
    ></div>
  {:else if permissionDenied}
    <div role="alert" class="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center">
      <p class="text-sm font-semibold text-amber-900">{errorMessage}</p>
    </div>
  {:else if errorMessage}
    <div role="alert" class="bg-red-50 border border-red-200 rounded-2xl p-8 text-center space-y-3">
      <p class="text-sm font-semibold text-red-800">{errorMessage}</p>
      <button
        type="button"
        onclick={loadMonth}
        class="px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs font-bold cursor-pointer"
      >
        Retry
      </button>
    </div>
  {:else}
    <div class="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-sm overflow-x-auto">
      <div class="min-w-[680px]">
        <div class="grid grid-cols-7 gap-2 pb-2 border-b border-slate-200 text-center">
          {#each ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as weekday (weekday)}
            <div class="text-xs font-bold uppercase tracking-wider text-aspada-steel/70">
              {weekday}
            </div>
          {/each}
        </div>

        <div class="grid grid-cols-7 gap-2 pt-2">
          {#each calendarDays as cell (cell.key)}
            {#if !cell.date}
              <div class="min-h-28 rounded-xl bg-slate-50/50"></div>
            {:else}
              {@const dayTasks = tasksByDay[cell.key] || []}
              {@const isToday =
                cell.date.getDate() === now.getDate() &&
                cell.date.getMonth() === now.getMonth() &&
                cell.date.getFullYear() === now.getFullYear()}
              <div
                class="min-h-28 rounded-xl border p-2 space-y-1.5 {isToday
                  ? 'border-aspada-gold bg-amber-50/30'
                  : 'border-slate-200 bg-white'}"
              >
                <div class="flex items-center justify-between">
                  <span
                    class="text-xs font-bold {isToday ? 'text-aspada-navy' : 'text-aspada-steel'}"
                  >
                    {cell.date.getDate()}
                  </span>
                  {#if dayTasks.length > 0}
                    <span class="text-[10px] font-bold text-aspada-steel/70">
                      {dayTasks.length}
                    </span>
                  {/if}
                </div>

                <div class="space-y-1">
                  {#each dayTasks as task (task.id)}
                    {@const dueState = getTaskDueState(task)}
                    <a
                      href={`/admin/tasks/${task.id}`}
                      title={`${task.title} (${TASK_STATUS_META[task.taskStatus || 'backlog'].label})`}
                      class="block rounded-lg px-2 py-1 text-[11px] font-semibold truncate border transition-colors {dueState ===
                      'overdue'
                        ? 'bg-red-50 text-red-800 border-red-200 hover:bg-red-100'
                        : dueState === 'completed'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-aspada-silver/30 text-aspada-navy border-aspada-steel/15 hover:bg-aspada-silver/60'}"
                    >
                      {task.title}
                    </a>
                  {/each}
                </div>
              </div>
            {/if}
          {/each}
        </div>
      </div>
    </div>

    {#if tasks.length === 0}
      <p class="text-sm text-center text-aspada-steel">
        No tasks with due dates in {monthLabel}.
      </p>
    {:else}
      <section class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
        <h3 class="text-xs font-bold uppercase tracking-wider text-aspada-steel">
          Due in {monthLabel} ({tasks.length})
        </h3>
        <div class="divide-y divide-slate-100">
          {#each tasks as task (task.id)}
            <a
              href={`/admin/tasks/${task.id}`}
              class="py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 px-2 rounded-lg"
            >
              <span class="text-sm font-semibold text-aspada-navy truncate">{task.title}</span>
              <TaskStatusBadge status={task.taskStatus} />
            </a>
          {/each}
        </div>
      </section>
    {/if}
  {/if}
</div>
