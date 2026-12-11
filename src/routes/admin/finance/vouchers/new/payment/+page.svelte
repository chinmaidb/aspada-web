<script lang="ts">
  import { VouchersVoucherTypeOptions } from '$features/finance'
  import { loadVoucherForm } from '$features/finance/lazy'
  import { LazyLoad } from '$features/shared'
</script>

<LazyLoad
  loader={loadVoucherForm}
  mode="immediate"
  props={{ voucherType: VouchersVoucherTypeOptions.payment }}
  minHeight="420px"
/>
