<script lang="ts">
  interface Props {
    image: string
    alt: string
    mapsUrl: string
    aspect?: '16/9' | '4/3' | '1/1'
  }

  let { image, alt, mapsUrl, aspect = '16/9' }: Props = $props()

  const aspectClass = $derived(
    aspect === '4/3' ? 'aspect-[4/3]' : aspect === '1/1' ? 'aspect-square' : 'aspect-[16/9]'
  )
</script>

<a
  href={mapsUrl}
  target="_blank"
  rel="noopener noreferrer"
  aria-label={alt}
  class={`group relative block overflow-hidden rounded-2xl ${aspectClass}`}
>
  <img
    src={image}
    {alt}
    width="800"
    class="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
    loading="lazy"
    decoding="async"
  />

  <div class="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/10"></div>
</a>
