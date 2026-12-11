<script lang="ts">
  import { onMount } from 'svelte'
  import { marked } from 'marked'
  import pb from '$lib/pb'
  import type { TestimonialsResponse } from '$types/pocketbase-types'
  import type { TestimonialInfoExpand } from '$types/index'

  interface Props {
    testimonials?: TestimonialsResponse<TestimonialInfoExpand>[]
  }

  let { testimonials: testimonialsFromBe = [] }: Props = $props()

  const testimonials = $derived(
    testimonialsFromBe.map((testimonial) => {
      const name = testimonial.authorName || 'Valued Client'
      const initials = name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()

      return {
        id: testimonial.id,
        name,
        title: testimonial.title || '',
        role: testimonial.authorRole,
        text: testimonial.content,
        rating: testimonial.rating || 5,
        initials,
        attachments: testimonial.attachments?.map((filename) =>
          pb.files.getURL(testimonial, filename)
        ),
      }
    })
  )

  let currentIndex = $state(0)
  let throwingIndex = $state<number | null>(null)
  let autoPlayTimer: ReturnType<typeof setInterval> | null = null
  const INTERVAL_TIME = 5000

  function rotate() {
    if (testimonials.length === 0) return
    throwingIndex = currentIndex
    setTimeout(() => {
      currentIndex = (currentIndex + 1) % testimonials.length
      throwingIndex = null
    }, 300)
  }

  function startAutoPlay() {
    if (!autoPlayTimer && testimonials.length > 1) {
      autoPlayTimer = setInterval(rotate, INTERVAL_TIME)
    }
  }

  function stopAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer)
      autoPlayTimer = null
    }
  }

  function handleCardClick() {
    stopAutoPlay()
    rotate()
    startAutoPlay()
  }

  function getCardStyle(i: number) {
    if (throwingIndex === i) {
      return `z-index: ${testimonials.length + 1}; transform: translateX(120%) rotate(20deg); opacity: 0; pointer-events: none;`
    }
    const relIndex = (i - currentIndex + testimonials.length) % testimonials.length
    const zIndex = testimonials.length - relIndex
    const transform = `translateY(${relIndex * 25}px) scale(${1 - relIndex * 0.05})`
    const opacity = relIndex > 2 ? '0' : `${1 - relIndex * 0.3}`
    const pointerEvents = relIndex === 0 ? 'auto' : 'none'
    const filter = relIndex === 0 ? 'blur(0px)' : 'blur(2px)'
    return `z-index: ${zIndex}; transform: ${transform}; opacity: ${opacity}; pointer-events: ${pointerEvents}; filter: ${filter};`
  }

  onMount(() => {
    startAutoPlay()
    return () => stopAutoPlay()
  })
</script>

<section class="py-24 px-6 overflow-hidden bg-white/30">
  <div class="max-w-7xl mx-auto flex flex-col items-center gap-20">
    <!-- Header Section -->
    <div class="text-center space-y-8 max-w-3xl">
      <div class="space-y-4">
        <span
          class="text-aspada-gold font-black tracking-[0.4em] uppercase text-[10px] bg-aspada-gold/10 px-4 py-1.5 rounded-full inline-block"
        >
          Testimonials
        </span>
        <h2
          class="text-6xl md:text-7xl font-display font-black text-aspada-navy tracking-tight leading-[1.1]"
        >
          Voice of <br />
          <span class="text-aspada-gold italic font-serif font-light">Confidence.</span>
        </h2>
      </div>

      <p class="text-aspada-steel font-medium text-lg max-w-2xl mx-auto leading-relaxed">
        Our legacy is built on the trust of our clients. Experience the stories of those who found
        their dream spaces with us.
      </p>

      <div class="flex flex-col sm:flex-row items-center justify-center gap-8">
        <a
          class="group flex items-center gap-3 bg-aspada-navy text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-aspada-gold transition-all duration-500 shadow-xl hover:shadow-aspada-gold/20"
          href="/testimonials"
        >
          View All Stories
          <div
            class="i-lucide-arrow-right w-5 h-5 group-hover:translate-x-1 transition-transform"
          ></div>
        </a>

        <div class="flex items-center gap-4">
          <div class="flex -space-x-3">
            {#each testimonials as testimonial (testimonial.id)}
              <div
                class="w-12 h-12 rounded-full border-2 border-white bg-aspada-cream flex items-center justify-center text-[10px] font-black text-aspada-navy shadow-sm ring-2 ring-aspada-gold/10 uppercase"
              >
                {testimonial.initials}
              </div>
            {/each}
            <div
              class="w-12 h-12 rounded-full bg-aspada-navy border-2 border-white flex items-center justify-center text-[10px] font-black text-white shadow-sm ring-2 ring-aspada-gold/10"
            >
              +150
            </div>
          </div>
          <span
            class="text-[10px] font-bold text-aspada-navy/40 uppercase tracking-widest leading-none"
          >
            Families Impacted
          </span>
        </div>
      </div>
    </div>

    <!-- Card Stack Section -->
    <div
      class="relative h-[800px] md:h-[600px] w-full max-w-5xl mx-auto"
      id="card-stack"
      role="region"
      aria-label="Client testimonials carousel"
      onmouseenter={stopAutoPlay}
      onmouseleave={startAutoPlay}
    >
      {#each testimonials as testimonial, i (testimonial.id)}
        <div
          data-testimonial-card
          role="button"
          tabindex="0"
          onclick={handleCardClick}
          onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && handleCardClick()}
          style={getCardStyle(i)}
          class="glass-surface absolute inset-0 rounded-3xl cursor-pointer select-none transition-all duration-700 ease-out overflow-hidden group/card"
        >
          <div class="flex flex-col md:flex-row h-full">
            <!-- Editorial Image Section -->
            <div
              class="w-full md:w-[45%] h-64 md:h-auto relative overflow-hidden bg-aspada-cream shrink-0"
            >
              {#if testimonial.attachments && testimonial.attachments.length > 0}
                <img
                  src={testimonial.attachments[0]}
                  class="w-full h-full object-cover grayscale-[0.2] group-hover/card:grayscale-0 group-hover/card:scale-105 transition-all duration-1000"
                  alt="Project showcase"
                />
              {:else}
                <div class="w-full h-full flex items-center justify-center text-aspada-gold/20">
                  <div class="i-lucide-building-2 w-32 h-32"></div>
                </div>
              {/if}
            </div>

            <!-- Editorial Content Section -->
            <div class="flex-1 p-10 md:p-14 flex flex-row">
              <div class="flex flex-col h-full w-full">
                <!-- Rating & Quote Icon -->
                <div class="flex justify-between items-start mb-8">
                  <div class="flex text-aspada-gold gap-1">
                    {#each Array.from({ length: 5 }) as _, starI (starI)}
                      <div
                        class={`i-lucide-star w-4 h-4 ${starI < testimonial.rating ? 'fill-current' : 'opacity-20'}`}
                      ></div>
                    {/each}
                  </div>
                  <div class="i-lucide-quote w-10 h-10 text-aspada-gold/20"></div>
                </div>

                <!-- Client Identity -->
                <div class="mb-10">
                  <h4
                    class="font-display font-black text-[10px] text-aspada-gold uppercase tracking-[0.4em] mb-3"
                  >
                    {testimonial.role}
                  </h4>
                  <p
                    class="text-4xl md:text-5xl font-display font-black text-aspada-navy tracking-tighter leading-none italic"
                  >
                    {#if testimonial.title}
                      <span>{testimonial.title}. </span>
                    {/if}
                    {testimonial.name}
                  </p>
                </div>

                <!-- Main Text -->
                <div class="relative flex-grow">
                  <div
                    class="text-aspada-steel font-medium italic text-xl md:text-2xl leading-relaxed text-balance prose-custom"
                  >
                    <!-- eslint-disable-next-line svelte/no-at-html-tags -- CMS-authored testimonial markdown rendered via marked -->
                    {@html marked.parse(testimonial.text || '')}
                  </div>
                </div>

                <!-- Additional Images (Miniatures) -->
                {#if testimonial.attachments && testimonial.attachments.length > 1}
                  <div class="mt-8 pt-8 border-t border-slate-100 flex gap-4">
                    {#each testimonial.attachments.slice(1, 4) as img (img)}
                      <div
                        class="w-16 h-16 rounded-xl overflow-hidden border border-slate-100 shadow-sm"
                      >
                        <img src={img} class="w-full h-full object-cover" alt="Detail" />
                      </div>
                    {/each}
                  </div>
                {/if}
              </div>
            </div>
          </div>
        </div>
      {/each}
    </div>
  </div>
</section>
