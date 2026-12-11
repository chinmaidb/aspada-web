<script lang="ts">
  import { LazyLoad } from '$features/shared'
  import { loadVouchersListView } from '$features/finance/lazy'
</script>

<LazyLoad loader={loadVouchersListView} mode="immediate" minHeight="360px" />
