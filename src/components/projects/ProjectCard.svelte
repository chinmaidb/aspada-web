<script lang="ts">
  import pb from '../../lib/pb'
  import type { ProjectExpand } from '../../types'
  import type { ProjectsResponse } from '../../types/pocketbase-types'

  const { project, variant = 'medium' } = $props<{
    project: ProjectsResponse<ProjectExpand>
    variant?: 'small' | 'medium' | 'large'
  }>()

  const city = $derived(project.city ?? 'Unknown')
  const district = $derived(project.district ?? 'Unknown')
  const location = $derived(`${city}, ${district}`)
  const status = $derived(project.status ?? 'Ongoing')
  const coverImageUrl = $derived(
    pb.files.getURL(project.expand?.coverImage, project.expand?.coverImage?.attachment, {
      thumb: '1200',
      quality: 80,
    })
  )

  const variants = $derived(
    {
      small: {
        aspect: 'aspect-[4/3]',
        padding: 'p-4',
        title: 'text-sm',
        meta: 'text-[10px]',
        cta: 'w-8 h-8 text-sm',
      },
      medium: {
        aspect: 'aspect-[16/10]',
        padding: 'p-6',
        title: 'text-base',
        meta: 'text-xs',
        cta: 'w-10 h-10 text-lg',
      },
      large: {
        aspect: 'aspect-[3/4]',
        padding: 'p-8',
        title: 'text-lg sm:text-xl',
        meta: 'text-sm',
        cta: 'w-12 h-12 text-xl',
      },
    }[variant]
  )
</script>

<a
  href={`/projects/${project.category}/${project.id}`}
  target="_blank"
  aria-label={`View details for ${project.title}`}
  class="
    bento-card
    group
    relative
    flex
    flex-col
    overflow-hidden
    hover:-translate-y-1
    hover:shadow-xl
    hover:border-aspada-gold/40
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-aspada-gold
  "
>
  <!-- Image -->
  <div class={`relative ${variants.aspect} overflow-hidden rounded-t-3xl`}>
    {#if project.coverImage}
      <img
        src={coverImageUrl}
        alt={project.title}
        loading="lazy"
        decoding="async"
        class="
          w-full h-full object-cover
          transition-transform duration-700
          group-hover:scale-105
        "
      />
    {/if}

    <div class="absolute top-3 left-3">
      <span
        class="
          glass-pill
          px-3 py-1
          text-aspada-cream
          text-[10px]
          font-bold
          uppercase
          tracking-wider
        "
      >
        {status}
      </span>
    </div>
  </div>

  <!-- Content -->
  <div class={`flex flex-col flex-grow ${variants.padding}`}>
    <span class={`text-aspada-steel font-bold uppercase tracking-widest mb-2 ${variants.meta}`}>
      {project.category}
    </span>

    <h3
      class={`
        font-display
        font-bold
        text-aspada-navy
        leading-tight
        mb-2
        transition-colors
        group-hover:text-aspada-steel
        ${variants.title}
      `}
    >
      {project.title}
    </h3>

    <div class={`flex items-center gap-1.5 text-aspada-navy/60 uppercase ${variants.meta}`}>
      <span class="i-lucide-map-pin text-sm text-aspada-gold"></span>
      {location}
    </div>

    <div class="mt-auto pt-4 border-t border-aspada-steel/15 flex justify-between items-center">
      <span class="text-xs font-bold uppercase tracking-widest text-aspada-navy/70"> View Details </span>

      <div
        class={`
          flex items-center justify-center
          rounded-xl
          bg-aspada-navy
          text-aspada-cream
          transition-all duration-300
          group-hover:bg-aspada-gold
          group-hover:text-aspada-navy
          ${variants.cta}
        `}
      >
        <span class="i-lucide-arrow-right"></span>
      </div>
    </div>
  </div>
</a>
