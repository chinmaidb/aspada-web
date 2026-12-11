<script lang="ts">
  import {
    UsersFeatureOptions,
    UsersRoleOptions,
    type UsersResponse,
  } from '$types/pocketbase-types'
  import type { Snippet } from 'svelte'
  import { Toaster } from 'svelte-french-toast'

  interface Props {
    user: UsersResponse | null
    children: Snippet
  }

  let { user, children }: Props = $props()

  let sidebarOpen = $state(false)

  const features = $derived(user?.feature || [])
  const hasWebsite = $derived(features.includes(UsersFeatureOptions.website))
  const hasCms = $derived(features.includes(UsersFeatureOptions.blog))
  const hasCrm = $derived(features.includes(UsersFeatureOptions.crm))
  const hasDms = $derived(features.includes(UsersFeatureOptions.dms))
  const hasVms = $derived(features.includes(UsersFeatureOptions.vms))
  const hasTms = $derived(features.includes(UsersFeatureOptions.tms))
  const isAdminUser = $derived(user?.role === UsersRoleOptions.admin)

  function toggleSidebar() {
    sidebarOpen = !sidebarOpen
  }

  function closeSidebarOnMobile() {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      sidebarOpen = false
    }
  }

  async function handleLogout(e: SubmitEvent) {
    e.preventDefault()
    try {
      await fetch('/api/logout', { method: 'POST' })
    } catch (err) {
      console.error('Logout execution failed', err)
    } finally {
      window.location.href = '/admin/login'
    }
  }

  $effect(() => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = sidebarOpen ? 'hidden' : ''
    }
  })
</script>

<div class="flex min-h-screen bg-aspada-silver/10 relative overflow-x-hidden">
  <!-- Mobile Toggle Button -->
  <button
    id="mobile-sidebar-toggle"
    type="button"
    onclick={toggleSidebar}
    class="lg:hidden fixed top-4 right-4 z-60 bg-aspada-steel text-white p-2 rounded-lg shadow-lg hover:bg-aspada-steel/90 transition-all"
    aria-label="Toggle Menu"
  >
    {#if sidebarOpen}
      <span class="i-lucide-x text-2xl block"></span>
    {:else}
      <span class="i-lucide-menu text-2xl block"></span>
    {/if}
  </button>

  <!-- Backdrop for mobile -->
  {#if sidebarOpen}
    <div
      id="sidebar-overlay"
      role="presentation"
      onclick={toggleSidebar}
      class="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-opacity"
    ></div>
  {/if}

  <!-- Sidebar -->
  <aside
    id="admin-sidebar"
    class="fixed lg:static inset-y-0 left-0 z-50 w-64 bg-aspada-cream text-aspada-steel p-6 flex flex-col transform transition-transform duration-300 ease-in-out border-r border-aspada-steel/10 backdrop-blur-md lg:backdrop-blur-none lg:translate-x-0 {sidebarOpen
      ? 'translate-x-0'
      : '-translate-x-full'}"
  >
    <div class="flex-1 overflow-y-auto custom-scrollbar">
      <div class="flex items-center justify-between mb-10">
        <a
          href="/admin"
          onclick={closeSidebarOnMobile}
          class="text-aspada-steel font-bold text-xl tracking-tighter"
        >
          <span class="text-red-500 text-2xl">A</span>SPADA
          <span class="text-red-500 text-2xl">A</span>DMIN
        </a>
      </div>

      <nav class="space-y-1">
        {#if hasWebsite}
          <a
            href="/admin/projects"
            onclick={closeSidebarOnMobile}
            class="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-aspada-steel/5 transition-colors font-medium"
          >
            <span class="i-lucide-layout-grid text-lg opacity-70"></span>
            Projects
          </a>
          <a
            href="/admin/socials"
            onclick={closeSidebarOnMobile}
            class="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-aspada-steel/5 transition-colors font-medium"
          >
            <span class="i-lucide-share-2 text-lg opacity-70"></span>
            Social Details
          </a>
          <a
            href="/admin/gallery"
            onclick={closeSidebarOnMobile}
            class="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-aspada-steel/5 transition-colors font-medium"
          >
            <span class="i-lucide-image text-lg opacity-70"></span>
            Gallery
          </a>
          <a
            href="/admin/company"
            onclick={closeSidebarOnMobile}
            class="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-aspada-steel/5 transition-colors font-medium"
          >
            <span class="i-lucide-building text-lg opacity-70"></span>
            Company Profile
          </a>
          <a
            href="/admin/testimonials"
            onclick={closeSidebarOnMobile}
            class="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-aspada-steel/5 transition-colors font-medium"
          >
            <span class="i-lucide-message-square text-lg opacity-70"></span>
            Testimonials
          </a>
          <a
            href="/admin/stats"
            onclick={closeSidebarOnMobile}
            class="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-aspada-steel/5 transition-colors font-medium"
          >
            <span class="i-lucide-bar-chart-3 text-lg opacity-70"></span>
            Stats
          </a>
          <a
            href="/admin/leads"
            onclick={closeSidebarOnMobile}
            class="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-aspada-steel/5 transition-colors font-medium"
          >
            <span class="i-lucide-users text-lg opacity-70"></span>
            Leads
          </a>
        {/if}

        {#if hasCms}
          <a
            href="/admin/blog"
            onclick={closeSidebarOnMobile}
            class="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-aspada-steel/5 transition-colors font-medium"
          >
            <span class="i-lucide-pen-tool text-lg opacity-70"></span>
            Blog
          </a>
        {/if}

        {#if hasCrm || hasDms || hasTms}
          <div class="mt-8 pt-4 border-t border-aspada-steel/5">
            <p
              class="text-aspada-steel/40 text-[10px] font-bold mb-3 uppercase tracking-widest px-3"
            >
              Business Tools
            </p>

            {#if hasCrm}
              <div class="space-y-1">
                <p class="text-xs font-bold text-aspada-steel/60 px-3 mb-1">CRM</p>
                <a
                  href="/crm"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  Dashboard
                </a>
                <a
                  href="/crm/pipeline"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  Pipeline
                </a>
                <a
                  href="/crm/agents"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  Agents
                </a>
                <a
                  href="/crm/admin"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  Manage
                </a>
              </div>
            {/if}

            {#if hasDms}
              <div class="mt-6 space-y-1">
                <p class="text-xs font-bold text-aspada-steel/60 px-3 mb-1">DMS</p>
                <a
                  href="/admin/dms"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  Dashboard
                </a>
              </div>
            {/if}

            {#if hasTms}
              <div class="mt-6 space-y-1">
                <p class="text-xs font-bold text-aspada-steel/60 px-3 mb-1">TMS</p>
                <a
                  href="/admin/tasks"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  My Tasks
                </a>
                <a
                  href="/admin/tasks/board"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  Board
                </a>
                <a
                  href="/admin/tasks/calendar"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  Calendar
                </a>
                <a
                  href="/admin/tasks/workload"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  Workload
                </a>
              </div>
            {/if}

            {#if hasVms}
              <div class="mt-6 space-y-1">
                <p class="text-xs font-bold text-aspada-steel/60 px-3 mb-1">FINANCE</p>
                <a
                  href="/admin/finance"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  Overview
                </a>
                <a
                  href="/admin/finance/receipts"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  Receipts
                </a>
                <a
                  href="/admin/finance/payments"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  Payments
                </a>
                <a
                  href="/admin/finance/vouchers"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  All Vouchers
                </a>
                <a
                  href="/admin/finance/parties"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  Parties
                </a>
              </div>
            {/if}

            {#if isAdminUser}
              <div class="mt-6 space-y-1">
                <p class="text-xs font-bold text-aspada-steel/60 px-3 mb-1">ADMINISTRATION</p>
                <a
                  href="/admin/agents"
                  onclick={closeSidebarOnMobile}
                  class="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-aspada-steel/5 transition-colors text-sm"
                >
                  Agents
                </a>
              </div>
            {/if}
          </div>
        {/if}
      </nav>
    </div>

    <form id="logout-form" onsubmit={handleLogout} class="mt-auto pt-6">
      <button
        type="submit"
        class="w-full bg-red-500/10 hover:bg-red-500 text-red-600 hover:text-white py-2.5 px-4 rounded-xl font-bold transition-all cursor-pointer flex items-center justify-center gap-2 border border-red-500/20"
      >
        <span class="i-lucide-log-out text-lg"></span>
        Logout
      </button>
    </form>
  </aside>

  <main class="flex-1 p-4 lg:p-10 min-w-0">
    <div class="max-w-full mx-auto">
      {@render children()}
    </div>
    <Toaster />
  </main>
</div>

<style>
  .custom-scrollbar::-webkit-scrollbar {
    width: 4px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(var(--aspada-steel-rgb), 0.1);
    border-radius: 10px;
  }
</style>
