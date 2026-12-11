<script lang="ts">
  import { page } from '$app/state'
  import { UsersFeatureOptions, UsersRoleOptions } from '$types/pocketbase-types'
  import type { Snippet } from 'svelte'
  import type { LayoutData } from '../$types'

  let { data, children }: { data: LayoutData; children: Snippet } = $props()

  const features = $derived(data.user?.feature || [])
  const hasTms = $derived(features.includes(UsersFeatureOptions.tms))
  const isAdmin = $derived(data.user?.role === UsersRoleOptions.admin)

  const navItems = [
    { href: '/admin/tasks', label: 'My Tasks', icon: 'i-lucide-list-checks' },
    { href: '/admin/tasks/board', label: 'Board', icon: 'i-lucide-kanban' },
    { href: '/admin/tasks/calendar', label: 'Calendar', icon: 'i-lucide-calendar' },
    { href: '/admin/tasks/workload', label: 'Workload', icon: 'i-lucide-users' },
  ]
</script>

<svelte:head>
  <title>Task Management | Aspada Admin</title>
</svelte:head>

{#if !hasTms}
  <section
    aria-label="Access denied"
    class="bg-white rounded-3xl border border-amber-200 p-10 text-center max-w-xl mx-auto my-8 space-y-3 shadow-sm"
  >
    <span class="i-lucide-shield-alert text-4xl text-amber-600 inline-block" aria-hidden="true"
    ></span>
    <h1 class="text-2xl font-bold text-aspada-navy">TMS Access Required</h1>
    <p class="text-sm text-aspada-steel">
      Your account does not currently have access to the Task Management System. Contact an
      administrator if you need TMS enabled.
    </p>
    <a
      href="/admin"
      class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-navy text-white text-sm font-semibold hover:bg-aspada-steel transition-colors"
    >
      Back to Dashboard
    </a>
  </section>
{:else}
  <div class="space-y-6">
    <header
      class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4"
    >
      <div>
        <p class="text-xs font-bold uppercase tracking-widest text-aspada-steel/70">
          Task Management System
        </p>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-aspada-navy tracking-tight">
          Workspace Tasks
        </h1>
      </div>

      <nav aria-label="TMS sections" class="flex flex-wrap items-center gap-2">
        {#each navItems as item (item.href)}
          {@const active = page.url.pathname === item.href}
          <a
            href={item.href}
            aria-current={active ? 'page' : undefined}
            class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors {active
              ? 'bg-aspada-navy text-white shadow-sm'
              : 'bg-white text-aspada-steel border border-slate-200 hover:bg-slate-50'}"
          >
            <span class="{item.icon} text-base" aria-hidden="true"></span>
            {item.label}
          </a>
        {/each}

        {#if isAdmin}
          {@const creating = page.url.pathname === '/admin/tasks/new'}
          <a
            href="/admin/tasks/new"
            aria-current={creating ? 'page' : undefined}
            class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors {creating
              ? 'bg-aspada-gold text-aspada-navy shadow-sm'
              : 'bg-aspada-navy text-white hover:bg-aspada-steel shadow-sm'}"
          >
            <span class="i-lucide-plus text-base" aria-hidden="true"></span>
            New Task
          </a>
        {/if}
      </nav>
    </header>

    {@render children()}
  </div>
{/if}
