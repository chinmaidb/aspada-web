<script lang="ts">
  import layout from '../assets/layout.webp'
  import commercial from '../assets/commercial.webp'
  import residential from '../assets/residential.webp'

  type Category = {
    title: string
    description: string
    href: string
    image: string
  }

  const categories: Category[] = [
    {
      title: 'Layouts',
      description: 'Residential layouts & plotted developments',
      href: '/projects/plots',
      image: layout,
    },
    {
      title: 'Residential',
      description: 'Apartments, villas & gated communities',
      href: '/projects/residential',
      image: residential,
    },
    {
      title: 'Commercial',
      description: 'Retail, office & mixed-use projects',
      href: '/projects/commercial',
      image: commercial,
    },
  ]
</script>

<section class="px-6 py-20">
  <div class="mx-auto max-w-7xl">
    <div class="bento-grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-2">
      {#each categories as item, idx (item.href)}
        {@const isFeatured = idx === 0}
        <a
          href={item.href}
          class={`bento-card group relative overflow-hidden flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aspada-gold hover:-translate-y-1 hover:shadow-xl hover:border-aspada-gold/40 ${
            isFeatured
              ? 'lg:col-span-6 lg:row-span-2 min-h-[420px] lg:min-h-[580px] flex-col justify-between p-5 sm:p-6'
              : 'lg:col-span-6 min-h-[260px] flex-col sm:flex-row items-stretch gap-5 p-4 sm:p-5'
          }`}
        >
          <div
            class={`relative overflow-hidden rounded-2xl shrink-0 ${
              isFeatured ? 'w-full h-64 sm:h-80' : 'w-full sm:w-52 h-48 sm:h-auto'
            }`}
          >
            <img
              src={item.image}
              alt={item.title ?? `${item.title} Feature image`}
              width="800"
              class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
              decoding="async"
            />
            <span
              class="glass-pill absolute top-3 left-3 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-aspada-cream"
            >
              Premium Collection
            </span>
          </div>

          <div class="relative z-10 flex flex-1 flex-col justify-between py-2 text-aspada-navy">
            <div class="space-y-3">
              <h3
                class="text-3xl sm:text-4xl font-display font-extrabold uppercase tracking-tight leading-none text-aspada-navy group-hover:text-aspada-steel transition-colors"
              >
                {item.title}
              </h3>
              <p class="text-base text-aspada-steel/80 max-w-sm font-normal leading-relaxed">
                {item.description}
              </p>
            </div>

            <div
              class="mt-6 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-aspada-steel group-hover:text-aspada-navy transition-colors"
            >
              <span
                class="h-[1px] w-8 bg-aspada-gold transition-all duration-300 group-hover:w-14"
              ></span>
              Explore projects
              <div
                class="flex h-8 w-8 items-center justify-center rounded-full border border-aspada-gold/40 text-aspada-navy group-hover:bg-aspada-gold group-hover:border-aspada-gold transition-all duration-300"
              >
                <span class="i-lucide-arrow-right text-base"></span>
              </div>
            </div>
          </div>
        </a>
      {/each}
    </div>
  </div>
</section>
