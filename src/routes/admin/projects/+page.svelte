<script lang="ts">
  import ProjectManager from '$components/admin/ProjectManager.svelte'
</script>

<svelte:head>
  <title>Manage Projects</title>
</svelte:head>

<div class="flex justify-between items-center mb-8">
  <h1 class="text-3xl font-bold text-aspada-steel uppercase tracking-tight">
    Projects <span class="text-aspada-gold">Inventory</span>
  </h1>
</div>

<ProjectManager />
