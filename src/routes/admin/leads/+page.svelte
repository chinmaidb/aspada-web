<script lang="ts">
  import LeadsManager from '$components/admin/LeadsManager.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

<svelte:head>
  <title>Leads Management</title>
</svelte:head>

<div class="h-full flex flex-col">
  <LeadsManager
    initialLeads={data.initialLeads}
    token={data.token ?? ''}
    user={data.user ?? undefined}
  />
</div>
