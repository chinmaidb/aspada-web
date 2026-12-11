<script lang="ts">
  import { LazyLoad } from '$features/shared'
  import { loadFinanceOverviewView } from '$features/finance/lazy'
</script>

<LazyLoad loader={loadFinanceOverviewView} mode="immediate" minHeight="360px" />
