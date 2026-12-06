<script lang="ts">
  import type { MetadataResponse } from '../types/pocketbase-types'

  const { stats } = $props<{
    stats: MetadataResponse[]
  }>()
</script>

<section class="relative z-20 -mt-16 md:-mt-20 px-4">
  <div class="max-w-6xl mx-auto">
    <div class="glass-surface rounded-3xl p-2 sm:p-3">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        {#each stats as stat}
          <div
            class="rounded-2xl bg-white/60 border border-aspada-steel/10 p-6 sm:p-8 flex flex-col items-center justify-center text-center group hover:bg-white/90 hover:border-aspada-gold/40 hover:-translate-y-0.5 transition-all duration-300"
          >
            <span
              class="text-3xl sm:text-5xl font-display font-black text-aspada-gold mb-2 tracking-tighter group-hover:scale-105 transition-transform duration-300"
            >
              {stat.summary}
            </span>
            <span
              class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.22em] text-aspada-navy/70"
            >
              {stat.title}
            </span>
          </div>
        {/each}
      </div>
    </div>
  </div>
</section>
