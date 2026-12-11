<script lang="ts">
  import { onMount } from 'svelte'
  import { loadMilkdownEditor } from '$features/shared/lazy'
  import { listTaskLabels, listTaskProjects } from '../data/tasks.repository'
  import { taskUpsertSchema } from '../schemas/task.schemas'
  import {
    TasksPriorityOptions,
    TasksTaskStatusOptions,
    type ProjectsResponse,
    type TaskDetailResponse,
    type TaskLabelsResponse,
    type TaskUpsertInput,
  } from '../types/task.types'
  import { TASK_PRIORITY_META, TASK_STATUS_META } from '../utils/task.utils'

  interface Props {
    initialTask?: TaskDetailResponse | null
    submitLabel?: string
    submitting?: boolean
    serverError?: string | null
    onSubmit: (payload: TaskUpsertInput) => Promise<void> | void
    onCancel?: () => void
  }

  let {
    initialTask = null,
    submitLabel = initialTask ? 'Save Changes' : 'Create Task',
    submitting = false,
    serverError = null,
    onSubmit,
    onCancel,
  }: Props = $props()

  function toDateInputValue(iso?: string): string {
    if (!iso) return ''
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return ''
    return d.toISOString().slice(0, 10)
  }

  let title = $state('')
  let description = $state('')
  let taskStatus = $state<TasksTaskStatusOptions>(TasksTaskStatusOptions.todo)
  let priority = $state<TasksPriorityOptions>(TasksPriorityOptions.medium)
  let startDate = $state('')
  let dueDate = $state('')
  let project = $state('')
  let parentTask = $state('')
  let position = $state(0)
  let isArchived = $state(false)
  let labels = $state<string[]>([])
  let availableLabels = $state<TaskLabelsResponse[]>([])
  let availableProjects = $state<Array<Pick<ProjectsResponse, 'id' | 'title'>>>([])
  let showAdvanced = $state(false)

  let fieldErrors = $state<Record<string, string>>({})

  onMount(async () => {
    const [lbls, projs] = await Promise.all([listTaskLabels(), listTaskProjects()])
    availableLabels = lbls
    availableProjects = projs
  })

  function toggleLabel(labelId: string) {
    if (labels.includes(labelId)) {
      labels = labels.filter((id) => id !== labelId)
    } else if (labels.length < 10) {
      labels = [...labels, labelId]
    }
  }

  $effect(() => {
    if (initialTask) {
      title = initialTask.title || ''
      description = initialTask.description || ''
      taskStatus = initialTask.taskStatus || TasksTaskStatusOptions.todo
      priority = initialTask.priority || TasksPriorityOptions.medium
      startDate = toDateInputValue(initialTask.startDate)
      dueDate = toDateInputValue(initialTask.dueDate)
      project = initialTask.project || ''
      parentTask = initialTask.parentTask || ''
      position = initialTask.position ?? 0
      isArchived = Boolean(initialTask.isArchived)
      labels = Array.isArray(initialTask.labels) ? [...initialTask.labels] : []
      if (initialTask.parentTask || (initialTask.position ?? 0) > 0 || initialTask.isArchived) {
        showAdvanced = true
      }
    }
  })

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault()
    if (submitting) return

    fieldErrors = {}
    const candidate = {
      title,
      description,
      taskStatus,
      priority,
      startDate,
      dueDate,
      project,
      parentTask,
      position,
      isArchived,
      labels,
    }

    const parsed = taskUpsertSchema.safeParse(candidate)
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form')
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message
        }
      }
      fieldErrors = nextErrors
      return
    }

    await onSubmit(parsed.data)
  }
</script>

<form onsubmit={handleSubmit} class="space-y-6" novalidate>
  {#if serverError}
    <div
      role="alert"
      class="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
    >
      {serverError}
    </div>
  {/if}

  <div>
    <label for="task-title" class="block text-sm font-bold text-aspada-navy mb-1.5">
      Title <span class="text-red-500" aria-hidden="true">*</span>
    </label>
    <input
      id="task-title"
      type="text"
      bind:value={title}
      required
      aria-invalid={Boolean(fieldErrors.title)}
      aria-describedby={fieldErrors.title ? 'task-title-error' : undefined}
      placeholder="e.g. Finalize site inspection checklist"
      class="!p-3.5 !rounded-xl"
    />
    {#if fieldErrors.title}
      <p id="task-title-error" class="mt-1.5 text-xs font-semibold text-red-600">
        {fieldErrors.title}
      </p>
    {/if}
  </div>

  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <div>
      <label for="task-status" class="block text-sm font-bold text-aspada-navy mb-1.5">
        Status
      </label>
      <select id="task-status" bind:value={taskStatus} class="!p-3 !pr-9 !rounded-xl">
        {#each Object.entries(TASK_STATUS_META) as [value, meta] (value)}
          <option {value}>{meta.label}</option>
        {/each}
      </select>
    </div>

    <div>
      <label for="task-priority" class="block text-sm font-bold text-aspada-navy mb-1.5">
        Priority
      </label>
      <select id="task-priority" bind:value={priority} class="!p-3 !pr-9 !rounded-xl">
        {#each Object.entries(TASK_PRIORITY_META) as [value, meta] (value)}
          <option {value}>{meta.label}</option>
        {/each}
      </select>
    </div>
  </div>

  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <div>
      <label for="task-start-date" class="block text-sm font-bold text-aspada-navy mb-1.5">
        Start Date
      </label>
      <input
        id="task-start-date"
        type="date"
        bind:value={startDate}
        class="w-full p-3 bg-aspada-silver/30 border border-aspada-steel/20 rounded-xl font-semibold text-aspada-navy outline-none focus:bg-white focus:border-aspada-gold/50 focus:ring-4 focus:ring-aspada-gold/15"
      />
    </div>

    <div>
      <label for="task-due-date" class="block text-sm font-bold text-aspada-navy mb-1.5">
        Due Date
      </label>
      <input
        id="task-due-date"
        type="date"
        bind:value={dueDate}
        aria-invalid={Boolean(fieldErrors.dueDate)}
        aria-describedby={fieldErrors.dueDate ? 'task-due-error' : undefined}
        class="w-full p-3 bg-aspada-silver/30 border border-aspada-steel/20 rounded-xl font-semibold text-aspada-navy outline-none focus:bg-white focus:border-aspada-gold/50 focus:ring-4 focus:ring-aspada-gold/15"
      />
      {#if fieldErrors.dueDate}
        <p id="task-due-error" class="mt-1.5 text-xs font-semibold text-red-600">
          {fieldErrors.dueDate}
        </p>
      {/if}
    </div>
  </div>

  <div>
    <label for="task-project" class="block text-sm font-bold text-aspada-navy mb-1.5">
      Project <span class="text-xs font-normal text-aspada-steel">(Optional)</span>
    </label>
    <select id="task-project" bind:value={project} class="!p-3 !pr-9 !rounded-xl">
      <option value="">No project (Ad-hoc task)</option>
      {#each availableProjects as proj (proj.id)}
        <option value={proj.id}>{proj.title}</option>
      {/each}
    </select>
  </div>

  <div>
    <span class="block text-sm font-bold text-aspada-navy mb-1.5">Description</span>
    <div class="prose max-w-none">
      {#key initialTask?.id ?? 'new'}
        {#await loadMilkdownEditor()}
          <div class="w-full min-h-40 p-4 bg-slate-100 rounded-xl animate-pulse"></div>
        {:then { default: MilkdownEditor }}
          <MilkdownEditor
            bind:value={description}
            class="w-full min-h-40 p-4 bg-slate-50 border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-aspada-gold focus-within:bg-white transition-all"
            placeholder="Add context, acceptance criteria, or notes..."
          />
        {/await}
      {/key}
    </div>
  </div>

  {#if availableLabels.length > 0}
    <div>
      <span class="block text-sm font-bold text-aspada-navy mb-1.5">Labels</span>
      <div class="flex flex-wrap gap-2">
        {#each availableLabels as lbl (lbl.id)}
          {@const selected = labels.includes(lbl.id)}
          <button
            type="button"
            onclick={() => toggleLabel(lbl.id)}
            aria-pressed={selected}
            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer {selected
              ? 'bg-aspada-navy text-white border-aspada-navy'
              : 'bg-white text-aspada-steel border-slate-200 hover:bg-slate-50'}"
          >
            {#if lbl.color}
              <span
                class="w-2 h-2 rounded-full shrink-0"
                style={`background-color: ${lbl.color}`}
                aria-hidden="true"
              ></span>
            {/if}
            {lbl.name}
          </button>
        {/each}
      </div>
    </div>
  {/if}

  <div class="border-t border-slate-200 pt-4">
    <button
      type="button"
      onclick={() => (showAdvanced = !showAdvanced)}
      aria-expanded={showAdvanced}
      class="inline-flex items-center gap-2 text-xs font-bold text-aspada-steel hover:text-aspada-navy cursor-pointer"
    >
      <span
        class={showAdvanced ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'}
        aria-hidden="true"
      ></span>
      {showAdvanced ? 'Hide optional fields' : 'Show optional fields (parent task, order, archive)'}
    </button>

    {#if showAdvanced}
      <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label for="task-parent" class="block text-xs font-bold text-aspada-steel mb-1">
            Parent Task ID
          </label>
          <input
            id="task-parent"
            type="text"
            bind:value={parentTask}
            placeholder="Optional parent task record ID"
            class="!p-2.5 !rounded-xl !text-sm"
          />
        </div>

        <div>
          <label for="task-position" class="block text-xs font-bold text-aspada-steel mb-1">
            Position
          </label>
          <input
            id="task-position"
            type="number"
            min="0"
            bind:value={position}
            class="!p-2.5 !rounded-xl !text-sm"
          />
        </div>

        <div class="sm:col-span-2">
          <label
            class="inline-flex items-center gap-2 text-sm font-semibold text-aspada-navy cursor-pointer"
          >
            <input
              type="checkbox"
              bind:checked={isArchived}
              class="rounded border-slate-300 text-aspada-navy focus:ring-aspada-gold"
            />
            Archive this task
          </label>
        </div>
      </div>
    {/if}
  </div>

  <div class="flex flex-wrap items-center justify-end gap-3 pt-2">
    {#if onCancel}
      <button
        type="button"
        disabled={submitting}
        onclick={onCancel}
        class="px-5 py-3 rounded-xl border border-slate-200 bg-white text-sm font-bold text-aspada-steel hover:bg-slate-50 cursor-pointer disabled:opacity-50"
      >
        Cancel
      </button>
    {/if}

    <button
      type="submit"
      disabled={submitting}
      class="!px-6 !py-3 !rounded-xl !text-sm disabled:opacity-60 cursor-pointer"
    >
      {submitting ? 'Saving...' : submitLabel}
    </button>
  </div>
</form>
