<script lang="ts">
  import { StaticMap } from '$features/shared'
  import AspadaMap from '@/assets/headquarters.webp'
  import { AspadaForm } from '$features/leads'

  interface Props {
    mapsUrl?: string
  }

  let { mapsUrl = '' }: Props = $props()
</script>

<section id="contact" class="py-24 px-6 relative overflow-y">
  <div
    class="absolute -bottom-10 -right-3 text-[12rem] md:text-[15rem] font-display font-extrabold text-aspada-steel/10 select-none pointer-events-none blur-sm"
  >
    SHIMOGA
  </div>

  <div class="max-w-7xl mx-auto px-4">
    <div class="glass-surface rounded-3xl overflow-hidden relative group p-2 sm:p-3">
      <div
        class="absolute -top-24 -right-24 w-96 h-96 bg-aspada-gold/10 rounded-full blur-3xl pointer-events-none"
      ></div>

      <div class="bento-grid grid-cols-1 lg:grid-cols-12">
        <div
          class="lg:col-span-5 relative min-h-[380px] lg:h-full rounded-2xl overflow-hidden border border-aspada-steel/20 bg-aspada-navy p-8 lg:p-12 flex flex-col justify-end"
        >
          <div class="relative z-20">
            <h2 class="text-3xl lg:text-4xl font-display font-extrabold text-aspada-cream mb-3">
              Visit Our Headquarters
            </h2>
            <p class="text-aspada-silver/80 mb-8 text-sm lg:text-base font-medium max-w-sm">
              Experience our craftsmanship first-hand at our flagship office in Shivamogga.
            </p>

            <a
              href={mapsUrl}
              target="_blank"
              class="glass-pill inline-flex items-center gap-2 px-6 py-3 text-aspada-cream text-sm font-bold transition-all hover:gap-3 hover:border-aspada-gold/50 mb-2 focus-visible:outline-2 focus-visible:outline-aspada-gold"
            >
              Get Directions
              <span class="i-lucide-arrow-up-right text-xs text-aspada-gold"></span>
            </a>
          </div>

          <div
            class="absolute inset-0 z-10 bg-gradient-to-t from-aspada-navy via-aspada-navy/45 to-transparent pointer-events-none"
          ></div>

          <StaticMap
            image={AspadaMap}
            alt="Aspada Developers office location in Shivamogga"
            {mapsUrl}
            aspect="1/1"
          />
        </div>

        <div
          class="lg:col-span-7 p-8 lg:p-12 flex flex-col justify-center relative rounded-2xl bg-white/80 border border-aspada-steel/10"
        >
          <div
            class="absolute top-10 right-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity"
          >
            <span class="i-lucide-contact-2 text-9xl text-aspada-navy"></span>
          </div>

          <div class="relative z-10">
            <div class="flex items-center gap-3 mb-4">
              <div
                class="w-10 h-10 rounded-full bg-aspada-gold/10 flex items-center justify-center text-aspada-gold"
              >
                <span class="i-lucide-message-circle text-lg"></span>
              </div>
              <h2 class="text-3xl lg:text-4xl font-display font-extrabold text-aspada-navy">
                Get in Touch
              </h2>
            </div>
            <p class="text-slate-500 mb-10 text-sm lg:text-base font-medium">
              Have a question or looking to start a project? <br class="hidden lg:block" /> Our team is
              here to help you.
            </p>

            <AspadaForm isModal={true} />
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
