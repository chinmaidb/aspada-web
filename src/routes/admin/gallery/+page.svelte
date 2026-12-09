<script lang="ts">
  import GalleryManager from '$components/admin/GalleryManager.svelte'
</script>

<svelte:head>
  <title>Gallery Manager</title>
</svelte:head>

<header class="flex justify-between items-center mb-8">
  <h1 class="text-3xl font-bold text-slate-900 uppercase tracking-tight">
    Manage <span class="text-aspada-gold">Gallery</span>
  </h1>
</header>

<GalleryManager />
