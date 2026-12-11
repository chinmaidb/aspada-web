<script lang="ts">
  import type { Snippet } from 'svelte'
  import { AdminShell } from '$features/admin'
  import type { LayoutData } from './$types'

  let { data, children }: { data: LayoutData; children: Snippet } = $props()
</script>

<AdminShell user={data.user}>
  {@render children()}
</AdminShell>
