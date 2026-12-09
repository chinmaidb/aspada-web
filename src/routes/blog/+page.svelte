<script lang="ts">
  import ActionDock from '$components/ActionDock.svelte'
  import PostList from '$components/blog/PostList.svelte'
  import Footer from '$components/Footer.svelte'
  import Navbar from '$components/Navbar.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

<svelte:head>
  <title>Blog - Aspada Developers</title>
  <meta
    name="description"
    content="Insights, updates, and stories from the world of luxury real estate development."
  />
</svelte:head>

<Navbar companyProfile={data.companyProfile ?? undefined} isAuthenticated={data.isAuthenticated} />

<section class="relative bg-aspada-navy py-24 px-4 sm:py-30 sm:px-8 overflow-hidden">
  <div class="max-w-7xl mx-auto relative z-10">
    <h1 class="text-3xl sm:text-4xl md:text-6xl font-bold text-aspada-cream mb-6">Latest News</h1>
    <p class="text-lg sm:text-xl text-aspada-cream max-w-2xl">
      Insights, updates, and stories from the world of luxury real estate development.
    </p>
  </div>

  <div
    class="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-[#d4af37]/10 to-transparent pointer-events-none"
  ></div>
</section>

<main class="min-h-screen bg-slate-50 py-12 px-4 sm:py-16 sm:px-8">
  <div class="max-w-7xl mx-auto">
    {#if data.posts.length > 0}
      <PostList posts={data.posts} />
    {:else}
      <div class="text-center py-24 text-slate-500">
        <p class="text-xl">No stories published yet.</p>
      </div>
    {/if}
  </div>
</main>

{#if data.companyProfile}
  <Footer companyProfile={data.companyProfile} />
  <ActionDock companyProfile={data.companyProfile} />
{/if}
