<script lang="ts">
  import ActionDock from '$components/ActionDock.svelte'
  import Address from '$components/Address.svelte'
  import Footer from '$components/Footer.svelte'
  import Hero from '$components/Hero.svelte'
  import Navbar from '$components/Navbar.svelte'
  import ProjectCategory from '$components/ProjectCategory.svelte'
  import ProjectGallery from '$components/ProjectGallery.svelte'
  import StatsSection from '$components/StatsSection.svelte'
  import Testimonials from '$components/Testimonials.svelte'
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
    <ProjectGallery projects={data.projects} />
    <ProjectCategory />
  </section>
  <section class="py-6 px-4 sm:py-8 sm:px-6">
    <Testimonials testimonials={data.testimonials} />
  </section>
  <Address {mapsUrl} />
</main>

{#if data.companyProfile}
  <Footer companyProfile={data.companyProfile} />
  <ActionDock companyProfile={data.companyProfile} />
{/if}
