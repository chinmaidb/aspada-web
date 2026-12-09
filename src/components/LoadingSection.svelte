<script lang="ts">
  import { onMount } from 'svelte'
  import type { Snippet } from 'svelte'
  import ProjectSkeleton from './Skeleton.svelte'

  interface Props {
    sectionId: string
    skeletonCount?: number
    minHeight?: string
    class?: string
    children?: Snippet
  }

  let {
    sectionId,
    skeletonCount = 3,
    minHeight = '200px',
    class: className = '',
    children,
  }: Props = $props()

  let ready = $state(false)

  onMount(() => {
    const timer = setTimeout(() => {
      ready = true
    }, 200)
    return () => clearTimeout(timer)
  })
</script>

{#if !ready}
  <div id={`loading-${sectionId}`} class={className} style={`min-height: ${minHeight}`}>
    <div class="max-w-7xl mx-auto">
      <div class="flex gap-6 overflow-hidden">
        {#each Array.from({ length: skeletonCount }) as _, idx (idx)}
          <div class="flex-none w-[85vw] md:w-[45vw] lg:w-[30vw]">
            <ProjectSkeleton />
          </div>
        {/each}
      </div>
    </div>
  </div>
{/if}

<div
  id={`content-${sectionId}`}
  class="transition-opacity duration-700 {ready ? 'opacity-100 block' : 'opacity-0 hidden'}"
>
  {@render children?.()}
</div>
