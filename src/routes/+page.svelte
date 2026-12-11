<script lang="ts">
  import { ActionDock, Footer, LazyLoad, Navbar } from '$features/shared'
  import { Hero, StatsSection } from '$features/home'
  import { loadAddress } from '$features/home/lazy'
  import { loadProjectCategory, loadProjectGallery } from '$features/projects/lazy'
  import { loadTestimonials } from '$features/testimonials/lazy'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  const mapsUrl = 'https://maps.app.goo.gl/ByMKK3ayuos1PQQt8'
</script>

<svelte:head>
  <title>Aspada Developers | Shivamogga's Finest</title>
  <meta
    name="description"
    content="Aspada - Building Legacy, Crafting Dreams. Premium Real Estate Development."
  />
  {#if data.heroLcpImage}
    <link rel="preload" as="image" href={data.heroLcpImage} fetchpriority="high" />
  {/if}
</svelte:head>

<Navbar companyProfile={data.companyProfile ?? undefined} isAuthenticated={data.isAuthenticated} />

<main>
  <Hero projects={data.projects} durationPerImage={5000} />
  <StatsSection stats={data.stats} />
  <section class="py-16 px-4 sm:py-24 sm:px-6">
    <LazyLoad loader={loadProjectGallery} props={{ projects: data.projects }} minHeight="420px" />
    <LazyLoad loader={loadProjectCategory} minHeight="320px" />
  </section>
  <section class="py-6 px-4 sm:py-8 sm:px-6">
    <LazyLoad
      loader={loadTestimonials}
      props={{ testimonials: data.testimonials }}
      minHeight="360px"
    />
  </section>
  <LazyLoad loader={loadAddress} props={{ mapsUrl }} minHeight="420px" />
</main>

{#if data.companyProfile}
  <Footer companyProfile={data.companyProfile} />
  <ActionDock companyProfile={data.companyProfile} />
{/if}
