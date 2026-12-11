<script lang="ts">
  import { VouchersVoucherTypeOptions } from '$features/finance'
  import { loadVouchersListView } from '$features/finance/lazy'
  import { LazyLoad } from '$features/shared'
</script>

<LazyLoad
  loader={loadVouchersListView}
  mode="immediate"
  props={{ fixedType: VouchersVoucherTypeOptions.receipt }}
  minHeight="360px"
/>
