<script lang="ts">
  import { goto } from '$app/navigation'
  import toast from 'svelte-french-toast'
  import { createAgent, updateAgent } from '../data/agents.service'
  import { agentSchema, mapZodIssuesToFieldErrors } from '../schemas/finance.schemas'
  import {
    AgentsRoleOptions,
    FinanceServiceError,
    type AgentExpanded,
    type AgentPayload,
  } from '../types/finance.types'
  import { AGENT_ROLE_META } from '../utils/voucher-constants'
  import UserAccountSelector from './UserAccountSelector.svelte'

  interface Props {
    initial?: AgentExpanded | null
  }

  let { initial = null }: Props = $props()

  const idPrefix = $props.id()
  const isEdit = $derived(Boolean(initial))

  let staffUser = $state('')
  let displayName = $state('')
  let contactPhone = $state('')
  let role = $state<AgentsRoleOptions>(AgentsRoleOptions.Agent)
  let isActive = $state(true)

  $effect(() => {
    if (initial) {
      staffUser = initial.staffUser ?? ''
      displayName = initial.displayName ?? ''
      contactPhone = initial.contactPhone ?? ''
      role = initial.role ?? AgentsRoleOptions.Agent
      isActive = initial.isActive ?? true
    }
  })

  let saving = $state(false)
  let formError = $state('')
  let fieldErrors = $state<Record<string, string>>({})

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault()
    formError = ''
    fieldErrors = {}

    const payload: AgentPayload = {
      staffUser,
      displayName,
      contactPhone,
      role,
      isActive,
    }

    const parsed = agentSchema.safeParse(payload)
    if (!parsed.success) {
      fieldErrors = mapZodIssuesToFieldErrors(parsed.error.issues)
      formError = 'Please review the highlighted fields.'
      return
    }

    saving = true
    try {
      const saved = initial
        ? await updateAgent(initial.id, {
            displayName: parsed.data.displayName,
            contactPhone: parsed.data.contactPhone ?? '',
            role: parsed.data.role,
            isActive: parsed.data.isActive,
          })
        : await createAgent({
            staffUser: parsed.data.staffUser,
            displayName: parsed.data.displayName,
            contactPhone: parsed.data.contactPhone ?? '',
            role: parsed.data.role,
            isActive: parsed.data.isActive,
          })

      toast.success(initial ? 'Agent profile updated' : 'Agent profile created')
      await goto(`/admin/agents/${saved.id}`)
    } catch (err) {
      if (err instanceof FinanceServiceError) {
        formError = err.message
        if (err.fieldErrors) fieldErrors = err.fieldErrors
      } else {
        formError = err instanceof Error ? err.message : 'Failed to save agent profile'
      }
    } finally {
      saving = false
    }
  }
</script>

<form onsubmit={handleSubmit} class="space-y-6" novalidate>
  <div class="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-xs text-sky-950 space-y-1">
    <p class="font-bold">Operational Agent vs Authentication User</p>
    <p>
      Linking an existing user creates an operational business profile. Changing an agent's
      operational role (<span class="font-semibold">Admin / Manager / Agent</span>) never alters the
      user's authentication account role (<span class="font-semibold">admin / staff</span>).
    </p>
  </div>

  {#if formError}
    <div
      class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
      role="alert"
    >
      {formError}
    </div>
  {/if}

  <section class="bento-card p-5 space-y-3">
    <h3 class="text-sm font-bold uppercase tracking-wider text-aspada-steel">
      Linked Authentication Account
    </h3>

    {#if isEdit && initial}
      {@const linked = initial.expand?.staffUser}
      <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
        <p class="text-sm font-bold text-aspada-navy">
          {linked?.name || linked?.email || initial.staffUser}
        </p>
        <p class="text-xs text-aspada-steel">
          {linked?.email || 'No email'} • Account Role:
          <span class="font-semibold uppercase">{linked?.role || 'staff'}</span>
        </p>
        <p class="text-[11px] text-aspada-steel/80">
          The linked authentication user is fixed after creation to preserve audit integrity.
        </p>
      </div>
    {:else}
      <UserAccountSelector
        bind:selectedUserId={staffUser}
        error={fieldErrors.staffUser}
        onselect={(u) => {
          if (u && !displayName.trim()) {
            displayName = u.name
          }
        }}
      />
    {/if}
  </section>

  <section class="bento-card p-5 space-y-4">
    <h3 class="text-sm font-bold uppercase tracking-wider text-aspada-steel">
      Operational Agent Profile
    </h3>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label
          for="{idPrefix}-display"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
        >
          Agent Display Name <span class="text-rose-600">*</span>
        </label>
        <input
          id="{idPrefix}-display"
          type="text"
          bind:value={displayName}
          required
          placeholder="Operational display name"
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        />
        {#if fieldErrors.displayName}
          <p class="mt-1 text-xs text-rose-600">{fieldErrors.displayName}</p>
        {/if}
      </div>

      <div>
        <label
          for="{idPrefix}-phone"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
        >
          Contact Phone (Optional)
        </label>
        <input
          id="{idPrefix}-phone"
          type="tel"
          bind:value={contactPhone}
          placeholder="+91 98765 43210"
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        />
        {#if fieldErrors.contactPhone}
          <p class="mt-1 text-xs text-rose-600">{fieldErrors.contactPhone}</p>
        {/if}
      </div>
    </div>

    <div>
      <label
        for="{idPrefix}-role"
        class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
      >
        Operational Role <span class="text-rose-600">*</span>
      </label>
      <select
        id="{idPrefix}-role"
        bind:value={role}
        class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
      >
        {#each Object.entries(AGENT_ROLE_META) as [r, meta] (r)}
          <option value={r}>{meta.label} — {meta.description}</option>
        {/each}
      </select>
    </div>

    <label class="inline-flex items-center gap-2.5 cursor-pointer select-none">
      <input type="checkbox" bind:checked={isActive} class="w-4 h-4 rounded accent-aspada-navy" />
      <span class="text-sm font-semibold text-aspada-navy"> Active operational agent </span>
    </label>
  </section>

  <div class="flex items-center justify-end gap-2">
    <a
      href="/admin/agents"
      class="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-aspada-steel hover:bg-slate-50"
    >
      Cancel
    </a>
    <button
      type="submit"
      disabled={saving}
      class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-aspada-navy text-white text-sm font-bold hover:bg-aspada-steel disabled:opacity-60 cursor-pointer"
    >
      {#if saving}
        <span class="i-lucide-loader-2 animate-spin text-sm" aria-hidden="true"></span>
      {/if}
      {isEdit ? 'Save Agent Profile' : 'Create Agent Profile'}
    </button>
  </div>
</form>
