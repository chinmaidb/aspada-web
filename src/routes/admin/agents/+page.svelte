<script lang="ts">
  import { loadAgentsListView } from '$features/finance/lazy'
  import { LazyLoad } from '$features/shared'
</script>

<LazyLoad loader={loadAgentsListView} mode="immediate" minHeight="360px" />
