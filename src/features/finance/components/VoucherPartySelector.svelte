<script lang="ts">
  import { onMount } from 'svelte'
  import type { PartiesResponse } from '$types/pocketbase-types'
  import { listPartiesByKind } from '../data/parties.service'
  import { PartiesKindOptions, VouchersVoucherTypeOptions } from '../types/finance.types'
  import PartyForm from './PartyForm.svelte'

  interface Props {
    voucherType: VouchersVoucherTypeOptions
    selectedPartyId: string
    partyName: string
    partyPhone: string
    error?: string
    allowQuickCreate?: boolean
    onchange: (selection: { partyId: string; partyName: string; partyPhone: string }) => void
  }

  let {
    voucherType,
    selectedPartyId = $bindable(''),
    partyName = $bindable(''),
    partyPhone = $bindable(''),
    error = '',
    allowQuickCreate = true,
    onchange,
  }: Props = $props()

  const idPrefix = $props.id()
  const requiredKind = $derived(
    voucherType === VouchersVoucherTypeOptions.receipt
      ? PartiesKindOptions.customer
      : PartiesKindOptions.supplier
  )
  const partyLabel = $derived(
    requiredKind === PartiesKindOptions.customer ? 'Customer' : 'Supplier'
  )

  let parties = $state<PartiesResponse[]>([])
  let loading = $state(true)
  let searchQuery = $state('')
  let mode = $state<'master' | 'adhoc'>('master')
  let showQuickCreate = $state(false)

  $effect(() => {
    if (!selectedPartyId && partyName && mode === 'master' && !loading) {
      // Existing ad-hoc draft
      mode = 'adhoc'
    }
  })

  async function loadParties() {
    loading = true
    try {
      // Include inactive so we can show why an inactive party cannot be selected
      parties = await listPartiesByKind(requiredKind, true)
    } finally {
      loading = false
    }
  }

  onMount(loadParties)

  const filteredParties = $derived.by(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return parties
    return parties.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.phone ?? '').toLowerCase().includes(q) ||
        (p.gstin ?? '').toLowerCase().includes(q) ||
        (p.contactPerson ?? '').toLowerCase().includes(q)
    )
  })

  const selectedMaster = $derived(parties.find((p) => p.id === selectedPartyId) ?? null)

  function selectMasterParty(p: PartiesResponse) {
    if (p.isActive === false) return
    selectedPartyId = p.id
    partyName = p.name
    partyPhone = p.phone ?? ''
    onchange({ partyId: p.id, partyName: p.name, partyPhone: p.phone ?? '' })
  }

  function switchToAdhoc() {
    mode = 'adhoc'
    selectedPartyId = ''
    onchange({ partyId: '', partyName, partyPhone })
  }

  function switchToMaster() {
    mode = 'master'
    if (selectedMaster) {
      partyName = selectedMaster.name
      partyPhone = selectedMaster.phone ?? ''
    } else {
      partyName = ''
      partyPhone = ''
    }
    onchange({ partyId: selectedPartyId, partyName, partyPhone })
  }

  function handleQuickCreated(created: PartiesResponse) {
    parties = [created, ...parties]
    showQuickCreate = false
    mode = 'master'
    selectMasterParty(created)
  }
</script>

<div class="space-y-3">
  <div class="flex flex-wrap items-center justify-between gap-2">
    <div class="flex items-center gap-2">
      <button
        type="button"
        onclick={switchToMaster}
        class="px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer {mode ===
        'master'
          ? 'bg-aspada-navy text-white'
          : 'bg-slate-100 text-aspada-steel hover:bg-slate-200'}"
      >
        Select {partyLabel}
      </button>
      <button
        type="button"
        onclick={switchToAdhoc}
        class="px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer {mode ===
        'adhoc'
          ? 'bg-aspada-navy text-white'
          : 'bg-slate-100 text-aspada-steel hover:bg-slate-200'}"
      >
        Ad-hoc {partyLabel}
      </button>
    </div>

    {#if allowQuickCreate}
      <button
        type="button"
        onclick={() => (showQuickCreate = true)}
        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-aspada-navy/20 bg-white text-xs font-bold text-aspada-navy hover:bg-aspada-silver/30 cursor-pointer"
      >
        <span class="i-lucide-user-plus text-sm" aria-hidden="true"></span>
        New {partyLabel}
      </button>
    {/if}
  </div>

  {#if mode === 'master'}
    <div class="space-y-2">
      <div class="relative">
        <span
          class="i-lucide-search absolute left-3 top-1/2 -translate-y-1/2 text-aspada-steel/70 text-sm"
          aria-hidden="true"
        ></span>
        <input
          type="search"
          aria-label="Search {partyLabel.toLowerCase()} by name, phone, or GSTIN"
          bind:value={searchQuery}
          placeholder="Search {partyLabel.toLowerCase()} by name, phone, or GSTIN..."
          class="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-aspada-navy focus:border-aspada-navy focus:outline-none"
        />
      </div>

      {#if selectedMaster}
        <div
          class="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 flex items-center justify-between gap-3"
        >
          <div class="min-w-0">
            <p class="text-sm font-bold text-aspada-navy truncate">{selectedMaster.name}</p>
            <p class="text-xs text-aspada-steel flex flex-wrap gap-x-3">
              {#if selectedMaster.contactPerson}
                <span>Contact: {selectedMaster.contactPerson}</span>
              {/if}
              {#if selectedMaster.phone}
                <span>Phone: {selectedMaster.phone}</span>
              {/if}
              {#if selectedMaster.gstin}
                <span class="font-mono">GSTIN: {selectedMaster.gstin}</span>
              {/if}
            </p>
          </div>
          <button
            type="button"
            onclick={() => {
              selectedPartyId = ''
              partyName = ''
              partyPhone = ''
              onchange({ partyId: '', partyName: '', partyPhone: '' })
            }}
            class="text-xs font-semibold text-rose-700 hover:underline shrink-0 cursor-pointer"
          >
            Clear
          </button>
        </div>
      {/if}

      <div
        class="max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white divide-y divide-slate-100"
      >
        {#if loading}
          <p class="p-3 text-xs text-aspada-steel">Loading {partyLabel.toLowerCase()}s...</p>
        {:else if filteredParties.length === 0}
          <p class="p-3 text-xs text-aspada-steel">
            No matching {partyLabel.toLowerCase()}s found.
          </p>
        {:else}
          {#each filteredParties as p (p.id)}
            {@const inactive = p.isActive === false}
            {@const isSelected = p.id === selectedPartyId}
            <button
              type="button"
              disabled={inactive}
              onclick={() => selectMasterParty(p)}
              class="w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors {inactive
                ? 'opacity-50 bg-slate-50 cursor-not-allowed'
                : isSelected
                  ? 'bg-aspada-silver/35'
                  : 'hover:bg-slate-50 cursor-pointer'}"
            >
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="text-sm font-semibold text-aspada-navy truncate">{p.name}</span>
                  {#if inactive}
                    <span
                      class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-200 text-slate-700"
                    >
                      Inactive
                    </span>
                  {/if}
                </div>
                <div class="text-xs text-aspada-steel flex flex-wrap gap-x-3 mt-0.5">
                  {#if p.contactPerson && requiredKind === PartiesKindOptions.supplier}
                    <span>{p.contactPerson}</span>
                  {/if}
                  {#if p.phone}
                    <span>{p.phone}</span>
                  {/if}
                  {#if p.gstin}
                    <span class="font-mono">{p.gstin}</span>
                  {/if}
                </div>
              </div>
              {#if isSelected}
                <span class="i-lucide-check text-emerald-700 text-base shrink-0" aria-hidden="true"
                ></span>
              {/if}
            </button>
          {/each}
        {/if}
      </div>
    </div>
  {:else}
    <div
      class="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
    >
      <div>
        <label
          for="{idPrefix}-adhoc-name"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1"
        >
          Ad-hoc {partyLabel} Name <span class="text-rose-600">*</span>
        </label>
        <input
          id="{idPrefix}-adhoc-name"
          type="text"
          bind:value={partyName}
          oninput={() => onchange({ partyId: '', partyName, partyPhone })}
          placeholder="Enter {partyLabel.toLowerCase()} name"
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        />
      </div>
      <div>
        <label
          for="{idPrefix}-adhoc-phone"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1"
        >
          Phone (Optional)
        </label>
        <input
          id="{idPrefix}-adhoc-phone"
          type="tel"
          bind:value={partyPhone}
          oninput={() => onchange({ partyId: '', partyName, partyPhone })}
          placeholder="+91 ..."
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        />
      </div>
    </div>
  {/if}

  {#if error}
    <p class="text-xs font-medium text-rose-600" role="alert">{error}</p>
  {/if}
</div>

{#if showQuickCreate}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-aspada-navy/55 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    aria-label="Create {partyLabel}"
  >
    <div
      class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4"
    >
      <div class="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 class="text-lg font-bold text-aspada-navy">Quick Create {partyLabel}</h3>
        <button
          type="button"
          aria-label="Close"
          onclick={() => (showQuickCreate = false)}
          class="p-1.5 rounded-lg text-aspada-steel hover:bg-slate-100 cursor-pointer"
        >
          <span class="i-lucide-x text-lg block" aria-hidden="true"></span>
        </button>
      </div>
      <PartyForm
        lockedKind={requiredKind}
        submitLabel="Create & Select {partyLabel}"
        onsaved={handleQuickCreated}
        oncancel={() => (showQuickCreate = false)}
      />
    </div>
  </div>
{/if}
