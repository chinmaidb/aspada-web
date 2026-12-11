<script lang="ts">
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import {
    createChecklistItem,
    deleteChecklistItem,
    listTaskChecklists,
    updateChecklistItem,
  } from '../data/tasks.repository'
  import { taskChecklistCreateSchema, taskChecklistUpdateSchema } from '../schemas/task.schemas'
  import type { TaskChecklistItem } from '../types/task.types'
  import { getTaskErrorMessage, isPermissionDeniedError } from '../utils/task.utils'

  interface Props {
    taskId: string
    currentUserId: string
    isAdmin: boolean
    canEdit: boolean
  }

  let { taskId, currentUserId, isAdmin, canEdit }: Props = $props()

  let items = $state<TaskChecklistItem[]>([])
  let loading = $state(true)
  let errorMessage = $state<string | null>(null)
  let permissionDenied = $state(false)

  let newTitle = $state('')
  let addError = $state<string | null>(null)
  let adding = $state(false)

  let editingId = $state<string | null>(null)
  let editingTitle = $state('')
  let busyIds = $state<Record<string, boolean>>({})

  const completedCount = $derived(items.filter((i) => i.isCompleted).length)
  const totalCount = $derived(items.length)
  const progressPct = $derived(totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0)

  async function loadItems() {
    loading = true
    errorMessage = null
    permissionDenied = false
    try {
      items = await listTaskChecklists(taskId)
    } catch (err) {
      permissionDenied = isPermissionDeniedError(err)
      errorMessage = getTaskErrorMessage(err, 'Unable to load checklist.')
    } finally {
      loading = false
    }
  }

  async function handleAdd(e: SubmitEvent) {
    e.preventDefault()
    if (adding || !canEdit) return
    addError = null

    const nextPosition = items.length > 0 ? Math.max(...items.map((i) => i.position ?? 0)) + 1 : 0
    const parsed = taskChecklistCreateSchema.safeParse({ title: newTitle, position: nextPosition })
    if (!parsed.success) {
      addError = parsed.error.issues[0]?.message || 'Invalid checklist item'
      return
    }

    adding = true
    try {
      const created = await createChecklistItem(
        taskId,
        parsed.data.title,
        parsed.data.position,
        currentUserId
      )
      items = [...items, created]
      newTitle = ''
      toast.success('Checklist item added')
    } catch (err) {
      const msg = getTaskErrorMessage(err, 'Failed to add checklist item.')
      addError = msg
      toast.error(msg)
    } finally {
      adding = false
    }
  }

  async function handleToggle(item: TaskChecklistItem) {
    if (!canEdit || busyIds[item.id]) return
    busyIds = { ...busyIds, [item.id]: true }

    try {
      const updated = await updateChecklistItem(item.id, { isCompleted: !item.isCompleted })
      items = items.map((i) => (i.id === item.id ? updated : i))
    } catch (err) {
      toast.error(getTaskErrorMessage(err, 'Failed to update checklist item.'))
    } finally {
      const next = { ...busyIds }
      delete next[item.id]
      busyIds = next
    }
  }

  function startEdit(item: TaskChecklistItem) {
    editingId = item.id
    editingTitle = item.title
  }

  async function saveEdit(item: TaskChecklistItem) {
    if (!canEdit || busyIds[item.id]) return
    const parsed = taskChecklistUpdateSchema.safeParse({ title: editingTitle })
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || 'Invalid title')
      return
    }

    busyIds = { ...busyIds, [item.id]: true }
    try {
      const updated = await updateChecklistItem(item.id, { title: parsed.data.title })
      items = items.map((i) => (i.id === item.id ? updated : i))
      editingId = null
      toast.success('Checklist item updated')
    } catch (err) {
      toast.error(getTaskErrorMessage(err, 'Failed to update checklist item.'))
    } finally {
      const next = { ...busyIds }
      delete next[item.id]
      busyIds = next
    }
  }

  async function moveItem(index: number, direction: -1 | 1) {
    const targetIndex = index + direction
    if (!canEdit || targetIndex < 0 || targetIndex >= items.length) return

    const current = items[index]
    const target = items[targetIndex]
    if (busyIds[current.id] || busyIds[target.id]) return

    busyIds = { ...busyIds, [current.id]: true, [target.id]: true }
    try {
      const posA = current.position ?? index
      const posB = target.position ?? targetIndex
      const nextPosA = posA === posB ? targetIndex : posB
      const nextPosB = posA === posB ? index : posA

      await Promise.all([
        updateChecklistItem(current.id, { position: nextPosA }),
        updateChecklistItem(target.id, { position: nextPosB }),
      ])
      await loadItems()
    } catch (err) {
      toast.error(getTaskErrorMessage(err, 'Failed to reorder checklist.'))
    } finally {
      const next = { ...busyIds }
      delete next[current.id]
      delete next[target.id]
      busyIds = next
    }
  }

  async function handleDelete(item: TaskChecklistItem) {
    if (!isAdmin || busyIds[item.id]) return
    busyIds = { ...busyIds, [item.id]: true }
    try {
      await deleteChecklistItem(item.id)
      items = items.filter((i) => i.id !== item.id)
      toast.success('Checklist item removed')
    } catch (err) {
      toast.error(getTaskErrorMessage(err, 'Failed to delete checklist item.'))
    } finally {
      const next = { ...busyIds }
      delete next[item.id]
      busyIds = next
    }
  }

  onMount(loadItems)
</script>

<section
  aria-label="Task checklist"
  class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
>
  <div class="flex flex-wrap items-center justify-between gap-2">
    <h3 class="text-base font-bold text-aspada-navy flex items-center gap-2">
      <span class="i-lucide-check-square text-base text-aspada-steel" aria-hidden="true"></span>
      Checklist
    </h3>
    {#if totalCount > 0}
      <span class="text-xs font-bold text-aspada-steel">
        {completedCount} / {totalCount} completed
      </span>
    {/if}
  </div>

  {#if totalCount > 0}
    <div
      class="w-full h-2 rounded-full bg-slate-100 overflow-hidden"
      role="progressbar"
      aria-valuenow={completedCount}
      aria-valuemin={0}
      aria-valuemax={totalCount}
      aria-label="Checklist completion"
    >
      <div
        class="h-full bg-emerald-500 transition-all duration-300"
        style={`width: ${progressPct}%`}
      ></div>
    </div>
  {/if}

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
      <button type="button" onclick={loadItems} class="font-bold underline cursor-pointer">
        Retry
      </button>
    </div>
  {:else if items.length === 0}
    <p class="text-sm text-aspada-steel/75">No checklist items yet.</p>
  {:else}
    <ul class="space-y-2">
      {#each items as item, idx (item.id)}
        <li
          class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5"
        >
          <div class="flex items-center gap-3 min-w-0 flex-1">
            <input
              id={`check-${item.id}`}
              type="checkbox"
              checked={Boolean(item.isCompleted)}
              disabled={!canEdit || Boolean(busyIds[item.id])}
              onchange={() => handleToggle(item)}
              class="h-4 w-4 rounded border-slate-300 text-aspada-navy focus:ring-aspada-gold cursor-pointer disabled:cursor-not-allowed"
            />

            {#if editingId === item.id}
              <form
                onsubmit={(e) => {
                  e.preventDefault()
                  saveEdit(item)
                }}
                class="flex items-center gap-2 flex-1"
              >
                <input
                  type="text"
                  bind:value={editingTitle}
                  aria-label="Edit checklist item title"
                  class="!p-1.5 !rounded-lg !text-sm flex-1"
                />
                <button
                  type="submit"
                  class="px-2.5 py-1 rounded-lg bg-aspada-navy text-white text-xs font-bold cursor-pointer"
                >
                  Save
                </button>
                <button
                  type="button"
                  onclick={() => (editingId = null)}
                  class="px-2 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-aspada-steel cursor-pointer"
                >
                  Cancel
                </button>
              </form>
            {:else}
              <label
                for={`check-${item.id}`}
                class="text-sm font-medium cursor-pointer truncate {item.isCompleted
                  ? 'line-through text-slate-400'
                  : 'text-aspada-navy'}"
              >
                {item.title}
              </label>
            {/if}
          </div>

          {#if canEdit && editingId !== item.id}
            <div class="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={idx === 0 || Boolean(busyIds[item.id])}
                onclick={() => moveItem(idx, -1)}
                aria-label={`Move ${item.title} up`}
                class="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/60 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              >
                <span class="i-lucide-chevron-up text-xs" aria-hidden="true"></span>
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1 || Boolean(busyIds[item.id])}
                onclick={() => moveItem(idx, 1)}
                aria-label={`Move ${item.title} down`}
                class="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/60 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              >
                <span class="i-lucide-chevron-down text-xs" aria-hidden="true"></span>
              </button>
              <button
                type="button"
                onclick={() => startEdit(item)}
                aria-label={`Edit ${item.title}`}
                class="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/60 cursor-pointer"
              >
                <span class="i-lucide-pencil text-xs" aria-hidden="true"></span>
              </button>
              {#if isAdmin}
                <button
                  type="button"
                  disabled={Boolean(busyIds[item.id])}
                  onclick={() => handleDelete(item)}
                  aria-label={`Delete ${item.title}`}
                  class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-40"
                >
                  <span class="i-lucide-trash-2 text-xs" aria-hidden="true"></span>
                </button>
              {/if}
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}

  {#if canEdit}
    <form onsubmit={handleAdd} class="pt-2 border-t border-slate-100 space-y-2">
      <div class="flex gap-2">
        <label for="new-checklist-item" class="sr-only">New checklist item</label>
        <input
          id="new-checklist-item"
          type="text"
          bind:value={newTitle}
          placeholder="Add a checklist item..."
          class="!p-2.5 !rounded-xl !text-sm flex-1"
        />
        <button
          type="submit"
          disabled={adding || !newTitle.trim()}
          class="!px-4 !py-2.5 !rounded-xl !text-xs shrink-0 disabled:opacity-50 cursor-pointer"
        >
          {adding ? 'Adding...' : 'Add'}
        </button>
      </div>
      {#if addError}
        <p class="text-xs font-semibold text-red-600">{addError}</p>
      {/if}
    </form>
  {:else}
    <p class="text-xs text-aspada-steel/70 italic">
      Read-only view. Only admins or active assignees can modify checklist items.
    </p>
  {/if}
</section>
