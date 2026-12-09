<script lang="ts">
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import { fade, slide } from 'svelte/transition'
  import pb from '../../lib/pb'
  import {
    Collections,
    type LeadsResponse,
    LeadsSourceOptions,
    LeadsStatusOptions,
  } from '../../types/pocketbase-types'

  let {
    initialLeads = [],
    token = '',
    user = null,
  } = $props<{
    initialLeads?: LeadsResponse[]
    token?: string
    user?: any
  }>()

  $effect(() => {
    if (token) {
      pb.authStore.save(token, user)
    }
  })

  let leads = $state<LeadsResponse[]>([])
  let loading = $state(true)

  $effect(() => {
    leads = initialLeads
    loading = initialLeads.length === 0
  })
  let searchTerm = $state('')
  let statusFilter = $state<string>('All')
  let selectedLeadId = $state<string | null>(null)
  let showStats = $state(true)
  let showAddModal = $state(false)
  let saving = $state(false)
  let editedInterest = $state('')

  let newLead = $state({
    fullName: '',
    contactNo: '',
    contactEmail: '',
    source: LeadsSourceOptions.website,
    status: LeadsStatusOptions.New,
    preferredLocation: '',
    interest: '',
    budgetMin: undefined as number | undefined,
    budgetMax: undefined as number | undefined,
  })

  const filteredLeads = $derived(
    leads.filter((lead) => {
      const q = searchTerm.trim().toLowerCase()
      const matchesSearch =
        !q ||
        lead.fullName?.toLowerCase().includes(q) ||
        lead.contactNo?.toLowerCase().includes(q) ||
        lead.contactEmail?.toLowerCase().includes(q)

      const matchesStatus = statusFilter === 'All' || lead.status === statusFilter
      return matchesSearch && matchesStatus
    })
  )

  const selectedLead = $derived(leads.find((l) => l.id === selectedLeadId) || null)

  $effect(() => {
    editedInterest = selectedLead?.interest || ''
  })

  const stats = $derived({
    total: leads.length,
    new: leads.filter((l) => l.status === LeadsStatusOptions.New).length,
    qualified: leads.filter((l) => l.status === LeadsStatusOptions.Qualified).length,
    closed: leads.filter((l) => l.status === LeadsStatusOptions.Closed).length,
  })

  async function fetchLeads() {
    loading = true
    try {
      const records = await pb.collection(Collections.Leads).getFullList<LeadsResponse>({
        sort: '-created',
      })
      leads = records
    } catch (error) {
      console.error('Error fetching leads:', error)
      toast.error('Failed to load leads')
    } finally {
      loading = false
    }
  }

  async function updateLeadStatus(leadId: string, newStatus: LeadsStatusOptions) {
    try {
      const record = await pb.collection(Collections.Leads).update<LeadsResponse>(leadId, {
        status: newStatus,
      })
      leads = leads.map((l) => (l.id === leadId ? record : l))
      toast.success(`Lead marked as ${newStatus}`)
    } catch (error) {
      console.error('Status update failed:', error)
      toast.error('Update failed')
    }
  }

  async function saveLeadInterest() {
    if (!selectedLead) return
    saving = true
    try {
      const record = await pb
        .collection(Collections.Leads)
        .update<LeadsResponse>(selectedLead.id, {
          interest: editedInterest,
        })
      leads = leads.map((l) => (l.id === selectedLead.id ? record : l))
      toast.success('Lead notes saved')
    } catch (error) {
      console.error('Failed to save lead notes:', error)
      toast.error('Failed to save notes')
    } finally {
      saving = false
    }
  }

  async function createLead(e: SubmitEvent) {
    e.preventDefault()
    if (!newLead.fullName.trim()) {
      toast.error('Please enter a full name')
      return
    }
    saving = true
    try {
      const record = await pb.collection(Collections.Leads).create<LeadsResponse>({
        ...newLead,
        fullName: newLead.fullName.trim(),
        contactEmail: newLead.contactEmail.trim(),
        contactNo: newLead.contactNo.trim(),
        preferredLocation: newLead.preferredLocation.trim(),
        interest: newLead.interest.trim(),
      })
      if (!leads.some((l) => l.id === record.id)) {
        leads = [record, ...leads]
      }
      selectedLeadId = record.id
      showAddModal = false
      newLead = {
        fullName: '',
        contactNo: '',
        contactEmail: '',
        source: LeadsSourceOptions.website,
        status: LeadsStatusOptions.New,
        preferredLocation: '',
        interest: '',
        budgetMin: undefined,
        budgetMax: undefined,
      }
      toast.success('Lead added')
    } catch (error) {
      console.error('Create lead failed:', error)
      toast.error('Failed to add lead')
    } finally {
      saving = false
    }
  }

  async function deleteLead(leadId: string) {
    if (!confirm('Are you sure you want to delete this lead?')) return
    try {
      await pb.collection(Collections.Leads).delete(leadId)
      leads = leads.filter((l) => l.id !== leadId)
      if (selectedLeadId === leadId) selectedLeadId = null
      toast.success('Lead deleted')
    } catch (error) {
      console.error('Delete failed:', error)
      toast.error('Delete failed')
    }
  }

  onMount(() => {
    if (initialLeads.length === 0) {
      fetchLeads()
    } else {
      loading = false
    }

    let active = true
    const unsubscribePromise = pb.collection(Collections.Leads).subscribe('*', (e) => {
      if (!active) return
      if (e.action === 'create') {
        const rec = e.record as LeadsResponse
        if (!leads.some((l) => l.id === rec.id)) {
          leads = [rec, ...leads]
        }
      } else if (e.action === 'update') {
        const rec = e.record as LeadsResponse
        leads = leads.map((l) => (l.id === rec.id ? rec : l))
      } else if (e.action === 'delete') {
        leads = leads.filter((l) => l.id !== e.record.id)
        if (selectedLeadId === e.record.id) selectedLeadId = null
      }
    })

    return () => {
      active = false
      unsubscribePromise.then((unsubscribe) => unsubscribe()).catch(() => {})
    }
  })

  function getStatusColor(status: string) {
    switch (status) {
      case 'New':
        return 'bg-aspada-steel text-aspada-cream'
      case 'Contacted':
        return 'bg-purple-600 text-white'
      case 'Qualified':
        return 'bg-emerald-600 text-white'
      case 'Site Visit':
        return 'bg-cyan-600 text-white'
      case 'Negotiation':
        return 'bg-aspada-gold text-aspada-navy'
      case 'Closed':
        return 'bg-green-700 text-white'
      case 'Lost':
        return 'bg-rose-600 text-white'
      default:
        return 'bg-aspada-navy/70 text-aspada-cream'
    }
  }

  const statusOptions = ['All', ...Object.values(LeadsStatusOptions)]
</script>

<div class="flex flex-col h-full gap-6 p-4 md:p-6 font-sans">
  <!-- Header & Bento Stats -->
  <header class="flex flex-col gap-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <span class="text-[10px] font-bold uppercase tracking-[0.25em] text-aspada-steel">
          CRM Pipeline
        </span>
        <h1 class="text-3xl md:text-4xl font-display font-extrabold text-aspada-navy tracking-tight">
          Leads Manager
        </h1>
      </div>
      <div class="flex items-center gap-2.5">
        <button
          onclick={fetchLeads}
          class="bento-card p-3.5 text-aspada-navy hover:border-aspada-gold/60 active:scale-95 group"
          title="Refresh Data"
          aria-label="Refresh leads"
        >
          <span
            class="i-lucide-refresh-cw group-active:rotate-180 transition-transform duration-500"
          ></span>
        </button>
        <button
          title={showStats ? 'Hide Stats' : 'Show Stats'}
          aria-label="Toggle stats"
          onclick={() => (showStats = !showStats)}
          class="bento-card p-3.5 text-aspada-navy hover:border-aspada-gold/60 active:scale-95"
        >
          <span class={showStats ? 'i-lucide-eye-off' : 'i-lucide-bar-chart-2'}></span>
        </button>
        <button
          onclick={() => (showAddModal = true)}
          class="flex items-center gap-2 px-5 py-3.5 bg-aspada-gold text-aspada-navy font-bold uppercase tracking-wider text-xs rounded-2xl shadow-lg hover:bg-aspada-navy hover:text-aspada-cream active:scale-95 transition-all"
        >
          <span class="i-lucide-user-plus"></span>
          Add New Lead
        </button>
      </div>
    </div>

    {#if showStats}
      <div class="bento-grid grid-cols-2 lg:grid-cols-4" transition:slide>
        {#each [{ label: 'Total Leads', value: stats.total, accent: 'text-aspada-navy', bar: 'bg-aspada-navy' }, { label: 'New', value: stats.new, accent: 'text-aspada-steel', bar: 'bg-aspada-steel' }, { label: 'Qualified', value: stats.qualified, accent: 'text-emerald-700', bar: 'bg-emerald-600' }, { label: 'Closed', value: stats.closed, accent: 'text-aspada-gold', bar: 'bg-aspada-gold' }] as stat}
          <div class="bento-card p-5 relative overflow-hidden">
            <div class={`absolute top-0 left-0 right-0 h-1 ${stat.bar}`}></div>
            <p class="text-[10px] uppercase tracking-[0.22em] font-bold text-aspada-navy/55 mb-1">
              {stat.label}
            </p>
            <p class={`text-3xl font-display font-black ${stat.accent}`}>{stat.value}</p>
          </div>
        {/each}
      </div>
    {/if}
  </header>

  <!-- Main Bento Workspace -->
  <div class="bento-grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-0">
    <!-- Leads List Panel (hidden on mobile when a lead is selected) -->
    <div
      class="glass-surface rounded-3xl p-5 flex-col gap-4 lg:col-span-5 min-h-[420px] {selectedLead
        ? 'hidden lg:flex'
        : 'flex'}"
    >
      <!-- Search & Filters -->
      <div class="space-y-3">
        <div class="relative group">
          <input
            type="text"
            bind:value={searchTerm}
            placeholder="Search by name, email or phone..."
            class="w-full pl-11 pr-4 py-3.5 rounded-2xl text-sm"
          />
          <span
            class="absolute left-4 top-1/2 -translate-y-1/2 text-aspada-steel/60 text-lg group-focus-within:text-aspada-gold transition-colors"
          >
            <span class="i-lucide-search"></span>
          </span>
        </div>

        <div class="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {#each statusOptions as option}
            <button
              onclick={() => (statusFilter = option)}
              class="px-3.5 py-2 rounded-xl whitespace-nowrap text-[11px] font-bold uppercase tracking-wider transition-all
                     {statusFilter === option
                ? 'bg-aspada-navy text-aspada-cream shadow-md'
                : 'bg-aspada-silver/40 text-aspada-navy/70 hover:bg-aspada-silver/70'}"
            >
              {option}
            </button>
          {/each}
        </div>
      </div>

      <!-- Scrollable List -->
      <div class="flex-1 overflow-y-auto pr-1 custom-scrollbar">
        {#if loading}
          <div class="flex flex-col items-center justify-center h-48 gap-3 text-aspada-steel">
            <div
              class="w-10 h-10 border-4 border-aspada-gold border-t-transparent rounded-full animate-spin"
            ></div>
            <p class="text-sm font-bold animate-pulse">Fetching leads...</p>
          </div>
        {:else if filteredLeads.length === 0}
          <div class="flex flex-col items-center justify-center h-48 gap-3 text-aspada-navy/40">
            <span class="i-lucide-users text-5xl opacity-30"></span>
            <p class="font-bold text-sm">No leads found</p>
          </div>
        {:else}
          <div class="space-y-2.5">
            {#each filteredLeads as lead (lead.id)}
              <button
                onclick={() => (selectedLeadId = lead.id)}
                class="w-full group text-left p-4 rounded-2xl border transition-all relative overflow-hidden
                       {selectedLeadId === lead.id
                  ? 'border-aspada-gold bg-aspada-gold/10 shadow-sm'
                  : 'border-aspada-steel/10 bg-white/75 hover:border-aspada-gold/40 hover:bg-white'}"
              >
                <div class="flex justify-between items-start gap-3">
                  <div class="min-w-0">
                    <p class="font-display font-bold text-aspada-navy truncate text-base">
                      {lead.fullName || 'Anonymous'}
                    </p>
                    <p class="text-xs text-aspada-steel font-medium truncate mt-0.5">
                      {lead.contactEmail || 'No email'} • {lead.contactNo || 'No phone'}
                    </p>
                  </div>
                  <div class="flex flex-col items-end gap-1.5 shrink-0">
                    <span
                      class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider {getStatusColor(
                        lead.status || ''
                      )}"
                    >
                      {lead.status || 'New'}
                    </span>
                    <span class="text-[10px] text-aspada-navy/45 font-semibold">
                      {new Date(lead.created).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </button>
            {/each}
          </div>
        {/if}
      </div>
    </div>

    <!-- Lead Details Panel (visible on mobile when selectedLead exists) -->
    <div
      class="glass-surface rounded-3xl overflow-hidden flex-col lg:col-span-7 {selectedLead
        ? 'flex'
        : 'hidden lg:flex'}"
    >
      {#if selectedLead}
        <div class="flex flex-col h-full" transition:fade>
          <!-- Detail Header -->
          <div class="p-6 md:p-8 bg-gradient-to-r from-aspada-navy to-aspada-steel text-white">
            <div class="flex justify-between items-start gap-4">
              <div>
                <button
                  onclick={() => (selectedLeadId = null)}
                  class="lg:hidden inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-aspada-gold mb-3"
                >
                  <span class="i-lucide-arrow-left"></span> Back to Leads
                </button>
                <h2 class="text-2xl md:text-3xl font-display font-extrabold tracking-tight">
                  {selectedLead.fullName || 'Anonymous'}
                </h2>
                <p class="text-aspada-silver/70 font-semibold text-xs mt-1 uppercase tracking-widest">
                  Lead ID: {selectedLead.id}
                </p>
              </div>
              <button
                onclick={() => deleteLead(selectedLead.id)}
                class="p-3 bg-rose-500/20 hover:bg-rose-500 text-white rounded-2xl transition-all border border-white/15"
                title="Delete Lead"
                aria-label="Delete lead"
              >
                <span class="i-lucide-trash-2"></span>
              </button>
            </div>

            <div class="grid grid-cols-2 gap-3 mt-6">
              <div class="glass-surface-dark rounded-2xl p-3.5">
                <p class="text-[10px] uppercase font-bold text-aspada-silver/60 mb-1">Source</p>
                <p class="font-bold text-sm flex items-center gap-2 text-aspada-cream">
                  <span class="i-lucide-globe text-aspada-gold"></span>
                  {selectedLead.source || 'Unknown'}
                </p>
              </div>
              <div class="glass-surface-dark rounded-2xl p-3.5">
                <p class="text-[10px] uppercase font-bold text-aspada-silver/60 mb-1">Created</p>
                <p class="font-bold text-sm flex items-center gap-2 text-aspada-cream">
                  <span class="i-lucide-calendar text-aspada-gold"></span>
                  {new Date(selectedLead.created).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          <!-- Detail Content -->
          <div class="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 custom-scrollbar">
            <!-- Contact Info -->
            <section>
              <h3
                class="text-xs uppercase tracking-widest font-bold text-aspada-steel mb-3 flex items-center gap-2"
              >
                <span class="i-lucide-contact"></span> Contact Information
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="bento-card p-4">
                  <p class="text-[10px] uppercase font-bold text-aspada-navy/50 mb-1">
                    Email Address
                  </p>
                  <a
                    href="mailto:{selectedLead.contactEmail}"
                    class="font-bold text-sm text-aspada-navy hover:text-aspada-steel transition-colors break-all"
                  >
                    {selectedLead.contactEmail || 'Not provided'}
                  </a>
                </div>
                <div class="bento-card p-4">
                  <p class="text-[10px] uppercase font-bold text-aspada-navy/50 mb-1">
                    Phone Number
                  </p>
                  <a
                    href="tel:{selectedLead.contactNo}"
                    class="font-bold text-sm text-aspada-navy hover:text-aspada-steel transition-colors"
                  >
                    {selectedLead.contactNo || 'Not provided'}
                  </a>
                </div>
              </div>
            </section>

            <!-- Interests & Preferences -->
            <section>
              <h3
                class="text-xs uppercase tracking-widest font-bold text-aspada-steel mb-3 flex items-center gap-2"
              >
                <span class="i-lucide-heart"></span> Interests & Notes
              </h3>
              <div class="bento-card p-5 space-y-4">
                <div>
                  <label
                    for="lead-interest"
                    class="block text-[10px] uppercase font-bold text-aspada-navy/50 mb-2"
                  >
                    Interested In / Notes
                  </label>
                  <textarea
                    id="lead-interest"
                    rows="3"
                    bind:value={editedInterest}
                    placeholder="Add lead interest or follow-up notes..."
                    class="w-full p-3.5 text-sm rounded-2xl"
                  ></textarea>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <p class="text-[10px] uppercase font-bold text-aspada-navy/50 mb-1">
                      Preferred Location
                    </p>
                    <p class="font-bold text-sm text-aspada-navy">
                      {selectedLead.preferredLocation || 'Any'}
                    </p>
                  </div>
                  <div>
                    <p class="text-[10px] uppercase font-bold text-aspada-navy/50 mb-1">
                      Budget Range
                    </p>
                    <p class="font-bold text-sm text-aspada-navy">
                      {#if selectedLead.budgetMin || selectedLead.budgetMax}
                        ₹{selectedLead.budgetMin?.toLocaleString() || '0'} - ₹{selectedLead.budgetMax?.toLocaleString() ||
                          'Any'}
                      {:else}
                        Not specified
                      {/if}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <!-- Status Management -->
            <section>
              <h3
                class="text-xs uppercase tracking-widest font-bold text-aspada-steel mb-3 flex items-center gap-2"
              >
                <span class="i-lucide-trello"></span> Update Lead Status
              </h3>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {#each Object.values(LeadsStatusOptions) as status}
                  <button
                    onclick={() => updateLeadStatus(selectedLead.id, status)}
                    class="p-3 rounded-2xl border text-[11px] font-bold uppercase tracking-tight transition-all
                           {selectedLead.status === status
                      ? 'bg-aspada-navy text-aspada-cream border-aspada-navy shadow-md'
                      : 'bg-white/80 text-aspada-navy/70 border-aspada-steel/15 hover:border-aspada-gold'}"
                  >
                    {status}
                  </button>
                {/each}
              </div>
            </section>
          </div>

          <!-- Footer Actions -->
          <div
            class="p-5 bg-aspada-silver/20 border-t border-aspada-steel/15 flex justify-end gap-3"
          >
            <button
              class="px-5 py-3 rounded-2xl bg-white border border-aspada-steel/20 text-aspada-navy font-bold uppercase tracking-wider text-xs hover:bg-aspada-silver/30 transition-all"
              onclick={() => (selectedLeadId = null)}
            >
              Close
            </button>
            <button
              disabled={saving}
              class="px-6 py-3 rounded-2xl bg-aspada-gold text-aspada-navy font-bold uppercase tracking-wider text-xs shadow-md hover:bg-aspada-navy hover:text-aspada-cream disabled:opacity-50 transition-all"
              onclick={saveLeadInterest}
            >
              {saving ? 'Saving...' : 'Save Notes'}
            </button>
          </div>
        </div>
      {:else}
        <div
          class="flex flex-col items-center justify-center h-full text-aspada-navy/40 gap-5 p-12 text-center"
          transition:fade
        >
          <div
            class="w-20 h-20 rounded-full bg-aspada-silver/30 flex items-center justify-center border-2 border-dashed border-aspada-steel/25"
          >
            <span class="i-lucide-user-check text-3xl text-aspada-steel"></span>
          </div>
          <div>
            <h3 class="text-xl font-display font-bold text-aspada-navy">Select a lead</h3>
            <p class="text-sm font-medium mt-1.5 max-w-xs text-aspada-steel/80">
              Choose a lead from the list to view their profile, update notes, and manage status.
            </p>
          </div>
        </div>
      {/if}
    </div>
  </div>
</div>

<!-- Add New Lead Modal -->
{#if showAddModal}
  <div
    class="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-aspada-navy/60 backdrop-blur-md"
    transition:fade={{ duration: 150 }}
  >
    <div
      class="absolute inset-0"
      role="button"
      tabindex="0"
      aria-label="Close modal"
      onclick={() => (showAddModal = false)}
      onkeydown={(e) => e.key === 'Escape' && (showAddModal = false)}
    ></div>
    <form
      onsubmit={createLead}
      class="glass-surface relative w-full max-w-lg rounded-3xl p-6 md:p-8 space-y-4 z-10 max-h-[90vh] overflow-y-auto custom-scrollbar"
    >
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-display font-extrabold text-aspada-navy">Add New Lead</h2>
        <button
          type="button"
          onclick={() => (showAddModal = false)}
          aria-label="Close"
          class="glass-pill w-9 h-9 flex items-center justify-center text-aspada-cream hover:bg-aspada-gold hover:text-aspada-navy transition-colors"
        >
          <span class="i-lucide-x"></span>
        </button>
      </div>

      <div class="space-y-3">
        <input
          type="text"
          required
          bind:value={newLead.fullName}
          placeholder="Full Name *"
          class="text-sm"
        />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            bind:value={newLead.contactNo}
            placeholder="Phone Number"
            class="text-sm"
          />
          <input
            type="email"
            bind:value={newLead.contactEmail}
            placeholder="Email Address"
            class="text-sm"
          />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select bind:value={newLead.source} class="text-sm">
            {#each Object.values(LeadsSourceOptions) as src}
              <option value={src}>{src}</option>
            {/each}
          </select>
          <select bind:value={newLead.status} class="text-sm">
            {#each Object.values(LeadsStatusOptions) as st}
              <option value={st}>{st}</option>
            {/each}
          </select>
        </div>
        <input
          type="text"
          bind:value={newLead.preferredLocation}
          placeholder="Preferred Location"
          class="text-sm"
        />
        <textarea
          rows="3"
          bind:value={newLead.interest}
          placeholder="Interest / Notes"
          class="text-sm"
        ></textarea>
      </div>

      <div class="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onclick={() => (showAddModal = false)}
          class="px-5 py-3 rounded-2xl bg-white border border-aspada-steel/20 text-aspada-navy font-bold text-xs uppercase tracking-wider"
        >
          Cancel
        </button>
        <button type="submit" disabled={saving} class="text-xs">
          {saving ? 'Creating...' : 'Create Lead'}
        </button>
      </div>
    </form>
  </div>
{/if}

<style>
  .no-scrollbar::-webkit-scrollbar {
    display: none;
  }
  .no-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
</style>
