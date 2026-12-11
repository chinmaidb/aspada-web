<script lang="ts">
  import { goto } from '$app/navigation'
  import { LazyLoad } from '$features/shared'
  import { marked } from 'marked'
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import {
    loadTaskActivityPanel,
    loadTaskChecklistPanel,
    loadTaskCommentsPanel,
    loadTaskWatchersPanel,
  } from '../lazy'
  import {
    deleteTask,
    getTaskById,
    listTaskAssignees,
    listTmsUsers,
    updateTask,
    updateTaskStatus,
  } from '../data/tasks.repository'
  import {
    TasksTaskStatusOptions,
    type TaskAssigneeItem,
    type TaskDetailResponse,
    type TaskUpsertInput,
    type TmsUserDirectoryItem,
  } from '../types/task.types'
  import {
    TASK_STATUS_META,
    formatTaskDate,
    getTaskDueState,
    getTaskErrorMessage,
    isPermissionDeniedError,
  } from '../utils/task.utils'
  import TaskAssigneesPanel from './TaskAssigneesPanel.svelte'
  import TaskForm from './TaskForm.svelte'
  import TaskPriorityBadge from './TaskPriorityBadge.svelte'
  import TaskStatusBadge from './TaskStatusBadge.svelte'

  interface Props {
    taskId: string
    currentUserId: string
    isAdmin: boolean
  }

  let { taskId, currentUserId, isAdmin }: Props = $props()

  let task = $state<TaskDetailResponse | null>(null)
  let assignees = $state<TaskAssigneeItem[]>([])
  let loading = $state(true)
  let assigneesLoading = $state(true)
  let errorMessage = $state<string | null>(null)
  let permissionDenied = $state(false)

  let isEditing = $state(false)
  let saving = $state(false)
  let editError = $state<string | null>(null)
  let updatingStatus = $state(false)
  let confirmDelete = $state(false)
  let deleting = $state(false)
  let directoryUsers = $state<TmsUserDirectoryItem[]>([])

  const userById = $derived(new Map(directoryUsers.map((u) => [u.id, u])))

  const isActiveAssignee = $derived(assignees.some((a) => a.user === currentUserId))
  const canUpdateStatus = $derived(isAdmin || isActiveAssignee)
  const dueState = $derived(task ? getTaskDueState(task) : 'none')

  const renderedDescription = $derived.by(() => {
    if (!task?.description) return ''
    return marked.parse(task.description, { async: false }) as string
  })

  function creatorLabel(record: TaskDetailResponse): string {
    if (record.expand?.createdBy?.name) return record.expand.createdBy.name
    if (record.expand?.createdBy?.email) return record.expand.createdBy.email
    if (!record.createdBy) return 'System'
    const dirUser = userById.get(record.createdBy)
    if (dirUser?.name) return dirUser.name
    if (record.createdBy === currentUserId) return 'You'
    return `User (${record.createdBy.slice(0, 8)})`
  }

  async function loadAssignees() {
    assigneesLoading = true
    try {
      assignees = await listTaskAssignees(taskId)
    } catch {
      assignees = []
    } finally {
      assigneesLoading = false
    }
  }

  async function loadTask() {
    loading = true
    errorMessage = null
    permissionDenied = false
    try {
      task = await getTaskById(taskId)
    } catch (err) {
      permissionDenied = isPermissionDeniedError(err)
      errorMessage = getTaskErrorMessage(err, 'Could not load task details.')
    } finally {
      loading = false
    }
  }

  async function handleStatusChange(nextStatus: TasksTaskStatusOptions) {
    if (!task || updatingStatus) return
    updatingStatus = true
    try {
      const updated = await updateTaskStatus(task.id, nextStatus)
      task = { ...task, ...updated }
      toast.success('Task status updated')
    } catch (err) {
      toast.error(getTaskErrorMessage(err, 'Failed to update task status.'))
      await loadTask()
    } finally {
      updatingStatus = false
    }
  }

  async function handleEditSubmit(payload: TaskUpsertInput) {
    if (!task || saving) return
    saving = true
    editError = null
    try {
      const updated = await updateTask(task.id, payload)
      task = { ...task, ...updated }
      isEditing = false
      toast.success('Task updated')
      await loadTask()
    } catch (err) {
      editError = getTaskErrorMessage(err, 'Failed to save changes.')
      toast.error(editError)
    } finally {
      saving = false
    }
  }

  async function handleDelete() {
    if (!task || deleting) return
    deleting = true
    try {
      await deleteTask(task.id)
      toast.success('Task deleted')
      await goto('/admin/tasks')
    } catch (err) {
      toast.error(getTaskErrorMessage(err, 'Failed to delete task.'))
      deleting = false
      confirmDelete = false
    }
  }

  onMount(async () => {
    loadTask()
    loadAssignees()
    directoryUsers = await listTmsUsers()
  })
</script>

<div class="space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <a
      href="/admin/tasks"
      class="inline-flex items-center gap-2 text-sm font-bold text-aspada-steel hover:text-aspada-navy transition-colors"
    >
      <span class="i-lucide-arrow-left text-base" aria-hidden="true"></span>
      Back to My Tasks
    </a>

    {#if task && isAdmin && !isEditing}
      <div class="flex items-center gap-2">
        <button
          type="button"
          onclick={() => {
            editError = null
            isEditing = true
          }}
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50 cursor-pointer"
        >
          <span class="i-lucide-pencil text-xs" aria-hidden="true"></span>
          Edit Task
        </button>

        {#if !confirmDelete}
          <button
            type="button"
            onclick={() => (confirmDelete = true)}
            class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
          >
            <span class="i-lucide-trash-2 text-xs" aria-hidden="true"></span>
            Delete
          </button>
        {/if}
      </div>
    {/if}
  </div>

  {#if confirmDelete && task}
    <div
      role="alertdialog"
      aria-label="Confirm task deletion"
      class="rounded-2xl border border-red-200 bg-red-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <p class="text-sm font-semibold text-red-900">
        Delete "{task.title}"? This action cannot be undone.
      </p>
      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          disabled={deleting}
          onclick={() => (confirmDelete = false)}
          class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-steel hover:bg-slate-50 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={deleting}
          onclick={handleDelete}
          class="px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer disabled:opacity-60"
        >
          {deleting ? 'Deleting...' : 'Confirm Delete'}
        </button>
      </div>
    </div>
  {/if}

  {#if loading}
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6" aria-busy="true">
      <div
        class="lg:col-span-2 h-80 rounded-2xl bg-white border border-slate-200 p-6 animate-pulse"
      >
        <div class="h-7 w-2/3 bg-slate-200 rounded mb-4"></div>
        <div class="h-4 w-full bg-slate-100 rounded mb-2"></div>
        <div class="h-4 w-4/5 bg-slate-100 rounded"></div>
      </div>
      <div class="h-80 rounded-2xl bg-white border border-slate-200 p-6 animate-pulse"></div>
    </div>
  {:else if permissionDenied}
    <div
      role="alert"
      class="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center space-y-2"
    >
      <span class="i-lucide-shield-alert text-3xl text-amber-700 inline-block" aria-hidden="true"
      ></span>
      <h2 class="text-lg font-bold text-amber-900">Access Restricted</h2>
      <p class="text-sm text-amber-800 max-w-md mx-auto">{errorMessage}</p>
    </div>
  {:else if errorMessage || !task}
    <div role="alert" class="bg-red-50 border border-red-200 rounded-2xl p-8 text-center space-y-3">
      <span class="i-lucide-alert-circle text-3xl text-red-600 inline-block" aria-hidden="true"
      ></span>
      <h2 class="text-lg font-bold text-red-900">Task Unavailable</h2>
      <p class="text-sm text-red-700 max-w-md mx-auto">
        {errorMessage || 'Task not found.'}
      </p>
      <button
        type="button"
        onclick={loadTask}
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-navy text-white text-sm font-semibold hover:bg-aspada-steel cursor-pointer"
      >
        Retry
      </button>
    </div>
  {:else if isEditing}
    <section class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
      <h2 class="text-xl font-bold text-aspada-navy">Edit Task</h2>
      <TaskForm
        initialTask={task}
        submitting={saving}
        serverError={editError}
        onSubmit={handleEditSubmit}
        onCancel={() => (isEditing = false)}
      />
    </section>
  {:else}
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <div class="lg:col-span-2 space-y-6">
        <section class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div class="space-y-3">
            <div class="flex flex-wrap items-center gap-2">
              <TaskStatusBadge status={task.taskStatus} />
              <TaskPriorityBadge priority={task.priority} />
              {#if dueState === 'overdue'}
                <span
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border bg-red-50 text-red-700 border-red-200"
                >
                  <span class="i-lucide-alert-triangle text-xs" aria-hidden="true"></span>
                  Overdue
                </span>
              {:else if dueState === 'due_soon'}
                <span
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border bg-amber-50 text-amber-800 border-amber-200"
                >
                  <span class="i-lucide-clock text-xs" aria-hidden="true"></span>
                  Due Soon
                </span>
              {/if}
              {#if task.isArchived}
                <span
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border bg-slate-100 text-slate-700 border-slate-200"
                >
                  <span class="i-lucide-archive text-xs" aria-hidden="true"></span>
                  Archived
                </span>
              {/if}
            </div>

            <h2 class="text-2xl font-extrabold text-aspada-navy tracking-tight">
              {task.title}
            </h2>

            {#if task.voucher}
              <div class="pt-1">
                <a
                  href="/admin/finance/vouchers/{task.voucher}"
                  class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-aspada-navy/20 bg-aspada-cream/70 text-xs font-bold text-aspada-navy hover:bg-aspada-silver/40 transition-colors"
                >
                  <span
                    class="i-lucide-receipt-indian-rupee text-sm text-aspada-steel"
                    aria-hidden="true"
                  ></span>
                  <span>
                    Linked Voucher:
                    {task.expand?.voucher?.voucherNo || task.voucher.slice(0, 8).toUpperCase()}
                    {#if task.expand?.voucher?.partyName}
                      — {task.expand.voucher.partyName}
                    {/if}
                  </span>
                  <span class="i-lucide-arrow-up-right text-xs" aria-hidden="true"></span>
                </a>
              </div>
            {/if}

            {#if task.expand?.labels && task.expand.labels.length > 0}
              <div class="flex flex-wrap items-center gap-1.5">
                {#each task.expand.labels as lbl (lbl.id)}
                  <span
                    class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-slate-200 bg-slate-50 text-aspada-navy"
                  >
                    {#if lbl.color}
                      <span
                        class="w-2 h-2 rounded-full shrink-0"
                        style={`background-color: ${lbl.color}`}
                        aria-hidden="true"
                      ></span>
                    {/if}
                    {lbl.name}
                  </span>
                {/each}
              </div>
            {/if}
          </div>

          <div class="border-t border-slate-100 pt-4">
            <h3 class="text-xs font-bold uppercase tracking-wider text-aspada-steel/70 mb-2">
              Description
            </h3>
            {#if renderedDescription}
              <div class="prose prose-slate max-w-none text-sm">
                <!-- eslint-disable-next-line svelte/no-at-html-tags -- Task description authored via Milkdown/CMS -->
                {@html renderedDescription}
              </div>
            {:else}
              <p class="text-sm text-aspada-steel/70 italic">No description provided.</p>
            {/if}
          </div>
        </section>

        <LazyLoad
          loader={loadTaskChecklistPanel}
          props={{
            taskId: task.id,
            currentUserId,
            isAdmin,
            canEdit: canUpdateStatus,
          }}
          minHeight="180px"
        />

        <LazyLoad
          loader={loadTaskCommentsPanel}
          props={{
            taskId: task.id,
            currentUserId,
            isAdmin,
            canComment: canUpdateStatus,
          }}
          minHeight="220px"
        />

        <LazyLoad
          loader={loadTaskActivityPanel}
          props={{
            taskId: task.id,
            currentUserId,
          }}
          minHeight="160px"
        />
      </div>

      <aside class="space-y-6">
        <section
          aria-label="Task metadata"
          class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
        >
          <h2 class="text-base font-bold text-aspada-navy">Details</h2>

          {#if canUpdateStatus}
            <div>
              <label
                for="detail-task-status"
                class="block text-xs font-bold text-aspada-steel mb-1"
              >
                Status
              </label>
              <select
                id="detail-task-status"
                value={task.taskStatus || TasksTaskStatusOptions.backlog}
                disabled={updatingStatus}
                onchange={(e) =>
                  handleStatusChange(e.currentTarget.value as TasksTaskStatusOptions)}
                class="!p-2.5 !pr-9 !rounded-xl !text-sm disabled:opacity-60"
              >
                {#each Object.entries(TASK_STATUS_META) as [value, meta] (value)}
                  <option {value}>{meta.label}</option>
                {/each}
              </select>
            </div>
          {/if}

          <dl class="space-y-3 text-sm pt-2 border-t border-slate-100">
            <div class="flex justify-between gap-4">
              <dt class="text-aspada-steel/80 font-medium">Project</dt>
              <dd class="font-semibold text-aspada-navy text-right">
                {#if task.expand?.project?.title}
                  <span
                    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-aspada-silver/40 text-aspada-navy border border-aspada-steel/15"
                  >
                    <span class="i-lucide-building-2 text-xs" aria-hidden="true"></span>
                    {task.expand.project.title}
                  </span>
                {:else if task.project}
                  <span class="font-mono text-xs text-aspada-steel">{task.project}</span>
                {:else}
                  <span class="text-aspada-steel/70">Ad-hoc</span>
                {/if}
              </dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="text-aspada-steel/80 font-medium">Start Date</dt>
              <dd class="font-semibold text-aspada-navy">
                {task.startDate ? formatTaskDate(task.startDate) : 'Not set'}
              </dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="text-aspada-steel/80 font-medium">Due Date</dt>
              <dd class="font-semibold text-aspada-navy">
                {task.dueDate ? formatTaskDate(task.dueDate) : 'Not set'}
              </dd>
            </div>
            {#if task.completedAt}
              <div class="flex justify-between gap-4">
                <dt class="text-aspada-steel/80 font-medium">Completed</dt>
                <dd class="font-semibold text-emerald-700">{formatTaskDate(task.completedAt)}</dd>
              </div>
            {/if}
            <div class="flex justify-between gap-4">
              <dt class="text-aspada-steel/80 font-medium">Created By</dt>
              <dd class="font-semibold text-aspada-navy">{creatorLabel(task)}</dd>
            </div>
            {#if task.parentTask}
              <div class="flex justify-between gap-4">
                <dt class="text-aspada-steel/80 font-medium">Parent Task</dt>
                <dd>
                  <a
                    href={`/admin/tasks/${task.parentTask}`}
                    class="font-semibold text-aspada-steel hover:text-aspada-navy underline"
                  >
                    {task.expand?.parentTask?.title || task.parentTask}
                  </a>
                </dd>
              </div>
            {/if}
            <div class="flex justify-between gap-4">
              <dt class="text-aspada-steel/80 font-medium">Task ID</dt>
              <dd class="font-mono text-xs text-aspada-steel">{task.id}</dd>
            </div>
          </dl>
        </section>

        <TaskAssigneesPanel
          taskId={task.id}
          {currentUserId}
          {isAdmin}
          {assignees}
          loading={assigneesLoading}
          onRefresh={loadAssignees}
        />

        <LazyLoad
          loader={loadTaskWatchersPanel}
          mode="immediate"
          props={{
            taskId: task.id,
            currentUserId,
            isAdmin,
            canWatchSelf: canUpdateStatus,
          }}
          minHeight="140px"
        />
      </aside>
    </div>
  {/if}
</div>
