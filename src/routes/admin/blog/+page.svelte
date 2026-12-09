<script lang="ts">
  import ContentManager from '$components/admin/ContentManager.svelte'
</script>

<svelte:head>
  <title>Admin Content Manager</title>
</svelte:head>

<main class="min-h-screen p-8">
  <div class="max-w-6xl mx-auto">
    <header class="mb-10">
      <h1 class="text-4xl font-bold text-aspada-navy mb-2">Content Management</h1>
      <p class="text-slate-600">
        Manage your blog posts, categories, and tags from a single dashboard.
      </p>
    </header>

    <ContentManager />
  </div>
</main>
