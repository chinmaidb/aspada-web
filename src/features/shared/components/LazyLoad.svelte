<script lang="ts">
  import { onMount, type Component, type Snippet } from 'svelte'

  interface Props {
    /** Dynamic import function returning a Svelte component module */
    loader: () => Promise<{ default: Component<any> }>
    /** Props forwarded to the dynamically loaded component */
    props?: Record<string, any>
    /**
     * - 'viewport': load when container enters viewport (IntersectionObserver)
     * - 'immediate': load immediately on mount (ideal for conditionally rendered modals/tabs)
     * - 'manual': load when `when` becomes true
     */
    mode?: 'viewport' | 'immediate' | 'manual'
    /** Used when mode === 'manual' to trigger loading */
    when?: boolean
    /** IntersectionObserver rootMargin when mode === 'viewport' */
    rootMargin?: string
    /** Minimum height for placeholder to prevent layout shift */
    minHeight?: string
    /** Optional wrapper classes */
    class?: string
    /** Optional custom loading snippet */
    fallback?: Snippet
  }

  let {
    loader,
    props = {},
    mode = 'viewport',
    when = false,
    rootMargin = '250px 0px',
    minHeight = '120px',
    class: className = '',
    fallback,
  }: Props = $props()

  let container = $state<HTMLDivElement | null>(null)
  let LoadedComponent = $state<Component<any> | null>(null)
  let loading = $state(false)
  let error = $state<Error | null>(null)

  async function startLoad() {
    if (LoadedComponent || loading) return
    loading = true
    error = null
    try {
      const mod = await loader()
      LoadedComponent = mod.default
    } catch (err) {
      error = err instanceof Error ? err : new Error('Failed to load component')
    } finally {
      loading = false
    }
  }

  $effect(() => {
    if (mode === 'manual' && when) {
      startLoad()
    }
  })

  onMount(() => {
    if (mode === 'immediate') {
      startLoad()
      return
    }

    if (mode === 'viewport') {
      if (typeof IntersectionObserver === 'undefined' || !container) {
        startLoad()
        return
      }

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect()
            startLoad()
          }
        },
        { rootMargin }
      )

      observer.observe(container)
      return () => observer.disconnect()
    }
  })
</script>

{#if LoadedComponent}
  <LoadedComponent {...props} />
{:else if error}
  <div
    class="rounded-2xl border border-red-200 bg-red-50/70 p-4 text-sm text-red-700 {className}"
    role="alert"
  >
    Failed to load section.
  </div>
{:else}
  <div bind:this={container} class={className} style={minHeight ? `min-height: ${minHeight}` : ''}>
    {#if fallback}
      {@render fallback()}
    {:else}
      <div
        class="w-full h-full rounded-3xl bg-aspada-silver/25 animate-pulse"
        style={minHeight ? `min-height: ${minHeight}` : 'min-height: 120px'}
        aria-hidden="true"
      ></div>
    {/if}
  </div>
{/if}
