<script lang="ts">
  import { goto } from '$app/navigation'
  import { LazyLoad } from '$features/shared'
  import { createTask } from '$features/tasks/data/tasks.repository'
  import { loadTaskForm } from '$features/tasks/lazy'
  import type { TaskUpsertInput } from '$features/tasks/types/task.types'
  import { getTaskErrorMessage } from '$features/tasks/utils/task.utils'
  import { UsersRoleOptions } from '$types/pocketbase-types'
  import toast from 'svelte-french-toast'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  const isAdmin = $derived(data.user?.role === UsersRoleOptions.admin)

  let submitting = $state(false)
  let serverError = $state<string | null>(null)

  async function handleCreate(payload: TaskUpsertInput) {
    if (submitting) return
    submitting = true
    serverError = null

    try {
      const created = await createTask(payload)
      toast.success('Task created')
      await goto(`/admin/tasks/${created.id}`)
    } catch (err) {
      serverError = getTaskErrorMessage(err, 'Unable to create task.')
      toast.error(serverError)
      submitting = false
    }
  }
</script>

<div class="space-y-6 max-w-3xl">
  <div>
    <a
      href="/admin/tasks"
      class="inline-flex items-center gap-2 text-sm font-bold text-aspada-steel hover:text-aspada-navy transition-colors"
    >
      <span class="i-lucide-arrow-left text-base" aria-hidden="true"></span>
      Back to My Tasks
    </a>
  </div>

  {#if !isAdmin}
    <section
      role="alert"
      class="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center space-y-2"
    >
      <span class="i-lucide-shield-alert text-3xl text-amber-700 inline-block" aria-hidden="true"
      ></span>
      <h2 class="text-lg font-bold text-amber-900">Admin Access Required</h2>
      <p class="text-sm text-amber-800 max-w-md mx-auto">
        Only administrators can create new tasks. You can update the status of tasks assigned to you
        from My Tasks.
      </p>
    </section>
  {:else}
    <section class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
      <div>
        <h2 class="text-xl font-extrabold text-aspada-navy">Create Task</h2>
        <p class="text-sm text-aspada-steel mt-1">
          Create a new task. You can assign team members on the task detail page after saving.
        </p>
      </div>

      <LazyLoad
        loader={loadTaskForm}
        mode="immediate"
        props={{
          submitting,
          serverError,
          submitLabel: 'Create Task',
          onSubmit: handleCreate,
          onCancel: () => goto('/admin/tasks'),
        }}
        minHeight="380px"
      />
    </section>
  {/if}
</div>
