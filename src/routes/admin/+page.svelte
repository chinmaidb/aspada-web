<script lang="ts">
  import { UsersFeatureOptions, UsersRoleOptions } from '$types/pocketbase-types'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  const features = $derived(data.user?.feature || [])
  const hasWebsite = $derived(features.includes(UsersFeatureOptions.website))
  const hasCms = $derived(features.includes(UsersFeatureOptions.blog))
  const hasCrm = $derived(features.includes(UsersFeatureOptions.crm))
  const hasDms = $derived(features.includes(UsersFeatureOptions.dms))
  const hasTms = $derived(features.includes(UsersFeatureOptions.tms))
  const hasVms = $derived(features.includes(UsersFeatureOptions.vms))
  const isAdmin = $derived(data.user?.role === UsersRoleOptions.admin)
</script>

<svelte:head>
  <title>Admin Dashboard</title>
</svelte:head>

<section class="space-y-8">
  <header>
    <h1 class="text-4xl font-extrabold text-aspada-navy tracking-tight">Admin Dashboard</h1>
    <p class="text-aspada-steel mt-2">Manage your business tools and content.</p>
  </header>

  <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
    {#if hasWebsite}
      <a
        href="/admin/projects"
        class="group bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:shadow-xl transition"
      >
        <h2 class="text-xl font-bold text-aspada-navy group-hover:text-aspada-gold">Projects</h2>
        <p class="mt-2 text-aspada-steel">Create, edit, and manage property projects.</p>
      </a>

      <a
        href="/admin/gallery"
        class="group bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:shadow-xl transition"
      >
        <h2 class="text-xl font-bold text-aspada-navy group-hover:text-aspada-gold">Gallery</h2>
        <p class="mt-2 text-aspada-steel">Manage gallery images.</p>
      </a>

      <a
        href="/admin/testimonials"
        class="group bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:shadow-xl transition"
      >
        <h2 class="text-xl font-bold text-aspada-navy group-hover:text-aspada-gold">
          Testimonials
        </h2>
        <p class="mt-2 text-aspada-steel">Manage customer testimonials and ratings.</p>
      </a>

      <a
        href="/admin/socials"
        class="group bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:shadow-xl transition"
      >
        <h2 class="text-xl font-bold text-aspada-navy group-hover:text-aspada-gold">
          Social Details
        </h2>
        <p class="mt-2 text-aspada-steel">Manage social media links and handles.</p>
      </a>

      <a
        href="/admin/company"
        class="group bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:shadow-xl transition"
      >
        <h2 class="text-xl font-bold text-aspada-navy group-hover:text-aspada-gold">
          Company Profile
        </h2>
        <p class="mt-2 text-aspada-steel">Update company contact info and address.</p>
      </a>

      <a
        href="/admin/stats"
        class="group bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:shadow-xl transition"
      >
        <h2 class="text-xl font-bold text-aspada-navy group-hover:text-aspada-gold">Stats</h2>
        <p class="mt-2 text-aspada-steel">Manage property statistics and data.</p>
      </a>

      <a
        href="/admin/leads"
        class="group bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:shadow-xl transition"
      >
        <h2 class="text-xl font-bold text-aspada-navy group-hover:text-aspada-gold">Leads</h2>
        <p class="mt-2 text-aspada-steel">Manage potential customer leads and inquiries.</p>
      </a>
    {/if}

    {#if hasCms}
      <a
        href="/admin/blog"
        class="group bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:shadow-xl transition"
      >
        <h2 class="text-xl font-bold text-aspada-navy group-hover:text-aspada-gold">Blog</h2>
        <p class="mt-2 text-aspada-steel">Manage blog posts and latest news for your clients.</p>
      </a>
    {/if}

    {#if hasCrm}
      <a
        href="/crm"
        class="group bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:shadow-xl transition"
      >
        <h2 class="text-xl font-bold text-aspada-navy group-hover:text-aspada-gold">CRM</h2>
        <p class="mt-2 text-aspada-steel">Manage leads, agents, and track pipeline activities.</p>
      </a>
    {/if}

    {#if hasDms}
      <a
        href="/admin/dms"
        class="group bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:shadow-xl transition"
      >
        <h2 class="text-xl font-bold text-aspada-navy group-hover:text-aspada-gold">DMS</h2>
        <p class="mt-2 text-aspada-steel">Manage documents and process workflows.</p>
      </a>
    {/if}

    {#if hasTms}
      <a
        href="/admin/tasks"
        class="group bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:shadow-xl transition"
      >
        <h2 class="text-xl font-bold text-aspada-navy group-hover:text-aspada-gold">Tasks (TMS)</h2>
        <p class="mt-2 text-aspada-steel">
          Track assigned tasks, deadlines, and workflow progress.
        </p>
      </a>
    {/if}

    {#if hasVms}
      <a
        href="/admin/finance"
        class="group bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:shadow-xl transition"
      >
        <h2 class="text-xl font-bold text-aspada-navy group-hover:text-aspada-gold">
          Finance & Vouchers
        </h2>
        <p class="mt-2 text-aspada-steel">
          Manage receipts, payments, multi-line vouchers, customers, and suppliers.
        </p>
      </a>
    {/if}

    {#if isAdmin}
      <a
        href="/admin/agents"
        class="group bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:shadow-xl transition"
      >
        <h2 class="text-xl font-bold text-aspada-navy group-hover:text-aspada-gold">
          Operational Agents
        </h2>
        <p class="mt-2 text-aspada-steel">
          Associate staff authentication accounts with operational agent profiles.
        </p>
      </a>
    {/if}
  </div>
</section>
