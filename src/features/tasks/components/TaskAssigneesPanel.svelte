<script lang="ts">
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import { addTaskAssignee, listTmsUsers, removeTaskAssignee } from '../data/tasks.repository'
  import { taskAssigneeAddSchema } from '../schemas/task.schemas'
  import type { TaskAssigneeItem, TmsUserDirectoryItem } from '../types/task.types'
  import { getTaskErrorMessage } from '../utils/task.utils'

  interface Props {
    taskId: string
    currentUserId: string
    isAdmin: boolean
    assignees: TaskAssigneeItem[]
    loading?: boolean
    onRefresh: () => Promise<void>
  }

  let { taskId, currentUserId, isAdmin, assignees, loading = false, onRefresh }: Props = $props()

  let newUserId = $state('')
  let adding = $state(false)
  let removingId = $state<string | null>(null)
  let formError = $state<string | null>(null)
  let directoryUsers = $state<TmsUserDirectoryItem[]>([])

  const userById = $derived(new Map(directoryUsers.map((u) => [u.id, u])))
  const unassignedDirectoryUsers = $derived(
    directoryUsers.filter((u) => !assignees.some((a) => a.user === u.id))
  )

  onMount(async () => {
    directoryUsers = await listTmsUsers()
  })

  function displayUserLabel(item: TaskAssigneeItem): string {
    if (item.expand?.user?.name) return item.expand.user.name
    if (item.expand?.user?.email) return item.expand.user.email
    const dirUser = userById.get(item.user)
    if (dirUser?.name) return dirUser.name
    if (item.user === currentUserId) return 'You'
    return `User (${item.user.slice(0, 8)})`
  }

  async function handleAdd(userIdToAssign: string) {
    if (adding) return
    formError = null

    const parsed = taskAssigneeAddSchema.safeParse({ userId: userIdToAssign })
    if (!parsed.success) {
      formError = parsed.error.issues[0]?.message || 'Invalid user ID'
      return
    }

    if (assignees.some((a) => a.user === parsed.data.userId)) {
      formError = 'This user is already assigned to the task.'
      return
    }

    adding = true
    try {
      await addTaskAssignee(taskId, parsed.data.userId, currentUserId)
      newUserId = ''
      toast.success('Assignee added')
      await onRefresh()
    } catch (err) {
      const msg = getTaskErrorMessage(err, 'Failed to add assignee.')
      formError = msg
      toast.error(msg)
    } finally {
      adding = false
    }
  }

  async function handleRemove(assigneeRecordId: string) {
    if (removingId) return
    removingId = assigneeRecordId
    try {
      await removeTaskAssignee(assigneeRecordId)
      toast.success('Assignee removed')
      await onRefresh()
    } catch (err) {
      toast.error(getTaskErrorMessage(err, 'Failed to remove assignee.'))
    } finally {
      removingId = null
    }
  }
</script>

<section
  aria-label="Task assignees"
  class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
>
  <div class="flex items-center justify-between gap-2">
    <h2 class="text-base font-bold text-aspada-navy flex items-center gap-2">
      <span class="i-lucide-users text-base text-aspada-steel" aria-hidden="true"></span>
      Assignees ({assignees.length})
    </h2>

    {#if isAdmin && !assignees.some((a) => a.user === currentUserId)}
      <button
        type="button"
        disabled={adding}
        onclick={() => handleAdd(currentUserId)}
        class="text-xs font-bold text-aspada-steel hover:text-aspada-navy cursor-pointer disabled:opacity-50"
      >
        + Assign to me
      </button>
    {/if}
  </div>

  {#if loading}
    <div class="space-y-2" aria-busy="true">
      <div class="h-10 rounded-xl bg-slate-100 animate-pulse"></div>
      <div class="h-10 rounded-xl bg-slate-100 animate-pulse"></div>
    </div>
  {:else if assignees.length === 0}
    <p class="text-sm text-aspada-steel/80">No active assignees yet.</p>
  {:else}
    <ul class="space-y-2">
      {#each assignees as item (item.id)}
        <li
          class="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2"
        >
          <div class="min-w-0">
            <p class="text-sm font-semibold text-aspada-navy truncate">
              {displayUserLabel(item)}
            </p>
            <p class="text-[11px] text-aspada-steel/70">ID: {item.user}</p>
          </div>

          {#if isAdmin}
            <button
              type="button"
              disabled={removingId === item.id}
              onclick={() => handleRemove(item.id)}
              aria-label={`Remove ${displayUserLabel(item)}`}
              class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
            >
              <span class="i-lucide-user-minus text-sm" aria-hidden="true"></span>
            </button>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}

  {#if isAdmin}
    <form
      onsubmit={(e) => {
        e.preventDefault()
        handleAdd(newUserId)
      }}
      class="pt-2 border-t border-slate-100 space-y-2"
    >
      <label for="assignee-user-id" class="block text-xs font-bold text-aspada-steel">
        {directoryUsers.length > 0 ? 'Assign Team Member' : 'Assign by User ID'}
      </label>
      <div class="flex gap-2">
        {#if directoryUsers.length > 0}
          <select
            id="assignee-user-id"
            bind:value={newUserId}
            class="!p-2.5 !pr-8 !rounded-xl !text-xs flex-1"
          >
            <option value="">Select a user...</option>
            {#each unassignedDirectoryUsers as u (u.id)}
              <option value={u.id}>
                {u.name}{u.role ? ` (${u.role})` : ''}
              </option>
            {/each}
          </select>
        {:else}
          <input
            id="assignee-user-id"
            type="text"
            bind:value={newUserId}
            placeholder="PocketBase user ID"
            class="!p-2.5 !rounded-xl !text-xs flex-1"
          />
        {/if}
        <button
          type="submit"
          disabled={adding || !newUserId.trim()}
          class="!px-3.5 !py-2 !rounded-xl !text-xs shrink-0 disabled:opacity-50 cursor-pointer"
        >
          {adding ? 'Adding...' : 'Assign'}
        </button>
      </div>
      {#if formError}
        <p class="text-xs font-semibold text-red-600">{formError}</p>
      {/if}
    </form>
  {/if}
</section>
