<script lang="ts">
  import ActionDock from '$components/ActionDock.svelte'
  import Footer from '$components/Footer.svelte'
  import LoadingSection from '$components/LoadingSection.svelte'
  import Navbar from '$components/Navbar.svelte'
  import ProjectList from '$components/projects/ProjectList.svelte'
  import commercial from '$lib/../assets/commercial.webp'
  import layout from '$lib/../assets/layout.webp'
  import residential from '$lib/../assets/residential.webp'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  const imageToLoad = $derived(
    data.category === 'plots' ? layout : data.category === 'commercial' ? commercial : residential
  )
</script>

<svelte:head>
  <title>Our Projects | Aspada Developers</title>
</svelte:head>

<Navbar companyProfile={data.companyProfile ?? undefined} isAuthenticated={data.isAuthenticated} />

<LoadingSection sectionId="mainSection" skeletonCount={5} minHeight="600px" class="py-16 px-4 sm:py-24 sm:px-6">
  <div class="relative w-full h-full overflow-hidden">
    <img src={imageToLoad} loading="lazy" decoding="async" alt="Projects Hero" class="w-full h-full object-cover" />
    <div class="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-transparent"></div>
  </div>

  <main class="pt-24 pb-12 px-4 sm:pt-32 sm:pb-20 sm:px-6 min-h-screen">
    <div class="max-w-7xl mx-auto">
      <div class="mb-20 text-center max-w-3xl mx-auto">
        <span class="text-aspada-navy/70 font-bold tracking-[0.3em] uppercase text-xl sm:text-2xl">
          Projects
        </span>
        <h1 class="text-3xl sm:text-5xl md:text-7xl font-semibold mt-6 text-aspada-steel mb-8">
          Ongoing<span class="text-aspada-gold/70 italic font-light">Projects</span>
        </h1>
        <p class="text-aspada-steel/60 text-lg sm:text-xl leading-relaxed">
          Explore our projects of meticulously crafted residential layouts and commercial spaces
          that redefine modern living.
        </p>
      </div>

      {#if data.ongoingProjects.length > 0}
        <ProjectList projects={data.ongoingProjects} layout="masonry" />
      {:else}
        <div class="text-center py-20 bg-aspada-silver/5 rounded-3xl border border-white/10">
          <p class="text-aspada-steel/50 text-2xl">Projects are currently being lined up.</p>
          <p class="text-lg mt-2 text-aspada-steel/40">More will be available soon.</p>
        </div>
      {/if}

      {#if data.completedProjects.length > 0}
        <div class="mb-20 text-center max-w-3xl mx-auto">
          <h1 class="text-3xl sm:text-5xl md:text-7xl font-semibold mt-6 text-aspada-steel mb-8">
            Completed<span class="text-aspada-gold/70 italic font-light">Projects</span>
          </h1>
        </div>
        <section>
          <ProjectList projects={data.completedProjects} />
        </section>
      {/if}

      {#if data.upcomingProjects.length > 0}
        <div class="mb-20 text-center max-w-3xl mx-auto">
          <h1 class="text-3xl sm:text-5xl md:text-7xl font-semibold mt-6 text-aspada-steel mb-8">
            Upcoming<span class="text-aspada-gold/70 italic font-light">Projects</span>
          </h1>
        </div>
        <section>
          <ProjectList projects={data.upcomingProjects} />
        </section>
      {/if}
    </div>
  </main>
</LoadingSection>

{#if data.companyProfile}
  <Footer companyProfile={data.companyProfile} />
  <ActionDock companyProfile={data.companyProfile} />
{/if}
