<script lang="ts">
  import { TasksPriorityOptions } from '../types/task.types'
  import { TASK_PRIORITY_META } from '../utils/task.utils'

  interface Props {
    priority?: TasksPriorityOptions
  }

  let { priority = TasksPriorityOptions.medium }: Props = $props()
  const meta = $derived(
    TASK_PRIORITY_META[priority] ?? TASK_PRIORITY_META[TasksPriorityOptions.medium]
  )
</script>

<span
  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border {meta.badgeClass}"
>
  <span class="{meta.icon} text-xs shrink-0" aria-hidden="true"></span>
  <span>{meta.label}</span>
</span>
