<script lang="ts">
  import { onMount } from 'svelte'
  import logo from '@/assets/Logo.png'
  import type { CompaniesResponse } from '$types/pocketbase-types'

  interface Props {
    companyProfile?: CompaniesResponse
    isAuthenticated?: boolean
  }

  let { companyProfile, isAuthenticated = false }: Props = $props()

  let menuOpen = $state(false)
  let scrolled = $state(false)

  function toggleMenu(e: MouseEvent) {
    e.preventDefault()
    menuOpen = !menuOpen
  }

  function closeMenu() {
    menuOpen = false
  }

  $effect(() => {
    const root = document.documentElement
    root.toggleAttribute('data-menu-open', menuOpen)
    document.body.style.overflow = menuOpen ? 'hidden' : ''
  })

  $effect(() => {
    document.documentElement.toggleAttribute('data-scrolled', scrolled)
  })

  onMount(() => {
    const handleScroll = () => {
      scrolled = window.scrollY > 50
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
      document.documentElement.removeAttribute('data-menu-open')
      document.body.style.overflow = ''
    }
  })
</script>

<nav id="main-navbar" class="fixed top-0 left-0 w-full z-[100]">
  <div
    id="navbar-container"
    class="relative z-[120] px-6 py-0 md:h-20 flex justify-between items-center transition-all duration-300"
  >
    <div class="hidden md:flex flex-1"></div>

    <div class="flex items-center gap-8 justify-center shrink-0">
      <a href="/" class="group relative flex items-start">
        <div
          class="logo-shield absolute top-0 left-1/2 -translate-x-1/2 md:left-0 md:-translate-x-[200%] z-[110]
           bg-aspada-navy shadow-xl flex items-center justify-center
           transition-all duration-500 ease-in-out"
          id="logo-shield-box"
        >
          <img
            src={logo}
            alt="Logo"
            width="160"
            loading="eager"
            class="h-16 w-auto object-contain transition-all duration-500"
          />
        </div>
        <div class="w-24 h-24 transition-all duration-500"></div>
      </a>

      <div class="hidden md:flex gap-4 items-center">
        <a href="/" class="nav-link px-3 py-2 text-xl font-semibold uppercase">Home</a>
        <a href="/projects/plots" class="nav-link px-3 py-2 text-xl font-semibold uppercase">
          Layouts
        </a>
        <a href="/projects/residential" class="nav-link px-3 py-2 text-xl font-semibold uppercase">
          Residential
        </a>
        <a href="/projects/commercial" class="nav-link px-3 py-2 text-xl font-semibold uppercase">
          Commercial
        </a>
        <a href="/blog" class="nav-link px-3 py-2 text-xl font-semibold uppercase">News</a>
      </div>
    </div>

    <div class="flex flex-1 justify-end items-center gap-4 mr-10">
      <div class="hidden lg:flex gap-4">
        <a
          href={companyProfile?.companyInsta}
          aria-label="Instagram"
          class="social-icon i-lucide-instagram text-2xl"
        ></a>
        <a
          href={companyProfile?.companyFacebook}
          aria-label="Facebook"
          class="social-icon i-lucide-facebook text-2xl"
        ></a>
        <a
          href={companyProfile?.companyYoutube}
          aria-label="YouTube"
          class="social-icon i-lucide-youtube text-2xl"
        ></a>
        {#if isAuthenticated}
          <a href="/admin" aria-label="Admin Dashboard" class="social-icon i-lucide-user text-2xl"
          ></a>
        {:else}
          <a
            href="/admin/login"
            aria-label="Admin Login"
            class="social-icon i-lucide-log-in text-2xl"
          ></a>
        {/if}
      </div>

      <button
        id="mobile-menu-toggle"
        type="button"
        onclick={toggleMenu}
        class="md:hidden z-[130] relative p-2"
        aria-label="Toggle Menu"
      >
        <div id="menu-icon" class="i-lucide-menu text-3xl transition-transform"></div>
        <div id="close-icon" class="i-lucide-x text-3xl transition-transform"></div>
      </button>
    </div>
  </div>

  <div
    id="mobile-menu"
    class="fixed inset-0 z-[105] bg-aspada-navy bg-opacity-95 flex flex-col items-center justify-center gap-8 md:hidden"
  >
    <a
      href="/"
      onclick={closeMenu}
      class="text-white hover:text-aspada-gold hover:border-b-2 hover:border-aspada-gold transition-border duration-300 text-3xl font-bold uppercase"
    >
      Home
    </a>
    <a
      href="/projects/plots"
      onclick={closeMenu}
      class="text-white hover:text-aspada-gold hover:border-b-2 hover:border-aspada-gold transition-border duration-300 text-3xl font-bold uppercase"
    >
      Layouts
    </a>
    <a
      href="/projects/residential"
      onclick={closeMenu}
      class="text-white hover:text-aspada-gold hover:border-b-2 hover:border-aspada-gold transition-border duration-300 text-3xl font-bold uppercase"
    >
      Residential
    </a>
    <a
      href="/projects/commercial"
      onclick={closeMenu}
      class="text-white hover:text-aspada-gold hover:border-b-2 hover:border-aspada-gold transition-border duration-300 text-3xl font-bold uppercase"
    >
      Commercial
    </a>
    <a
      href="/blog"
      onclick={closeMenu}
      class="text-white hover:text-aspada-gold hover:border-b-2 hover:border-aspada-gold transition-border duration-300 text-3xl font-bold uppercase"
    >
      News
    </a>
    <a
      href="/admin/dms"
      onclick={closeMenu}
      class="text-white hover:text-aspada-gold hover:border-b-2 hover:border-aspada-gold transition-border duration-300 text-3xl font-bold uppercase"
    >
      DMS
    </a>
  </div>
</nav>

<style>
  /* NAVBAR SCROLL STATES — Liquid Glass derived from theme tokens */
  :global(html[data-scrolled]) #navbar-container {
    background: color-mix(in srgb, var(--color-aspada-cream) 78%, rgba(255, 255, 255, 0.85));
    backdrop-filter: blur(20px) saturate(160%);
    -webkit-backdrop-filter: blur(20px) saturate(160%);
    border-bottom: 1px solid color-mix(in srgb, var(--color-aspada-steel) 15%, transparent);
    box-shadow:
      0 8px 28px color-mix(in srgb, var(--color-aspada-navy) 8%, transparent),
      inset 0 -1px 0 rgba(255, 255, 255, 0.45);
  }

  :global(html:not([data-scrolled])) #navbar-container {
    background: color-mix(in srgb, var(--color-aspada-navy) 42%, transparent);
    backdrop-filter: blur(16px) saturate(150%);
    -webkit-backdrop-filter: blur(16px) saturate(150%);
    border-bottom: 1px solid color-mix(in srgb, var(--color-aspada-silver) 14%, transparent);
  }

  /* HOVER BEHAVIORS */
  .nav-link {
    border-bottom: 2px solid transparent;
    transition: all 0.2s ease;
  }
  :global(html:not([data-scrolled])) .nav-link:hover {
    background: color-mix(in srgb, var(--color-aspada-navy) 55%, transparent);
    color: var(--color-aspada-gold) !important;
    border-bottom-color: var(--color-aspada-gold) !important;
  }
  :global(html[data-scrolled]) .nav-link:hover {
    background: color-mix(in srgb, var(--color-aspada-gold) 10%, transparent);
    color: var(--color-aspada-steel) !important;
    border-bottom-color: var(--color-aspada-gold) !important;
  }
  .social-icon:hover {
    color: #d4af37 !important;
  }

  /* SCROLL TEXT COLORS */
  :global(html[data-scrolled]) .nav-link,
  :global(html[data-scrolled]) .social-icon,
  :global(html[data-scrolled]) #mobile-menu-toggle {
    color: #2e5a88;
  }

  :global(html:not([data-scrolled])) .nav-link,
  :global(html:not([data-scrolled])) .social-icon,
  :global(html:not([data-scrolled])) #mobile-menu-toggle {
    color: white;
  }

  /* MOBILE MENU ANIMATION */
  #mobile-menu {
    visibility: hidden;
    opacity: 0;
    transform: translateY(-10px);
    transition: all 0.3s ease-in-out;
  }

  :global(html[data-menu-open]) #mobile-menu {
    visibility: visible;
    opacity: 1;
    transform: translateY(0);
    pointer-events: auto;
  }

  /* Hamburger Icon Switch */
  #close-icon {
    display: none;
  }

  :global(html[data-menu-open]) #menu-icon {
    display: none;
  }

  :global(html[data-menu-open]) #close-icon {
    display: block;
    color: white;
  }

  /* Default state (Large) */
  .logo-shield {
    clip-path: polygon(0% 0%, 100% 0%, 100% 80%, 50% 100%, 0% 80%);
    width: 7rem;
    height: 9rem;
    padding: 1rem;
  }

  /* Scrolled state (Reduced) */
  :global(html[data-scrolled]) .logo-shield {
    width: 5rem;
    height: 6rem;
    padding: 0.5rem;
  }

  /* Scale the actual image inside */
  :global(html[data-scrolled]) .logo-shield img {
    height: 5rem !important;
  }

  /* Adjust the spacer so the navbar doesn't feel empty */
  :global(html[data-scrolled]) .logo-shield + div {
    height: 5rem;
  }
</style>
