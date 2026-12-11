<script lang="ts">
  import { TasksTaskStatusOptions } from '../types/task.types'
  import { TASK_STATUS_META } from '../utils/task.utils'

  interface Props {
    status?: TasksTaskStatusOptions
  }

  let { status = TasksTaskStatusOptions.backlog }: Props = $props()
  const meta = $derived(
    TASK_STATUS_META[status] ?? TASK_STATUS_META[TasksTaskStatusOptions.backlog]
  )
</script>

<span
  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border {meta.badgeClass}"
>
  <span class="{meta.icon} text-xs shrink-0" aria-hidden="true"></span>
  <span>{meta.label}</span>
</span>
