<script lang="ts">
  import { LazyLoad } from '$features/shared'
  import { loadTaskWorkloadView } from '$features/tasks/lazy'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

{#if data.user?.id}
  <LazyLoad
    loader={loadTaskWorkloadView}
    mode="immediate"
    props={{ currentUserId: data.user.id }}
    minHeight="360px"
  />
{/if}
