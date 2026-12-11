<script lang="ts">
  import { onMount } from 'svelte'
  import { listTaskActivities } from '../data/tasks.repository'
  import { TaskActivitiesActivityTypeOptions, type TaskActivityItem } from '../types/task.types'
  import { getTaskErrorMessage, isPermissionDeniedError } from '../utils/task.utils'

  interface Props {
    taskId: string
    currentUserId: string
  }

  let { taskId, currentUserId }: Props = $props()

  let activities = $state<TaskActivityItem[]>([])
  let page = $state(1)
  let totalPages = $state(1)
  let loading = $state(true)
  let loadingMore = $state(false)
  let errorMessage = $state<string | null>(null)
  let permissionDenied = $state(false)

  const ACTIVITY_LABELS: Record<
    TaskActivitiesActivityTypeOptions,
    { label: string; icon: string }
  > = {
    [TaskActivitiesActivityTypeOptions.created]: {
      label: 'Created task',
      icon: 'i-lucide-plus-circle',
    },
    [TaskActivitiesActivityTypeOptions.assigned]: {
      label: 'Assigned user',
      icon: 'i-lucide-user-plus',
    },
    [TaskActivitiesActivityTypeOptions.unassigned]: {
      label: 'Unassigned user',
      icon: 'i-lucide-user-minus',
    },
    [TaskActivitiesActivityTypeOptions.status_changed]: {
      label: 'Changed status',
      icon: 'i-lucide-refresh-cw',
    },
    [TaskActivitiesActivityTypeOptions.priority_changed]: {
      label: 'Changed priority',
      icon: 'i-lucide-flag',
    },
    [TaskActivitiesActivityTypeOptions.due_date_changed]: {
      label: 'Updated due date',
      icon: 'i-lucide-calendar',
    },
    [TaskActivitiesActivityTypeOptions.completed]: {
      label: 'Completed task',
      icon: 'i-lucide-check-circle-2',
    },
    [TaskActivitiesActivityTypeOptions.reopened]: {
      label: 'Reopened task',
      icon: 'i-lucide-rotate-ccw',
    },
  }

  function actorLabel(item: TaskActivityItem): string {
    if (item.expand?.actor?.name) return item.expand.actor.name
    if (item.expand?.actor?.email) return item.expand.actor.email
    if (!item.actor) return 'System'
    if (item.actor === currentUserId) return 'You'
    return `User (${item.actor.slice(0, 8)})`
  }

  function formatTimestamp(iso: string): string {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return ''
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  async function loadActivities(nextPage = 1, append = false) {
    if (append) {
      loadingMore = true
    } else {
      loading = true
    }
    errorMessage = null
    permissionDenied = false

    try {
      const res = await listTaskActivities(taskId, nextPage, 25)
      activities = append ? [...activities, ...res.items] : res.items
      page = res.page
      totalPages = res.totalPages
    } catch (err) {
      permissionDenied = isPermissionDeniedError(err)
      errorMessage = getTaskErrorMessage(err, 'Unable to load activity timeline.')
    } finally {
      loading = false
      loadingMore = false
    }
  }

  onMount(() => loadActivities(1, false))
</script>

<section
  aria-label="Task activity timeline"
  class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
>
  <div class="flex items-center justify-between gap-2">
    <h3 class="text-base font-bold text-aspada-navy flex items-center gap-2">
      <span class="i-lucide-history text-base text-aspada-steel" aria-hidden="true"></span>
      Activity Timeline
    </h3>
    <span class="text-[11px] font-semibold text-aspada-steel/70 uppercase tracking-wider">
      Read-only
    </span>
  </div>

  {#if loading}
    <div class="space-y-2" aria-busy="true">
      <div class="h-10 rounded-xl bg-slate-100 animate-pulse"></div>
      <div class="h-10 rounded-xl bg-slate-100 animate-pulse"></div>
    </div>
  {:else if permissionDenied}
    <p class="text-sm text-amber-800">{errorMessage}</p>
  {:else if errorMessage}
    <div
      class="flex items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-sm text-red-700"
    >
      <span>{errorMessage}</span>
      <button
        type="button"
        onclick={() => loadActivities(1, false)}
        class="font-bold underline cursor-pointer"
      >
        Retry
      </button>
    </div>
  {:else if activities.length === 0}
    <p class="text-sm text-aspada-steel/75">
      No activity recorded yet. System audit events will appear here automatically.
    </p>
  {:else}
    <ol class="space-y-3 border-l-2 border-slate-200 pl-4 ml-2">
      {#each activities as item (item.id)}
        {@const meta = item.activityType ? ACTIVITY_LABELS[item.activityType] : null}
        <li class="relative text-sm">
          <span
            class="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-aspada-steel border-2 border-white"
            aria-hidden="true"
          ></span>
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <p class="font-semibold text-aspada-navy">
              <span>{actorLabel(item)}</span>
              <span class="font-normal text-aspada-steel">
                {meta ? `· ${meta.label}` : '· Activity'}
              </span>
            </p>
            <time class="text-xs text-aspada-steel/70" datetime={item.created}>
              {formatTimestamp(item.created)}
            </time>
          </div>
          {#if item.description}
            <p class="text-xs text-aspada-steel mt-0.5">{item.description}</p>
          {/if}
        </li>
      {/each}
    </ol>

    {#if page < totalPages}
      <div class="text-center pt-1">
        <button
          type="button"
          disabled={loadingMore}
          onclick={() => loadActivities(page + 1, true)}
          class="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50 cursor-pointer disabled:opacity-50"
        >
          {loadingMore ? 'Loading...' : 'Load older activity'}
        </button>
      </div>
    {/if}
  {/if}
</section>
