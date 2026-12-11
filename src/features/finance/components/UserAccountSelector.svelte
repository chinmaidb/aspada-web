<script lang="ts">
  import { onMount } from 'svelte'
  import { listUsersWithAgentLinks } from '../data/agents.service'
  import type { UserDirectoryItem } from '../types/finance.types'

  interface Props {
    selectedUserId: string
    error?: string
    onselect: (user: UserDirectoryItem | null) => void
  }

  let { selectedUserId = $bindable(''), error = '', onselect }: Props = $props()

  let users = $state<UserDirectoryItem[]>([])
  let loading = $state(true)
  let loadError = $state('')
  let search = $state('')

  onMount(async () => {
    loading = true
    loadError = ''
    try {
      users = await listUsersWithAgentLinks()
    } catch (err) {
      loadError = err instanceof Error ? err.message : 'Failed to load authentication users'
    } finally {
      loading = false
    }
  })

  const filtered = $derived.by(() => {
    const q = search.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    )
  })

  const selectedUser = $derived(users.find((u) => u.id === selectedUserId) ?? null)

  function choose(user: UserDirectoryItem) {
    if (user.linkedAgentId) return
    selectedUserId = user.id
    onselect(user)
  }
</script>

<div class="space-y-3">
  <div class="relative">
    <span
      class="i-lucide-search absolute left-3 top-1/2 -translate-y-1/2 text-aspada-steel/70 text-sm"
      aria-hidden="true"
    ></span>
    <input
      type="search"
      aria-label="Search authentication users"
      bind:value={search}
      placeholder="Search users by name or email..."
      class="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-aspada-navy focus:border-aspada-navy focus:outline-none"
    />
  </div>

  {#if selectedUser}
    <div
      class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 flex items-center justify-between gap-3"
    >
      <div class="min-w-0">
        <p class="text-sm font-bold text-aspada-navy truncate">{selectedUser.name}</p>
        <p class="text-xs text-aspada-steel">
          {selectedUser.email} • Account Role:
          <span class="font-semibold uppercase">{selectedUser.role || 'staff'}</span>
        </p>
      </div>
      <button
        type="button"
        onclick={() => {
          selectedUserId = ''
          onselect(null)
        }}
        class="text-xs font-semibold text-rose-700 hover:underline shrink-0 cursor-pointer"
      >
        Change
      </button>
    </div>
  {/if}

  {#if loadError}
    <p class="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
      {loadError}
    </p>
  {:else}
    <div
      class="max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white divide-y divide-slate-100"
    >
      {#if loading}
        <p class="p-3 text-xs text-aspada-steel">Loading user accounts...</p>
      {:else if filtered.length === 0}
        <p class="p-3 text-xs text-aspada-steel">No matching user accounts found.</p>
      {:else}
        {#each filtered as u (u.id)}
          {@const alreadyLinked = Boolean(u.linkedAgentId)}
          {@const isSelected = u.id === selectedUserId}
          <button
            type="button"
            disabled={alreadyLinked}
            onclick={() => choose(u)}
            class="w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors {alreadyLinked
              ? 'opacity-55 bg-slate-50 cursor-not-allowed'
              : isSelected
                ? 'bg-aspada-silver/35'
                : 'hover:bg-slate-50 cursor-pointer'}"
          >
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="text-sm font-semibold text-aspada-navy truncate">{u.name}</span>
                <span
                  class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700"
                >
                  {u.role || 'staff'}
                </span>
              </div>
              <p class="text-xs text-aspada-steel truncate">{u.email}</p>
              {#if alreadyLinked}
                <p class="text-[11px] text-amber-800 mt-0.5">
                  Unavailable: already linked to agent "{u.linkedAgentName}"
                </p>
              {/if}
            </div>
            {#if isSelected}
              <span class="i-lucide-check text-emerald-700 text-base shrink-0" aria-hidden="true"
              ></span>
            {/if}
          </button>
        {/each}
      {/if}
    </div>
  {/if}

  {#if error}
    <p class="text-xs font-medium text-rose-600" role="alert">{error}</p>
  {/if}
</div>
