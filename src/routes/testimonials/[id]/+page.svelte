<script lang="ts">
  import Footer from '$components/Footer.svelte'
  import Navbar from '$components/Navbar.svelte'
  import pb from '$lib/pb'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  const testimonial = $derived(data.testimonial)
  const project = $derived(data.project)
  const initials = $derived(
    (testimonial.authorName || 'VC')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  )
</script>

<svelte:head>
  <title>{testimonial.authorName} - Testimonial | Aspada Developers</title>
</svelte:head>

<Navbar companyProfile={data.companyProfile ?? undefined} isAuthenticated={data.isAuthenticated} />

<main class="min-h-screen bg-slate-50 flex flex-col">
  <div class="bg-aspada-navy py-6 px-4 sm:py-12 sm:px-6">
    <div class="max-w-4xl mx-auto">
      <a
        href="/testimonials"
        class="text-slate-400 hover:text-[#d4af37] transition-colors flex items-center gap-2 text-sm font-bold uppercase tracking-widest"
      >
        ← Back to All Stories
      </a>
    </div>
  </div>

  <div class="flex-1 flex items-center justify-center py-6 px-4 sm:py-12 sm:px-6">
    <div class="max-w-4xl w-full">
      <div
        class="bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#d4af37]/20 relative"
      >
        <div class="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <svg
            width="200"
            height="200"
            viewBox="0 0 24 24"
            fill="currentColor"
            class="text-[#d4af37]"
          >
            <path
              d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H15.017C14.4647 8 14.017 8.44772 14.017 9V11C14.017 11.5523 13.5693 12 13.017 12H12.017V5H22.017V15C22.017 18.3137 19.3307 21 16.017 21H14.017ZM5.0166 21L5.0166 18C5.0166 16.8954 5.91203 16 7.0166 16H10.0166C10.5689 16 11.0166 15.5523 11.0166 15V9C11.0166 8.44772 10.5689 8 10.0166 8H6.0166C5.46432 8 5.0166 8.44772 5.0166 9V11C5.0166 11.5523 4.56889 12 4.0166 12H3.0166V5H13.0166V15C13.0166 18.3137 10.3303 21 7.0166 21H5.0166Z"
            ></path>
          </svg>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-[1fr,2fr] min-h-[400px]">
          <div
            class="bg-slate-900 p-6 sm:p-10 flex flex-col items-center text-center justify-center relative overflow-hidden"
          >
            <div class="absolute inset-0 bg-[#d4af37]/10"></div>

            <div class="relative z-10">
              <div
                class="relative w-32 h-32 rounded-[2.5rem] border-4 border-[#d4af37]/50 shadow-xl mb-6 bg-white flex items-center justify-center text-4xl font-display font-black text-aspada-navy rotate-3"
              >
                {initials}
              </div>
              <h1 class="text-2xl font-bold text-white mb-2">
                {testimonial.authorName}
              </h1>

              <div class="flex text-[#d4af37] justify-center gap-1 mb-6 text-lg">
                {#each Array.from({ length: testimonial.rating }) as _, idx (idx)}
                  ★
                {/each}
                {#each Array.from({ length: 5 - testimonial.rating }) as _, idx (idx)}
                  ☆
                {/each}
              </div>

              {#if project}
                <div
                  class="inline-block bg-white/10 backdrop-blur px-4 py-2 rounded-lg border border-white/10"
                >
                  <span class="block text-xs text-slate-400 uppercase tracking-widest mb-1">
                    Project
                  </span>
                  <span class="text-aspada-cream font-medium">{project.title}</span>
                </div>
              {/if}
            </div>
          </div>

          <div class="p-6 md:p-14 flex items-center bg-white">
            <div>
              <blockquote
                class="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-800 prose-p:text-slate-600 prose-li:text-slate-600 italic leading-relaxed font-light"
              >
                <!-- eslint-disable-next-line svelte/no-at-html-tags -- CMS-authored testimonial markdown rendered via marked -->
                {@html data.testimonialContent}
              </blockquote>

              {#if testimonial.attachments && testimonial.attachments.length > 0}
                <div class="mt-8 pt-8 border-t border-slate-100">
                  <p class="text-[10px] font-black uppercase tracking-[0.2em] text-aspada-navy/30 mb-6">
                    Verified Project Showcase
                  </p>
                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {#each testimonial.attachments as filename (filename)}
                      <div
                        class="relative group/img overflow-hidden rounded-2xl aspect-square shadow-md border border-slate-100"
                      >
                        <img
                          src={pb.files.getURL(testimonial, filename)}
                          class="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110"
                          alt="Project showcase"
                        />
                      </div>
                    {/each}
                  </div>
                </div>
              {/if}

              <a
                href="/testimonials"
                class="text-slate-400 hover:text-aspada-gold mt-10 transition-colors flex items-center gap-2 text-md font-bold uppercase tracking-widest"
              >
                ← Back to client stories
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</main>

{#if data.companyProfile}
  <Footer companyProfile={data.companyProfile} />
{/if}
