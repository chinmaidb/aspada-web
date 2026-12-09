<script lang="ts">
  import { onMount } from 'svelte'
  import type { Snippet } from 'svelte'

  interface Props {
    class?: string
    id?: string
    showButtons?: boolean
    containerClass?: string
    scrollSmooth?: boolean
    children?: Snippet
  }

  let {
    class: className = '',
    id,
    showButtons = true,
    containerClass = '',
    scrollSmooth = true,
    children,
  }: Props = $props()

  let scroller: HTMLDivElement | undefined = $state()
  let canScrollPrev = $state(false)
  let canScrollNext = $state(true)

  function updateButtons() {
    if (!scroller) return
    const { scrollLeft, scrollWidth, clientWidth } = scroller
    canScrollPrev = scrollLeft > 5
    canScrollNext = scrollLeft + clientWidth < scrollWidth - 5
  }

  function scrollPrev(e: MouseEvent) {
    e.preventDefault()
    scroller?.scrollBy({ left: -scroller.clientWidth * 0.75, behavior: 'smooth' })
  }

  function scrollNext(e: MouseEvent) {
    e.preventDefault()
    scroller?.scrollBy({ left: scroller.clientWidth * 0.75, behavior: 'smooth' })
  }

  onMount(() => {
    window.addEventListener('resize', updateButtons)
    const timer = setTimeout(updateButtons, 100)
    return () => {
      window.removeEventListener('resize', updateButtons)
      clearTimeout(timer)
    }
  })
</script>

<div class="relative group/scroller horizontal-scroller-container {containerClass}">
  {#if showButtons}
    <button
      type="button"
      onclick={scrollPrev}
      class="prev-btn absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/95 shadow-xl border border-slate-200 flex items-center justify-center text-aspada-navy md:opacity-0 md:group-hover/scroller:opacity-100 transition-all hover:bg-aspada-gold hover:text-white active:scale-95 md:hover:scale-110 cursor-pointer {!canScrollPrev
        ? 'opacity-0 pointer-events-none'
        : ''}"
      aria-label="Previous"
    >
      <span class="i-lucide-chevron-left text-xl md:text-2xl"></span>
    </button>

    <button
      type="button"
      onclick={scrollNext}
      class="next-btn absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/95 shadow-xl border border-slate-200 flex items-center justify-center text-aspada-navy md:opacity-0 md:group-hover/scroller:opacity-100 transition-all hover:bg-aspada-gold hover:text-white active:scale-95 md:hover:scale-110 cursor-pointer {!canScrollNext
        ? 'opacity-0 pointer-events-none'
        : ''}"
      aria-label="Next"
    >
      <span class="i-lucide-chevron-right text-xl md:text-2xl"></span>
    </button>
  {/if}

  <div
    {id}
    bind:this={scroller}
    onscroll={updateButtons}
    class="scroller-content flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-6 pb-6 -mx-4 px-4 sm:mx-0 sm:px-0 {scrollSmooth
      ? 'scroll-smooth'
      : ''} {className}"
  >
    {@render children?.()}
  </div>
</div>

<style>
  .no-scrollbar::-webkit-scrollbar {
    display: none;
  }
  .no-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
</style>
