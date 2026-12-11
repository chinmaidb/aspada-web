<script lang="ts">
  import toast from 'svelte-french-toast'
  import type { PartiesResponse } from '$types/pocketbase-types'
  import { createParty, updateParty } from '../data/parties.service'
  import { mapZodIssuesToFieldErrors, partySchema } from '../schemas/finance.schemas'
  import {
    FinanceServiceError,
    PartiesKindOptions,
    type PartyPayload,
  } from '../types/finance.types'

  interface Props {
    initial?: PartiesResponse | null
    lockedKind?: PartiesKindOptions
    submitLabel?: string
    onsaved?: (party: PartiesResponse) => void
    oncancel?: () => void
  }

  let { initial = null, lockedKind, submitLabel, onsaved, oncancel }: Props = $props()

  const idPrefix = $props.id()

  let kind = $state<PartiesKindOptions>(PartiesKindOptions.customer)
  let name = $state('')
  let contactPerson = $state('')
  let phone = $state('')
  let email = $state('')
  let gstin = $state('')
  let pan = $state('')
  let addressLine1 = $state('')
  let addressLine2 = $state('')
  let city = $state('')
  let stateName = $state('')
  let pincode = $state('')
  let country = $state('India')
  let notes = $state('')
  let isActive = $state(true)

  $effect(() => {
    kind = lockedKind ?? initial?.kind ?? PartiesKindOptions.customer
    name = initial?.name ?? ''
    contactPerson = initial?.contactPerson ?? ''
    phone = initial?.phone ?? ''
    email = initial?.email ?? ''
    gstin = initial?.gstin ?? ''
    pan = initial?.pan ?? ''
    addressLine1 = initial?.addressLine1 ?? ''
    addressLine2 = initial?.addressLine2 ?? ''
    city = initial?.city ?? ''
    stateName = initial?.state ?? ''
    pincode = initial?.pincode ?? ''
    country = initial?.country ?? 'India'
    notes = initial?.notes ?? ''
    isActive = initial?.isActive ?? true
  })

  let saving = $state(false)
  let formError = $state('')
  let fieldErrors = $state<Record<string, string>>({})

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault()
    formError = ''
    fieldErrors = {}

    const payload: PartyPayload = {
      kind,
      name,
      contactPerson,
      phone,
      email,
      gstin: gstin.toUpperCase(),
      pan: pan.toUpperCase(),
      addressLine1,
      addressLine2,
      city,
      state: stateName,
      pincode,
      country,
      notes,
      isActive,
    }

    const parsed = partySchema.safeParse(payload)
    if (!parsed.success) {
      fieldErrors = mapZodIssuesToFieldErrors(parsed.error.issues)
      formError = 'Please correct the highlighted fields.'
      return
    }

    saving = true
    try {
      const saved = initial
        ? await updateParty(initial.id, parsed.data)
        : await createParty(parsed.data)
      toast.success(initial ? 'Party updated' : 'Party created')
      onsaved?.(saved)
    } catch (err) {
      if (err instanceof FinanceServiceError) {
        formError = err.message
        if (err.fieldErrors) fieldErrors = err.fieldErrors
      } else {
        formError = err instanceof Error ? err.message : 'Failed to save party'
      }
    } finally {
      saving = false
    }
  }
</script>

<form onsubmit={handleSubmit} class="space-y-5" novalidate>
  {#if formError}
    <div
      class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
      role="alert"
    >
      {formError}
    </div>
  {/if}

  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <div>
      <label
        for="{idPrefix}-kind"
        class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
      >
        Party Kind <span class="text-rose-600">*</span>
      </label>
      <select
        id="{idPrefix}-kind"
        bind:value={kind}
        disabled={Boolean(lockedKind) || Boolean(initial)}
        class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy disabled:bg-slate-100"
      >
        <option value={PartiesKindOptions.customer}>Customer (Receivable)</option>
        <option value={PartiesKindOptions.supplier}>Supplier (Payable)</option>
      </select>
    </div>

    <div>
      <label
        for="{idPrefix}-name"
        class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
      >
        Legal / Business Name <span class="text-rose-600">*</span>
      </label>
      <input
        id="{idPrefix}-name"
        type="text"
        bind:value={name}
        required
        placeholder="e.g. Sri Lakshmi Enterprises"
        class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
      />
      {#if fieldErrors.name}
        <p class="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>
      {/if}
    </div>

    <div>
      <label
        for="{idPrefix}-contact"
        class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
      >
        Contact Person
      </label>
      <input
        id="{idPrefix}-contact"
        type="text"
        bind:value={contactPerson}
        placeholder="Primary contact name"
        class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
      />
    </div>

    <div>
      <label
        for="{idPrefix}-phone"
        class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
      >
        Phone
      </label>
      <input
        id="{idPrefix}-phone"
        type="tel"
        bind:value={phone}
        placeholder="+91 98765 43210"
        class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
      />
      {#if fieldErrors.phone}
        <p class="mt-1 text-xs text-rose-600">{fieldErrors.phone}</p>
      {/if}
    </div>

    <div>
      <label
        for="{idPrefix}-email"
        class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
      >
        Email
      </label>
      <input
        id="{idPrefix}-email"
        type="email"
        bind:value={email}
        placeholder="accounts@company.com"
        class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
      />
      {#if fieldErrors.email}
        <p class="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
      {/if}
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label
          for="{idPrefix}-gstin"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
        >
          GSTIN
        </label>
        <input
          id="{idPrefix}-gstin"
          type="text"
          bind:value={gstin}
          maxlength="15"
          placeholder="29ABCDE1234F1Z5"
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-mono uppercase text-aspada-navy"
        />
        {#if fieldErrors.gstin}
          <p class="mt-1 text-xs text-rose-600">{fieldErrors.gstin}</p>
        {/if}
      </div>

      <div>
        <label
          for="{idPrefix}-pan"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
        >
          PAN
        </label>
        <input
          id="{idPrefix}-pan"
          type="text"
          bind:value={pan}
          maxlength="10"
          placeholder="ABCDE1234F"
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-mono uppercase text-aspada-navy"
        />
        {#if fieldErrors.pan}
          <p class="mt-1 text-xs text-rose-600">{fieldErrors.pan}</p>
        {/if}
      </div>
    </div>
  </div>

  <!-- Address -->
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
    <div>
      <label
        for="{idPrefix}-addr1"
        class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
      >
        Address Line 1
      </label>
      <input
        id="{idPrefix}-addr1"
        type="text"
        bind:value={addressLine1}
        class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
      />
    </div>
    <div>
      <label
        for="{idPrefix}-addr2"
        class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
      >
        Address Line 2
      </label>
      <input
        id="{idPrefix}-addr2"
        type="text"
        bind:value={addressLine2}
        class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
      />
    </div>
    <div class="grid grid-cols-2 gap-3">
      <div>
        <label
          for="{idPrefix}-city"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
        >
          City
        </label>
        <input
          id="{idPrefix}-city"
          type="text"
          bind:value={city}
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        />
      </div>
      <div>
        <label
          for="{idPrefix}-state"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
        >
          State
        </label>
        <input
          id="{idPrefix}-state"
          type="text"
          bind:value={stateName}
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        />
      </div>
    </div>
    <div class="grid grid-cols-2 gap-3">
      <div>
        <label
          for="{idPrefix}-pincode"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
        >
          Pincode
        </label>
        <input
          id="{idPrefix}-pincode"
          type="text"
          bind:value={pincode}
          maxlength="6"
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        />
        {#if fieldErrors.pincode}
          <p class="mt-1 text-xs text-rose-600">{fieldErrors.pincode}</p>
        {/if}
      </div>
      <div>
        <label
          for="{idPrefix}-country"
          class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
        >
          Country
        </label>
        <input
          id="{idPrefix}-country"
          type="text"
          bind:value={country}
          class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
        />
      </div>
    </div>
  </div>

  <div>
    <label
      for="{idPrefix}-notes"
      class="block text-xs font-bold uppercase tracking-wide text-aspada-steel mb-1.5"
    >
      Notes
    </label>
    <textarea
      id="{idPrefix}-notes"
      bind:value={notes}
      rows="2"
      class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
    ></textarea>
  </div>

  <label class="inline-flex items-center gap-2.5 cursor-pointer select-none">
    <input type="checkbox" bind:checked={isActive} class="w-4 h-4 rounded accent-aspada-navy" />
    <span class="text-sm font-semibold text-aspada-navy">
      Active party (available for new vouchers)
    </span>
  </label>

  <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
    {#if oncancel}
      <button
        type="button"
        disabled={saving}
        onclick={oncancel}
        class="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-aspada-steel hover:bg-slate-50 cursor-pointer"
      >
        Cancel
      </button>
    {/if}
    <button
      type="submit"
      disabled={saving}
      class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-aspada-navy text-white text-sm font-bold hover:bg-aspada-steel disabled:opacity-60 cursor-pointer"
    >
      {#if saving}
        <span class="i-lucide-loader-2 animate-spin text-sm" aria-hidden="true"></span>
      {/if}
      {submitLabel ?? (initial ? 'Save Changes' : 'Create Party')}
    </button>
  </div>
</form>
