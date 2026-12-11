<script lang="ts">
  import { ActionDock, Footer, LazyLoad, Navbar, SocialEmbed } from '$features/shared'
  import {
    loadAmenitiesCarousel,
    loadGalleryLightbox,
    loadProjectEnquiryModal,
  } from '$features/projects/lazy'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  const project = $derived(data.project)
  const amenities = $derived(data.amenities)
  const specifications = $derived(data.specifications)
  const galleryImages = $derived(data.galleryImages)
  const socials = $derived(
    [...data.socials].sort((a, b) => new Date(b.updated).getTime() - new Date(a.updated).getTime())
  )
  const brochureUrl = $derived(data.brochureUrl)

  const iconForProjectCategory: Record<string, string> = {
    plots: 'i-lucide-map',
    commercial: 'i-lucide-building-2',
    residential: 'i-lucide-home',
  }

  const colorForProjectStatus: Record<string, string> = {
    ongoing: 'bg-yellow-500',
    upcoming: 'bg-aspada-steel/80',
    completed: 'bg-green-500',
  }
</script>

<svelte:head>
  <title>{project.title} | Aspada Developers</title>
</svelte:head>

<Navbar companyProfile={data.companyProfile ?? undefined} isAuthenticated={data.isAuthenticated} />

<main class="min-h-screen bg-aspada-cream/10">
  <!-- Hero Section -->
  <div class="relative h-[60vh] sm:h-[70vh] w-full overflow-hidden">
    <div
      class="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/40 to-slate-900/90 z-10"
    ></div>
    {#if project.coverVideo}
      <video autoplay muted loop playsinline class="absolute inset-0 w-full h-full object-cover">
        <source src={project.coverVideo} />
      </video>
    {:else}
      <img
        src={project.coverImage}
        alt={project.title}
        class="absolute inset-0 w-full h-full object-cover"
      />
    {/if}
    <div
      class="absolute inset-0 z-20 flex flex-col justify-end pb-12 px-4 sm:pb-20 sm:px-12 max-w-7xl mx-auto w-full"
    >
      <div class="space-y-4 animate-in slide-in-from-bottom-10 fade-in duration-700">
        <div class="flex items-center gap-3">
          <span
            class="px-4 py-1.5 rounded-full bg-[#d4af37] text-white font-bold text-xs tracking-widest uppercase"
          >
            {project.category}
          </span>
          <span
            class={`px-4 py-1.5 rounded-full font-bold text-xs tracking-widest uppercase backdrop-blur-md ${
              project.status === 'completed'
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
            }`}
          >
            {project.status}
          </span>
        </div>

        <h1
          class="text-3xl sm:text-5xl md:text-7xl font-bold text-white tracking-tight drop-shadow-2xl"
        >
          {project.title}
        </h1>

        {#if project.addressLine1 || project.city || project.district}
          <div class="flex items-center gap-2 text-slate-300 text-lg">
            <span class="i-lucide-map-pin text-[#d4af37]"></span>
            <span>
              {project.addressLine1 || ''}, {project.city || ''}, {project.district || ''}
            </span>
          </div>
        {/if}
      </div>
    </div>
  </div>

  <!-- Action Bar -->
  <div class="sticky top-24 z-30 bg-white/80 backdrop-blur-xl border-b border-slate-200">
    <div
      class="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap justify-between items-center gap-4"
    >
      <div
        class="flex gap-4 sm:gap-6 text-sm font-semibold text-aspada-navy overflow-x-auto no-scrollbar whitespace-nowrap mask-linear-fade pb-1 sm:pb-0 w-full sm:w-auto"
      >
        <a href="#overview" class="hover:text-aspada-gold transition-colors">Overview</a>
        {#if amenities.length > 0}
          <a href="#amenities" class="hover:text-aspada-gold transition-colors">Amenities</a>
        {/if}
        {#if specifications.length > 0 && specifications.every((item) => item.showInTiles)}
          <a href="#specifications" class="hover:text-aspada-gold transition-colors">
            Specifications
          </a>
        {/if}
        {#if galleryImages.length > 0}
          <a href="#gallery" class="hover:text-aspada-steel transition-colors">Gallery</a>
        {/if}
      </div>

      <div class="flex gap-3">
        {#if brochureUrl}
          <a
            href={brochureUrl}
            target="_blank"
            class="px-4 py-2 text-sm font-bold text-slate-700 hover:text-[#d4af37] border border-slate-300 rounded-lg hover:bg-slate-50 transition-all flex items-center gap-2"
          >
            <span class="i-lucide-download"></span>
            Download Brochure
          </a>
        {/if}
      </div>
    </div>
  </div>

  <div class="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-16">
      <!-- Main Content -->
      <div class="col-span-2 space-y-24">
        {#if specifications.length > 0 && specifications.every((item) => item.showInTiles)}
          <section id="specifications" class="scroll-mt-42">
            <h2 class="text-3xl font-bold text-aspada-navy mb-8 flex items-center gap-3">
              <span class="w-8 h-1 bg-aspada-navy"></span>
              Specifications
            </h2>
            <div
              class="grid grid-cols-2 md:grid-cols-4 gap-2 border-2 border-aspada-navy rounded-2xl p-4"
            >
              {#each specifications.filter((item) => item.showInTiles) as item (item.id)}
                <div class="p-4 rounded-2xl flex flex-col">
                  <div class="flex-1">
                    <p class="text-aspada-navy font-semibold text-md leading-6 mb-4">
                      {item.title}
                    </p>
                    <span class="text-aspada-steel text-xs leading-6 mb-4">{item.summary}</span>
                  </div>
                </div>
              {/each}
            </div>
          </section>
        {/if}

        <section id="overview" class="scroll-mt-42">
          <h2 class="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-3">
            <span class="w-8 h-1 bg-aspada-steel"></span>
            Project Overview
          </h2>
          <div
            class="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-800 prose-p:text-slate-600 prose-li:text-slate-600"
          >
            <!-- eslint-disable-next-line svelte/no-at-html-tags -- CMS-authored project description markdown rendered via marked -->
            {@html project.description}
          </div>
        </section>

        {#if amenities.length > 0}
          <section id="amenities" class="scroll-mt-42">
            <h2 class="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-3">
              <span class="w-8 h-1 bg-aspada-steel"></span>
              Premium Amenities
            </h2>
            <LazyLoad loader={loadAmenitiesCarousel} props={{ amenities }} minHeight="280px" />
          </section>
        {/if}

        {#if galleryImages.length > 0}
          <section id="gallery" class="scroll-mt-42">
            <h2 class="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-3">
              <span class="w-8 h-1 bg-aspada-steel"></span>
              Gallery
            </h2>
            <LazyLoad
              loader={loadGalleryLightbox}
              props={{ images: galleryImages, projectTitle: project.title, layout: 'scroll' }}
              minHeight="320px"
            />
          </section>
        {/if}
      </div>

      <!-- Sidebar -->
      <div class="space-y-8">
        <div class="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 top-32">
          <div class="pb-6 mb-6 border-b border-slate-100">
            <h3 class="text-xl font-bold text-slate-800">At a Glance</h3>
          </div>

          <div class="space-y-6">
            <div class="flex items-center gap-4">
              <div
                class="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"
              >
                <span class={iconForProjectCategory[project.category]}></span>
              </div>
              <div>
                <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">Type</p>
                <p class="font-semibold text-slate-800 uppercase">{project.category}</p>
              </div>
            </div>

            <div class="flex items-center gap-4">
              <div
                class="w-10 h-10 rounded-full flex items-center justify-center {colorForProjectStatus[
                  project.status
                ]}"
              >
                <span class="i-lucide-activity text-white"></span>
              </div>
              <div>
                <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">Status</p>
                <p class="font-semibold text-slate-800 uppercase">{project.status}</p>
              </div>
            </div>
          </div>

          <LazyLoad
            loader={loadProjectEnquiryModal}
            props={{
              projectTitle: project.title,
              latitude: project.location?.lat,
              longitude: project.location?.lon,
            }}
            minHeight="56px"
          />
        </div>

        {#if socials.length > 0}
          <div class="sticky top-32 space-y-6">
            <h3 class="font-bold text-aspada-steel px-2">Social Updates</h3>
            <div class="max-h-[600px] overflow-y-auto pr-2 custom-scrollbar space-y-4">
              {#each socials as social, index (social.id)}
                <SocialEmbed
                  {index}
                  title={social.title}
                  shareUrl={social.shareUrl}
                  shareUrlType={social.shareUrlType}
                />
              {/each}
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
</main>

{#if data.companyProfile}
  <Footer companyProfile={data.companyProfile} />
  <ActionDock companyProfile={data.companyProfile} />
{/if}
