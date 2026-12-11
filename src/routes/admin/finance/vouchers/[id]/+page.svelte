<script lang="ts">
  import { page } from '$app/state'
  import { loadVoucherDetailView } from '$features/finance/lazy'
  import { LazyLoad } from '$features/shared'
  import { UsersRoleOptions } from '$types/pocketbase-types'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  const voucherId = $derived(page.params.id ?? '')
  const currentUserId = $derived(data.user?.id ?? '')
  const isAdmin = $derived(data.user?.role === UsersRoleOptions.admin)
</script>

{#if voucherId}
  <LazyLoad
    loader={loadVoucherDetailView}
    mode="immediate"
    props={{ voucherId, currentUserId, isAdmin }}
    minHeight="360px"
  />
{/if}
