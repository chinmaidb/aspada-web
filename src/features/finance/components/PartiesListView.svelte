<script lang="ts">
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import type { PartiesResponse } from '$types/pocketbase-types'
  import { listParties, togglePartyActive } from '../data/parties.service'
  import { type PartyFilterState } from '../types/finance.types'
  import { PARTY_KIND_META } from '../utils/voucher-constants'
  import EmptyState from './EmptyState.svelte'
  import LoadingSkeleton from './LoadingSkeleton.svelte'

  let loading = $state(true)
  let error = $state('')
  let parties = $state<PartiesResponse[]>([])
  let page = $state(1)
  let totalPages = $state(1)
  let totalItems = $state(0)
  const perPage = 25

  let filters = $state<PartyFilterState>({
    tab: 'all',
    search: '',
    sort: 'name',
  })

  let searchTimer: ReturnType<typeof setTimeout> | null = null

  const tabs: Array<{ id: PartyFilterState['tab']; label: string }> = [
    { id: 'all', label: 'All Parties' },
    { id: 'customer', label: 'Customers' },
    { id: 'supplier', label: 'Suppliers' },
    { id: 'inactive', label: 'Inactive Parties' },
  ]

  async function fetchParties(targetPage = 1) {
    loading = true
    error = ''
    try {
      const res = await listParties(filters, targetPage, perPage)
      parties = res.items
      page = res.page
      totalPages = res.totalPages
      totalItems = res.totalItems
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to load parties'
    } finally {
      loading = false
    }
  }

  function handleSearchInput() {
    if (searchTimer) clearTimeout(searchTimer)
    searchTimer = setTimeout(() => fetchParties(1), 250)
  }

  async function handleToggleActive(party: PartiesResponse) {
    const nextActive = party.isActive === false
    try {
      const updated = await togglePartyActive(party.id, nextActive)
      parties = parties.map((p) => (p.id === updated.id ? updated : p))
      toast.success(nextActive ? 'Party activated' : 'Party deactivated')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update party status')
    }
  }

  onMount(() => fetchParties(1))
</script>

<div class="space-y-5">
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div class="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Party categories">
      {#each tabs as tab (tab.id)}
        <button
          type="button"
          role="tab"
          aria-selected={filters.tab === tab.id}
          onclick={() => {
            filters.tab = tab.id
            fetchParties(1)
          }}
          class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer {filters.tab ===
          tab.id
            ? 'bg-aspada-navy text-white'
            : 'bg-white text-aspada-steel border border-slate-200 hover:bg-slate-50'}"
        >
          {tab.label}
        </button>
      {/each}
    </div>

    <a
      href="/admin/finance/parties/new"
      class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs sm:text-sm font-bold hover:bg-aspada-steel transition-colors self-start sm:self-auto"
    >
      <span class="i-lucide-user-plus text-base" aria-hidden="true"></span>
      New Party
    </a>
  </div>

  <!-- Search & Sort -->
  <div class="bento-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
    <div class="relative flex-1">
      <span
        class="i-lucide-search absolute left-3 top-1/2 -translate-y-1/2 text-aspada-steel/70 text-sm"
        aria-hidden="true"
      ></span>
      <input
        type="search"
        aria-label="Search parties"
        bind:value={filters.search}
        oninput={handleSearchInput}
        placeholder="Search by name, contact person, phone, email, GSTIN, city..."
        class="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-aspada-navy focus:border-aspada-navy focus:outline-none"
      />
    </div>

    <select
      aria-label="Sort parties"
      bind:value={filters.sort}
      onchange={() => fetchParties(1)}
      class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-aspada-navy"
    >
      <option value="name">Name (A–Z)</option>
      <option value="-name">Name (Z–A)</option>
      <option value="-created">Newest First</option>
    </select>
  </div>

  <p class="text-xs text-aspada-steel">
    Total: <span class="font-bold text-aspada-navy">{totalItems}</span> party record(s)
  </p>

  {#if error}
    <div
      class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
      role="alert"
    >
      {error}
    </div>
  {:else if loading}
    <LoadingSkeleton variant="table" rows={6} />
  {:else if parties.length === 0}
    <EmptyState
      icon="i-lucide-building-2"
      title="No parties found"
      description="Create customer or supplier profiles to reuse across receipt and payment vouchers."
      actionLabel="Create Party"
      actionHref="/admin/finance/parties/new"
    />
  {:else}
    <!-- Desktop Table -->
    <div
      class="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs"
    >
      <table class="w-full text-left border-collapse text-sm">
        <thead>
          <tr
            class="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-aspada-steel"
          >
            <th class="py-3 px-4">Name</th>
            <th class="py-3 px-3">Kind</th>
            <th class="py-3 px-3">Contact Person</th>
            <th class="py-3 px-3">Phone</th>
            <th class="py-3 px-3">Email</th>
            <th class="py-3 px-3">GSTIN</th>
            <th class="py-3 px-3">City</th>
            <th class="py-3 px-3">Status</th>
            <th class="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          {#each parties as p (p.id)}
            {@const kindMeta = PARTY_KIND_META[p.kind]}
            {@const active = p.isActive !== false}
            <tr class="hover:bg-aspada-silver/15 transition-colors">
              <td class="py-3 px-4 font-semibold text-aspada-navy">
                <a href="/admin/finance/parties/{p.id}" class="hover:underline">{p.name}</a>
              </td>
              <td class="py-3 px-3 whitespace-nowrap">
                <span
                  class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold {kindMeta.badgeClass}"
                >
                  <span class="{kindMeta.icon} text-xs" aria-hidden="true"></span>
                  {kindMeta.label}
                </span>
              </td>
              <td class="py-3 px-3 text-xs text-aspada-steel">{p.contactPerson || '—'}</td>
              <td class="py-3 px-3 text-xs text-aspada-steel whitespace-nowrap">
                {p.phone || '—'}
              </td>
              <td class="py-3 px-3 text-xs text-aspada-steel">{p.email || '—'}</td>
              <td class="py-3 px-3 text-xs font-mono text-aspada-steel">{p.gstin || '—'}</td>
              <td class="py-3 px-3 text-xs text-aspada-steel">{p.city || '—'}</td>
              <td class="py-3 px-3 whitespace-nowrap">
                <span
                  class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold {active
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200'}"
                >
                  <span
                    class="{active ? 'i-lucide-check-circle' : 'i-lucide-pause-circle'} text-xs"
                    aria-hidden="true"
                  ></span>
                  {active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td class="py-3 px-4 text-right whitespace-nowrap">
                <div class="inline-flex items-center gap-1">
                  <a
                    href="/admin/finance/parties/{p.id}"
                    title="View party"
                    class="p-1.5 rounded-lg text-aspada-steel hover:bg-slate-100 hover:text-aspada-navy"
                  >
                    <span class="i-lucide-eye text-base block" aria-hidden="true"></span>
                  </a>
                  <a
                    href="/admin/finance/parties/{p.id}/edit"
                    title="Edit party"
                    class="p-1.5 rounded-lg text-aspada-steel hover:bg-slate-100 hover:text-aspada-navy"
                  >
                    <span class="i-lucide-pencil text-base block" aria-hidden="true"></span>
                  </a>
                  <button
                    type="button"
                    title={active ? 'Deactivate party' : 'Activate party'}
                    onclick={() => handleToggleActive(p)}
                    class="p-1.5 rounded-lg text-aspada-steel hover:bg-slate-100 hover:text-aspada-navy cursor-pointer"
                  >
                    <span
                      class="{active ? 'i-lucide-user-x' : 'i-lucide-user-check'} text-base block"
                      aria-hidden="true"
                    ></span>
                  </button>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <!-- Mobile Cards -->
    <div class="md:hidden space-y-3">
      {#each parties as p (p.id)}
        {@const kindMeta = PARTY_KIND_META[p.kind]}
        {@const active = p.isActive !== false}
        <div class="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <a
                href="/admin/finance/parties/{p.id}"
                class="font-bold text-aspada-navy hover:underline"
              >
                {p.name}
              </a>
              <p class="text-xs text-aspada-steel">{p.phone || p.email || 'No contact info'}</p>
            </div>
            <span
              class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold {kindMeta.badgeClass}"
            >
              {kindMeta.label}
            </span>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <span
              class={active ? 'text-emerald-700 font-semibold' : 'text-slate-500 font-semibold'}
            >
              {active ? 'Active' : 'Inactive'}
            </span>
            <div class="flex gap-2">
              <a
                href="/admin/finance/parties/{p.id}"
                class="px-2.5 py-1 rounded-lg bg-slate-100 font-semibold text-aspada-navy"
              >
                View
              </a>
              <a
                href="/admin/finance/parties/{p.id}/edit"
                class="px-2.5 py-1 rounded-lg bg-aspada-navy font-semibold text-white"
              >
                Edit
              </a>
            </div>
          </div>
        </div>
      {/each}
    </div>

    {#if totalPages > 1}
      <div class="flex items-center justify-between pt-2">
        <p class="text-xs text-aspada-steel">Page {page} of {totalPages}</p>
        <div class="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onclick={() => fetchParties(page - 1)}
            class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onclick={() => fetchParties(page + 1)}
            class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    {/if}
  {/if}
</div>
