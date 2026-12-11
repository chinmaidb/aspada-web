<script lang="ts">
  import { LazyLoad } from '$features/shared'
  import { loadTaskBoardView } from '$features/tasks/lazy'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

{#if data.user?.id}
  <LazyLoad
    loader={loadTaskBoardView}
    mode="immediate"
    props={{ userId: data.user.id }}
    minHeight="420px"
  />
{/if}
