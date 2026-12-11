<script lang="ts">
  import { page } from '$app/state'
  import { LazyLoad } from '$features/shared'
  import { loadTaskDetailView } from '$features/tasks/lazy'
  import { UsersRoleOptions } from '$types/pocketbase-types'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  const taskId = $derived(page.params.id ?? '')
  const currentUserId = $derived(data.user?.id ?? '')
  const isAdmin = $derived(data.user?.role === UsersRoleOptions.admin)
</script>

{#if taskId && currentUserId}
  {#key taskId}
    <LazyLoad
      loader={loadTaskDetailView}
      mode="immediate"
      props={{ taskId, currentUserId, isAdmin }}
      minHeight="420px"
    />
  {/key}
{/if}
