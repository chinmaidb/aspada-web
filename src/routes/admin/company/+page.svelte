<script lang="ts">
  import { CompanyProfileManager } from '$features/admin'
</script>

<svelte:head>
  <title>Company Profile</title>
</svelte:head>

<header class="flex justify-between items-center mb-8">
  <h1 class="text-3xl font-bold text-slate-900 uppercase tracking-tight">
    Manage <span class="text-aspada-gold">Company Profile</span>
  </h1>
</header>

<CompanyProfileManager />
