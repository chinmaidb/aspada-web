<script lang="ts">
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import { getPartyById, getPartyVoucherHistory, togglePartyActive } from '../data/parties.service'
  import type { PartyExpanded, VoucherExpanded } from '../types/finance.types'
  import { PARTY_KIND_META } from '../utils/voucher-constants'
  import EmptyState from './EmptyState.svelte'
  import LoadingSkeleton from './LoadingSkeleton.svelte'
  import VoucherListTable from './VoucherListTable.svelte'

  interface Props {
    partyId: string
  }

  let { partyId }: Props = $props()

  let loading = $state(true)
  let error = $state('')
  let party = $state<PartyExpanded | null>(null)
  let receipts = $state<VoucherExpanded[]>([])
  let payments = $state<VoucherExpanded[]>([])

  async function loadParty() {
    loading = true
    error = ''
    try {
      const [p, history] = await Promise.all([
        getPartyById(partyId),
        getPartyVoucherHistory(partyId),
      ])
      party = p
      receipts = history.receipts
      payments = history.payments
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to load party details'
    } finally {
      loading = false
    }
  }

  async function handleToggle() {
    if (!party) return
    const next = party.isActive === false
    try {
      const updated = await togglePartyActive(party.id, next)
      party = { ...party, isActive: updated.isActive }
      toast.success(next ? 'Party activated' : 'Party deactivated')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update status')
    }
  }

  onMount(loadParty)
</script>

{#if error}
  <div class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
    {error}
  </div>
{:else if loading || !party}
  <LoadingSkeleton variant="detail" />
{:else}
  {@const kindMeta = PARTY_KIND_META[party.kind]}
  {@const active = party.isActive !== false}

  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <a
        href="/admin/finance/parties"
        class="inline-flex items-center gap-1.5 text-xs font-bold text-aspada-steel hover:text-aspada-navy"
      >
        <span class="i-lucide-arrow-left text-sm" aria-hidden="true"></span>
        Back to Parties
      </a>

      <div class="flex items-center gap-2">
        <button
          type="button"
          onclick={handleToggle}
          class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50 cursor-pointer"
        >
          {active ? 'Deactivate' : 'Activate'}
        </button>
        <a
          href="/admin/finance/parties/{party.id}/edit"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs font-bold hover:bg-aspada-steel"
        >
          <span class="i-lucide-pencil text-sm" aria-hidden="true"></span>
          Edit Party
        </a>
      </div>
    </div>

    <section class="bento-card p-6 space-y-5">
      <div class="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span
              class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold {kindMeta.badgeClass}"
            >
              <span class="{kindMeta.icon} text-xs" aria-hidden="true"></span>
              {kindMeta.label}
            </span>
            <span
              class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold {active
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-slate-100 text-slate-700 border-slate-200'}"
            >
              {active ? 'Active' : 'Inactive'}
            </span>
          </div>
          <h2 class="text-2xl font-extrabold text-aspada-navy">{party.name}</h2>
          {#if party.contactPerson}
            <p class="text-sm text-aspada-steel">Contact: {party.contactPerson}</p>
          {/if}
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
        <div>
          <p class="text-[11px] font-bold uppercase text-aspada-steel">Phone</p>
          <p class="font-medium text-aspada-navy">{party.phone || '—'}</p>
        </div>
        <div>
          <p class="text-[11px] font-bold uppercase text-aspada-steel">Email</p>
          <p class="font-medium text-aspada-navy">{party.email || '—'}</p>
        </div>
        <div>
          <p class="text-[11px] font-bold uppercase text-aspada-steel">GSTIN / PAN</p>
          <p class="font-mono text-xs font-semibold text-aspada-navy">
            {party.gstin || '—'}
            {party.pan ? `/ ${party.pan}` : ''}
          </p>
        </div>
        <div class="sm:col-span-2 lg:col-span-3">
          <p class="text-[11px] font-bold uppercase text-aspada-steel">Address</p>
          <p class="text-aspada-navy">
            {[
              party.addressLine1,
              party.addressLine2,
              party.city,
              party.state,
              party.pincode,
              party.country,
            ]
              .filter(Boolean)
              .join(', ') || '—'}
          </p>
        </div>
        {#if party.notes}
          <div class="sm:col-span-2 lg:col-span-3">
            <p class="text-[11px] font-bold uppercase text-aspada-steel">Notes</p>
            <p class="text-aspada-steel">{party.notes}</p>
          </div>
        {/if}
      </div>
    </section>

    <!-- Voucher History -->
    <section class="space-y-4">
      <h3 class="text-lg font-bold text-aspada-navy">Receipt History ({receipts.length})</h3>
      {#if receipts.length === 0}
        <EmptyState
          title="No receipt vouchers"
          description="No receipt vouchers have been linked to this party."
        />
      {:else}
        <VoucherListTable vouchers={receipts} />
      {/if}
    </section>

    <section class="space-y-4">
      <h3 class="text-lg font-bold text-aspada-navy">Payment History ({payments.length})</h3>
      {#if payments.length === 0}
        <EmptyState
          title="No payment vouchers"
          description="No payment vouchers have been linked to this party."
        />
      {:else}
        <VoucherListTable vouchers={payments} />
      {/if}
    </section>
  </div>
{/if}
