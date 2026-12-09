<script lang="ts">
  import FooterLogo from '../assets/Logo.png'
  import type { CompaniesResponse } from '$types/pocketbase-types'

  interface Props {
    companyProfile: CompaniesResponse
  }

  let { companyProfile }: Props = $props()

  const currYear = new Date().getFullYear()

  const links = {
    company: [
      { name: 'Residential Layouts', href: '/projects/residential' },
      { name: 'Commercial Projects', href: '/projects/commercial' },
      { name: 'Layouts', href: '/projects/plots' },
    ],
    support: [
      { name: 'Official Disclaimer', href: '/disclaimer' },
      { name: 'Privacy Policy', href: '/privacy' },
      { name: 'Terms & Conditions', href: '/terms' },
      { name: 'Contact Us', href: '/contactus' },
    ],
  }

  const socials = ['facebook', 'instagram', 'youtube'] as const
</script>

<footer class="bg-aspada-navy text-white px-6">
  <div class="mx-auto max-w-7xl pt-24 pb-14">
    <!-- Main grid -->
    <div class="grid gap-14 md:grid-cols-12">
      <!-- Brand -->
      <div class="md:col-span-4">
        <img
          src={FooterLogo}
          alt="Aspada Developers"
          width="288"
          loading="lazy"
          class="mb-8 w-36 brightness-0 invert"
        />

        <p class="max-w-md text-sm leading-relaxed text-white/55">
          Aspada Developers is a premier real estate firm in Shivamogga, committed to architectural
          excellence and legal transparency. Transforming dreams into addresses since 2010.
        </p>

        <div class="mt-8 flex items-center gap-4">
          {#each socials as social (social)}
            <a
              href={social === 'facebook'
                ? companyProfile.companyFacebook
                : social === 'instagram'
                  ? companyProfile.companyInsta
                  : companyProfile.companyYoutube}
              aria-label={social}
              class="inline-flex h-10 w-10 items-center justify-center
                   rounded-full border border-white/10
                   text-white/60 transition-colors
                   hover:bg-aspada-gold hover:text-aspada-navy"
            >
              <div class={`i-lucide-${social} text-lg`}></div>
            </a>
          {/each}
        </div>
      </div>

      <!-- Navigation -->
      <div class="md:col-span-5 md:grid md:grid-cols-2 md:gap-10">
        <div>
          <h4
            class="mb-6 text-xs font-semibold uppercase
                   tracking-[0.28em] text-aspada-gold"
          >
            Our Projects
          </h4>
          <ul class="space-y-3 text-sm text-white/65">
            {#each links.company as link (link.href)}
              <li>
                <a href={link.href} class="transition-colors hover:text-white">
                  {link.name}
                </a>
              </li>
            {/each}
          </ul>
        </div>

        <div>
          <h4
            class="mb-6 text-xs font-semibold uppercase
                   tracking-[0.28em] text-aspada-gold"
          >
            Useful Links
          </h4>
          <ul class="space-y-3 text-sm text-white/65">
            {#each links.support as link (link.href)}
              <li>
                <a href={link.href} class="transition-colors hover:text-white">
                  {link.name}
                </a>
              </li>
            {/each}
          </ul>
        </div>
      </div>

      <!-- Office -->
      <div class="md:col-span-3">
        <h4
          class="mb-6 text-xs font-semibold uppercase
                 tracking-[0.28em] text-aspada-gold"
        >
          Registered Office
        </h4>

        <div class="space-y-5 text-sm text-white/70">
          <!-- Address Section -->
          <div class="flex gap-4">
            <div class="i-lucide-map-pin text-xl text-aspada-gold shrink-0"></div>
            <address class="not-italic leading-relaxed">
              {companyProfile.addressLine1}<br />
              {companyProfile.city}, {companyProfile.state} &hyphen; {companyProfile.pincode}
            </address>
          </div>

          <!-- Phone Section -->
          <div class="flex gap-4">
            <div class="i-lucide-phone text-xl text-aspada-gold shrink-0"></div>
            <div class="flex flex-col gap-1.5">
              <a
                href={`tel:+91${companyProfile.companyMainPhone}`}
                class="transition-colors hover:text-white"
              >
                +91 {companyProfile.companyMainPhone}
              </a>

              {#if companyProfile.companyAlternatePhone1}
                <a
                  href={`tel:+91${companyProfile.companyAlternatePhone1}`}
                  class="transition-colors hover:text-white"
                >
                  +91 {companyProfile.companyAlternatePhone1}
                </a>
              {/if}

              {#if companyProfile.companyAlternatePhone2}
                <a
                  href={`tel:+91${companyProfile.companyAlternatePhone2}`}
                  class="transition-colors hover:text-white"
                >
                  +91 {companyProfile.companyAlternatePhone2}
                </a>
              {/if}
            </div>
          </div>

          <!-- Email Section -->
          <div class="flex items-center gap-4">
            <div class="i-lucide-mail text-xl text-aspada-gold shrink-0"></div>
            <a
              href={`mailto:${companyProfile.companyMainEmail}`}
              class="transition-colors hover:text-white truncate"
            >
              {companyProfile.companyMainEmail}
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- Divider -->
    <div class="my-12 h-px bg-white/5"></div>

    <!-- Bottom bar -->
    <div class="flex flex-col items-center justify-between gap-6 md:flex-row">
      <p class="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
        © {currYear} Aspada Developers. All rights reserved.
      </p>

      <p class="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
        Handcrafted by{' '}
        <a
          href="https://shreshtasmg.in"
          target="_blank"
          class="text-aspada-gold hover:underline underline-offset-4"
        >
          Shreshta SMG
        </a>
      </p>

      <button
        type="button"
        onclick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        class="group flex items-center gap-2
               text-[10px] font-semibold uppercase
               tracking-[0.2em] text-white/40
               transition-colors hover:text-aspada-gold cursor-pointer"
      >
        Back to top
        <div
          class="i-lucide-arrow-up text-sm
                 transition-transform group-hover:-translate-y-0.5"
        ></div>
      </button>
    </div>
  </div>
</footer>
