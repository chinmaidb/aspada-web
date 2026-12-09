<script lang="ts">
  import '../styles/global.css'
  import { onMount } from 'svelte'
  import type { Snippet } from 'svelte'

  let { children }: { children: Snippet } = $props()

  let tracker: HTMLDivElement | undefined = $state()

  onMount(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!tracker) return
      tracker.style.setProperty('--mx', `${e.clientX}px`)
      tracker.style.setProperty('--my', `${e.clientY}px`)
      tracker.style.opacity = '1'
    }
    const onPointerLeave = () => {
      if (!tracker) return
      tracker.style.opacity = '0'
    }

    document.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', onPointerLeave, { passive: true })

    return () => {
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
    }
  })
</script>

<div class="relative min-h-screen w-full overflow-x-hidden">
  <div
    bind:this={tracker}
    id="mouse-tracker"
    aria-hidden="true"
    class="pointer-events-none fixed inset-0 z-30 opacity-0 transition-opacity duration-300"
    style="background: radial-gradient(600px circle at var(--mx, 0px) var(--my, 0px), rgba(212, 175, 55, 0.1), transparent 40%);"
  ></div>
  {@render children()}
</div>
