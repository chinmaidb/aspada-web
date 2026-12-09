<script lang="ts">
  import ActionDock from '$components/ActionDock.svelte'
  import Footer from '$components/Footer.svelte'
  import Navbar from '$components/Navbar.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }
</script>

<svelte:head>
  <title>{data.post.title} - Aspada Blog</title>
  <meta name="description" content={data.description} />
  {#if data.fileURL}
    <meta property="og:image" content={data.fileURL} />
  {/if}
</svelte:head>

<Navbar companyProfile={data.companyProfile ?? undefined} isAuthenticated={data.isAuthenticated} />

<main class="min-h-screen bg-slate-50 pt-24 pb-12 sm:pt-32 sm:pb-16">
  <article class="max-w-4xl mx-auto px-6">
    <header class="mb-12 text-center">
      {#if data.post.expand?.tags}
        <div class="flex flex-wrap justify-center gap-2 mb-6">
          {#each data.post.expand.tags as tag (tag.id ?? tag.title)}
            <span
              class="text-aspada-gold text-sm font-bold tracking-widest uppercase px-3 py-1 border border-aspada-gold/20 rounded-full"
            >
              {tag.title}
            </span>
          {/each}
        </div>
      {/if}

      <h1
        class="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold text-aspada-navy/90 mb-6 leading-tight"
      >
        {data.post.title}
      </h1>

      <div class="flex items-center justify-center gap-4 text-aspada-steel font-medium">
        <time datetime={data.post.created}>{formatDate(data.post.created)}</time>
        <span>•</span>
        <span>Aspada Team</span>
      </div>
    </header>

    {#if data.post.featuredImage}
      <div class="mb-8 sm:mb-16 rounded-3xl overflow-hidden shadow-2xl aspect-video relative">
        <img src={data.fileURL} alt={data.post.title} class="w-full h-full object-cover" />
        <div
          class="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"
        ></div>
      </div>
    {/if}

    <div
      class="prose prose-lg prose-slate max-w-none
             prose-headings:font-display prose-headings:text-aspada-navy
             prose-a:text-[#d4af37] prose-a:no-underline hover:prose-a:underline
             prose-blockquote:border-l-[#d4af37] prose-blockquote:bg-white/50 prose-blockquote:py-2 prose-blockquote:pr-4"
    >
      <!-- eslint-disable-next-line svelte/no-at-html-tags -- CMS-authored blog post markdown rendered via marked -->
      {@html data.contentHtml}
    </div>
  </article>

  <div class="max-w-4xl mx-auto px-6 mt-16 pt-8 border-t border-slate-200">
    <a
      href="/blog"
      class="inline-flex items-center gap-2 text-aspada-navy font-bold hover:text-[#d4af37] transition-colors"
    >
      <span class="i-lucide-arrow-left text-xl"></span>
      Back to Blog
    </a>
  </div>
</main>

{#if data.companyProfile}
  <Footer companyProfile={data.companyProfile} />
  <ActionDock companyProfile={data.companyProfile} />
{/if}
