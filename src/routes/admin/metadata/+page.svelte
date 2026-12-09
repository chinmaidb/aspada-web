<script lang="ts">
  import StatsSettingsManager from '$components/admin/StatsSettingsManager.svelte'
</script>

<svelte:head>
  <title>Metadata Manager</title>
</svelte:head>

<header class="flex justify-between items-center mb-8">
  <h1 class="text-3xl font-bold text-slate-900 uppercase tracking-tight">
    Manage <span class="text-aspada-gold">Project Details</span>
  </h1>
</header>

<StatsSettingsManager />
