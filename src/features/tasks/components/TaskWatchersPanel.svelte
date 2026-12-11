<script lang="ts">
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import {
    addTaskWatcher,
    listTaskWatchers,
    listTmsUsers,
    removeTaskWatcher,
  } from '../data/tasks.repository'
  import { taskWatcherAddSchema } from '../schemas/task.schemas'
  import type { TaskWatcherItem, TmsUserDirectoryItem } from '../types/task.types'
  import { getTaskErrorMessage } from '../utils/task.utils'

  interface Props {
    taskId: string
    currentUserId: string
    isAdmin: boolean
    canWatchSelf: boolean
  }

  let { taskId, currentUserId, isAdmin, canWatchSelf }: Props = $props()

  let watchers = $state<TaskWatcherItem[]>([])
  let loading = $state(true)
  let newUserId = $state('')
  let busy = $state(false)
  let formError = $state<string | null>(null)
  let directoryUsers = $state<TmsUserDirectoryItem[]>([])

  const userById = $derived(new Map(directoryUsers.map((u) => [u.id, u])))
  const availableWatchers = $derived(
    directoryUsers.filter((u) => !watchers.some((w) => w.user === u.id))
  )
  const selfWatcher = $derived(watchers.find((w) => w.user === currentUserId) ?? null)

  function displayUserLabel(item: TaskWatcherItem): string {
    if (item.expand?.user?.name) return item.expand.user.name
    if (item.expand?.user?.email) return item.expand.user.email
    const dirUser = userById.get(item.user)
    if (dirUser?.name) return dirUser.name
    if (item.user === currentUserId) return 'You'
    return `User (${item.user.slice(0, 8)})`
  }

  async function loadWatchers() {
    loading = true
    try {
      watchers = await listTaskWatchers(taskId)
    } catch {
      watchers = []
    } finally {
      loading = false
    }
  }

  async function handleAdd(userIdToWatch: string) {
    if (busy) return
    formError = null

    const parsed = taskWatcherAddSchema.safeParse({ userId: userIdToWatch })
    if (!parsed.success) {
      formError = parsed.error.issues[0]?.message || 'Invalid user ID'
      return
    }

    if (watchers.some((w) => w.user === parsed.data.userId)) {
      formError = 'User is already watching this task.'
      return
    }

    busy = true
    try {
      const created = await addTaskWatcher(taskId, parsed.data.userId, currentUserId)
      watchers = [...watchers, created]
      newUserId = ''
      toast.success('Watcher added')
    } catch (err) {
      const msg = getTaskErrorMessage(err, 'Failed to add watcher.')
      formError = msg
      toast.error(msg)
    } finally {
      busy = false
    }
  }

  async function handleRemove(watcherRecordId: string) {
    if (busy) return
    busy = true
    try {
      await removeTaskWatcher(watcherRecordId)
      watchers = watchers.filter((w) => w.id !== watcherRecordId)
      toast.success('Watcher removed')
    } catch (err) {
      toast.error(getTaskErrorMessage(err, 'Failed to remove watcher.'))
    } finally {
      busy = false
    }
  }

  onMount(async () => {
    const [, users] = await Promise.all([loadWatchers(), listTmsUsers()])
    directoryUsers = users
  })
</script>

<section
  aria-label="Task watchers"
  class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
>
  <div class="flex items-center justify-between gap-2">
    <h2 class="text-base font-bold text-aspada-navy flex items-center gap-2">
      <span class="i-lucide-eye text-base text-aspada-steel" aria-hidden="true"></span>
      Watchers ({watchers.length})
    </h2>

    {#if selfWatcher}
      <button
        type="button"
        disabled={busy}
        onclick={() => handleRemove(selfWatcher.id)}
        class="text-xs font-bold text-rose-700 hover:text-rose-900 cursor-pointer disabled:opacity-50"
      >
        Unwatch
      </button>
    {:else if canWatchSelf}
      <button
        type="button"
        disabled={busy}
        onclick={() => handleAdd(currentUserId)}
        class="text-xs font-bold text-aspada-steel hover:text-aspada-navy cursor-pointer disabled:opacity-50"
      >
        + Watch
      </button>
    {/if}
  </div>

  {#if loading}
    <div class="h-10 rounded-xl bg-slate-100 animate-pulse" aria-busy="true"></div>
  {:else if watchers.length === 0}
    <p class="text-sm text-aspada-steel/80">No watchers yet.</p>
  {:else}
    <ul class="space-y-2">
      {#each watchers as item (item.id)}
        <li
          class="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2"
        >
          <span class="text-sm font-semibold text-aspada-navy truncate">
            {displayUserLabel(item)}
          </span>

          {#if isAdmin || item.user === currentUserId}
            <button
              type="button"
              disabled={busy}
              onclick={() => handleRemove(item.id)}
              aria-label={`Remove watcher ${displayUserLabel(item)}`}
              class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-50"
            >
              <span class="i-lucide-x text-xs" aria-hidden="true"></span>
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
      <label for="watcher-user-id" class="block text-xs font-bold text-aspada-steel">
        {directoryUsers.length > 0 ? 'Add Watcher' : 'Add Watcher by User ID'}
      </label>
      <div class="flex gap-2">
        {#if directoryUsers.length > 0}
          <select
            id="watcher-user-id"
            bind:value={newUserId}
            class="!p-2.5 !pr-8 !rounded-xl !text-xs flex-1"
          >
            <option value="">Select a user...</option>
            {#each availableWatchers as u (u.id)}
              <option value={u.id}>
                {u.name}{u.role ? ` (${u.role})` : ''}
              </option>
            {/each}
          </select>
        {:else}
          <input
            id="watcher-user-id"
            type="text"
            bind:value={newUserId}
            placeholder="PocketBase user ID"
            class="!p-2.5 !rounded-xl !text-xs flex-1"
          />
        {/if}
        <button
          type="submit"
          disabled={busy || !newUserId.trim()}
          class="!px-3.5 !py-2 !rounded-xl !text-xs shrink-0 disabled:opacity-50 cursor-pointer"
        >
          Add
        </button>
      </div>
      {#if formError}
        <p class="text-xs font-semibold text-red-600">{formError}</p>
      {/if}
    </form>
  {/if}
</section>
