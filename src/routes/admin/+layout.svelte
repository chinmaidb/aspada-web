<script lang="ts">
  import { page } from '$app/state'
  import type { Snippet } from 'svelte'
  import AdminShell from '$components/AdminShell.svelte'
  import type { LayoutData } from './$types'

  let { data, children }: { data: LayoutData; children: Snippet } = $props()

  const isLoginPage = $derived(page.url.pathname === '/admin/login')
</script>

{#if isLoginPage}
  {@render children()}
{:else}
  <AdminShell user={data.user}>
    {@render children()}
  </AdminShell>
{/if}
