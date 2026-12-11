<script lang="ts">
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import { TaskCommentsPanel, TaskStatusBadge } from '$features/tasks'
  import { TasksTaskStatusOptions } from '$types/pocketbase-types'
  import {
    ensureVoucherFollowUpTask,
    getVoucherFollowUpTask,
    updateFollowUpTaskStatus,
    type VoucherFollowUpBundle,
  } from '../data/voucher-followup.service'
  import { VouchersStatusOptions, type VoucherExpanded } from '../types/finance.types'
  import { formatFinanceDateTime } from '../utils/financial-year'
  import LoadingSkeleton from './LoadingSkeleton.svelte'

  interface Props {
    voucher: VoucherExpanded
    currentUserId: string
    isAdmin: boolean
  }

  let { voucher, currentUserId, isAdmin }: Props = $props()

  let loading = $state(true)
  let error = $state('')
  let bundle = $state<VoucherFollowUpBundle | null>(null)
  let conversationOpen = $state(true)
  let creating = $state(false)
  let updatingStatus = $state(false)

  const isDraft = $derived(voucher.status === VouchersStatusOptions.draft)
  const isPosted = $derived(voucher.status === VouchersStatusOptions.posted)

  const followUpStatusOptions: Array<{ value: TasksTaskStatusOptions; label: string }> = [
    { value: TasksTaskStatusOptions.todo, label: 'Todo' },
    { value: TasksTaskStatusOptions.in_progress, label: 'In Progress' },
    { value: TasksTaskStatusOptions.review, label: 'Review' },
    { value: TasksTaskStatusOptions.done, label: 'Done' },
  ]

  async function loadFollowUp() {
    if (isDraft) {
      loading = false
      bundle = null
      return
    }

    loading = true
    error = ''
    try {
      bundle = await getVoucherFollowUpTask(voucher.id)
    } catch (err) {
      error = err instanceof Error ? err.message : 'Unable to load follow-up task.'
    } finally {
      loading = false
    }
  }

  async function handleManualCreate() {
    if (!isPosted || creating) return
    creating = true
    error = ''
    try {
      bundle = await ensureVoucherFollowUpTask(voucher, currentUserId)
      toast.success('Follow-up task ready')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create follow-up task.'
      error = msg
      toast.error(msg)
    } finally {
      creating = false
    }
  }

  async function handleStatusChange(e: Event) {
    if (!bundle || updatingStatus) return
    const nextStatus = (e.currentTarget as HTMLSelectElement).value as TasksTaskStatusOptions
    updatingStatus = true
    try {
      const updated = await updateFollowUpTaskStatus(bundle.task.id, nextStatus)
      bundle = {
        ...bundle,
        task: updated,
        lastActivityAt: updated.updated || bundle.lastActivityAt,
      }
      toast.success('Follow-up task status updated')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update task status')
    } finally {
      updatingStatus = false
    }
  }

  onMount(loadFollowUp)
</script>

<section aria-label="Follow-up Task" class="print:hidden bento-card p-5 sm:p-6 space-y-5">
  <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
    <div class="flex items-center gap-2.5">
      <div
        class="w-9 h-9 rounded-xl bg-aspada-navy/10 text-aspada-navy flex items-center justify-center"
      >
        <span class="i-lucide-clipboard-check text-lg" aria-hidden="true"></span>
      </div>
      <div>
        <h2 class="text-base font-bold text-aspada-navy">Follow-up Task & Acknowledgements</h2>
        <p class="text-xs text-aspada-steel">
          Track acknowledgement conversation and documents without altering voucher financials.
        </p>
      </div>
    </div>

    {#if bundle}
      <div class="flex flex-wrap items-center gap-2">
        <TaskStatusBadge status={bundle.task.taskStatus ?? TasksTaskStatusOptions.todo} />
        <a
          href="/admin/tasks/{bundle.task.id}"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50"
        >
          <span>Open Full Task</span>
          <span class="i-lucide-external-link text-xs" aria-hidden="true"></span>
        </a>
      </div>
    {/if}
  </div>

  {#if isDraft}
    <div
      class="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center space-y-2"
    >
      <span class="i-lucide-clock text-2xl text-amber-600 inline-block" aria-hidden="true"></span>
      <p class="text-sm font-bold text-aspada-navy">Follow-up task pending voucher posting</p>
      <p class="text-xs text-aspada-steel max-w-md mx-auto">
        An associated follow-up task is automatically created once this draft voucher is posted.
      </p>
    </div>
  {:else if loading}
    <LoadingSkeleton variant="detail" />
  {:else if error}
    <div
      class="rounded-xl border border-rose-200 bg-rose-50 p-4 flex items-center justify-between gap-3"
      role="alert"
    >
      <p class="text-sm text-rose-800">{error}</p>
      <button
        type="button"
        onclick={loadFollowUp}
        class="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-bold text-rose-800 hover:bg-rose-100 cursor-pointer"
      >
        Retry
      </button>
    </div>
  {:else if !bundle}
    <div
      class="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center space-y-3"
    >
      <span class="i-lucide-list-todo text-2xl text-aspada-steel inline-block" aria-hidden="true"
      ></span>
      <div>
        <p class="text-sm font-bold text-aspada-navy">No follow-up task linked yet</p>
        <p class="text-xs text-aspada-steel mt-1">
          {#if isPosted}
            Create a follow-up task to track customer/supplier acknowledgement and exchange
            documents.
          {:else}
            This voucher was cancelled before a follow-up task was created.
          {/if}
        </p>
      </div>
      {#if isPosted}
        <button
          type="button"
          disabled={creating}
          onclick={handleManualCreate}
          class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aspada-navy text-white text-xs font-bold hover:bg-aspada-steel disabled:opacity-60 cursor-pointer"
        >
          {#if creating}
            <span class="i-lucide-loader-2 animate-spin text-sm" aria-hidden="true"></span>
          {:else}
            <span class="i-lucide-plus text-sm" aria-hidden="true"></span>
          {/if}
          Create Follow-up Task
        </button>
      {/if}
    </div>
  {:else}
    <!-- Linked Task Summary Card -->
    <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div class="space-y-1 min-w-0">
          <h3 class="text-base font-bold text-aspada-navy truncate">{bundle.task.title}</h3>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-aspada-steel">
            <span class="inline-flex items-center gap-1.5">
              <span class="i-lucide-user-check text-xs" aria-hidden="true"></span>
              Assigned Agent:
              <strong class="text-aspada-navy">
                {bundle.assignedAgentName || 'Unassigned'}
              </strong>
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="i-lucide-history text-xs" aria-hidden="true"></span>
              Last Activity:
              <strong class="text-aspada-navy">
                {formatFinanceDateTime(bundle.lastActivityAt)}
              </strong>
            </span>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <label class="text-xs font-semibold text-aspada-steel flex items-center gap-1.5">
            <span>Status:</span>
            <select
              aria-label="Follow-up task status"
              value={bundle.task.taskStatus ?? TasksTaskStatusOptions.todo}
              disabled={updatingStatus}
              onchange={handleStatusChange}
              class="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-aspada-navy"
            >
              {#each followUpStatusOptions as opt (opt.value)}
                <option value={opt.value}>{opt.label}</option>
              {/each}
            </select>
          </label>

          <button
            type="button"
            onclick={() => (conversationOpen = !conversationOpen)}
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-aspada-navy text-white text-xs font-bold hover:bg-aspada-steel cursor-pointer"
          >
            <span class="i-lucide-message-square text-xs" aria-hidden="true"></span>
            {conversationOpen ? 'Hide Conversation' : 'Open Conversation'}
          </button>
        </div>
      </div>
    </div>

    {#if conversationOpen}
      <TaskCommentsPanel
        taskId={bundle.task.id}
        {currentUserId}
        {isAdmin}
        canComment={Boolean(currentUserId)}
      />
    {/if}
  {/if}
</section>
