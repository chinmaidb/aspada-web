<script lang="ts">
  import type { CompaniesResponse } from '$types/pocketbase-types'

  interface Props {
    companyProfile: CompaniesResponse
  }

  let { companyProfile }: Props = $props()
</script>

<div
  class="fixed bottom-6 md:bottom-8 right-6 md:left-1/2 md:right-auto md:-translate-x-1/2 z-50 w-auto max-w-sm"
>
  <div class="glass-surface-dark rounded-full p-1.5 flex items-center gap-2 px-3">
    <a
      href={`tel:+${companyProfile.companyMainPhone}`}
      class="flex flex-col items-center group px-3 py-1 rounded-full hover:bg-aspada-gold/10 active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-aspada-gold"
    >
      <div class="p-1.5 rounded-full transition-colors">
        <span class="i-lucide-phone text-aspada-gold text-lg"></span>
      </div>
      <span class="text-[9px] uppercase font-bold tracking-wider text-aspada-silver -mt-0.5">
        Call
      </span>
    </a>

    <div class="h-6 w-px bg-aspada-silver/15" aria-hidden="true"></div>

    <a
      href={`https://wa.me/${companyProfile.companyMainPhone}`}
      class="flex flex-col items-center group px-3 py-1 rounded-full hover:bg-aspada-gold/10 active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-aspada-gold"
    >
      <div class="p-1.5 rounded-full transition-colors">
        <span class="i-lucide-message-circle text-[#25D366] text-lg"></span>
      </div>
      <span class="text-[9px] uppercase font-bold tracking-wider text-aspada-silver -mt-0.5">
        Chat
      </span>
    </a>
  </div>
</div>
