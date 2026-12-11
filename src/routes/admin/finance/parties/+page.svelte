<script lang="ts">
  import { LazyLoad } from '$features/shared'
  import { loadPartiesListView } from '$features/finance/lazy'
</script>

<LazyLoad loader={loadPartiesListView} mode="immediate" minHeight="360px" />
