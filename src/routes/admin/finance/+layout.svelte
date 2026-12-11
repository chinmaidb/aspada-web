<script lang="ts">
  import { page } from '$app/state'
  import { UsersFeatureOptions } from '$types/pocketbase-types'
  import type { Snippet } from 'svelte'
  import type { LayoutData } from '../$types'

  let { data, children }: { data: LayoutData; children: Snippet } = $props()

  const features = $derived(data.user?.feature || [])
  const hasVms = $derived(features.includes(UsersFeatureOptions.vms))

  const navItems = [
    { href: '/admin/finance', label: 'Overview', icon: 'i-lucide-layout-dashboard' },
    { href: '/admin/finance/receipts', label: 'Receipts', icon: 'i-lucide-arrow-down-left' },
    { href: '/admin/finance/payments', label: 'Payments', icon: 'i-lucide-arrow-up-right' },
    {
      href: '/admin/finance/vouchers',
      label: 'All Vouchers',
      icon: 'i-lucide-receipt-indian-rupee',
    },
    { href: '/admin/finance/parties', label: 'Parties', icon: 'i-lucide-building-2' },
  ]
</script>

<svelte:head>
  <title>Finance & Vouchers | Aspada Admin</title>
</svelte:head>

{#if !hasVms}
  <section
    aria-label="Access denied"
    class="bg-white rounded-3xl border border-amber-200 p-10 text-center max-w-xl mx-auto my-8 space-y-3 shadow-sm"
  >
    <span class="i-lucide-shield-alert text-4xl text-amber-600 inline-block" aria-hidden="true"
    ></span>
    <h1 class="text-2xl font-bold text-aspada-navy">Finance Access Required</h1>
    <p class="text-sm text-aspada-steel">
      Your account does not currently have access to the Voucher Management System (VMS). Contact an
      administrator if you need VMS enabled.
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
      class="print:hidden flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-4"
    >
      <div>
        <p class="text-xs font-bold uppercase tracking-widest text-aspada-steel/70">
          Voucher Management System
        </p>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-aspada-navy tracking-tight">
          Finance & Vouchers
        </h1>
      </div>

      <nav aria-label="Finance sections" class="flex flex-wrap items-center gap-2">
        {#each navItems as item (item.href)}
          {@const active =
            item.href === '/admin/finance'
              ? page.url.pathname === item.href
              : page.url.pathname.startsWith(item.href)}
          <a
            href={item.href}
            aria-current={active ? 'page' : undefined}
            class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors {active
              ? 'bg-aspada-navy text-white shadow-sm'
              : 'bg-white text-aspada-steel border border-slate-200 hover:bg-slate-50'}"
          >
            <span class="{item.icon} text-base" aria-hidden="true"></span>
            {item.label}
          </a>
        {/each}
      </nav>
    </header>

    {@render children()}
  </div>
{/if}
