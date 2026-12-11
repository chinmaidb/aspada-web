<script lang="ts">
  import pb from '$lib/pb'
  import { marked } from 'marked'
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import {
    createTaskComment,
    listTaskComments,
    updateTaskComment,
    uploadTaskCommentAttachment,
  } from '../data/tasks.repository'
  import { taskCommentSchema } from '../schemas/task.schemas'
  import type { TaskCommentItem } from '../types/task.types'
  import { getTaskErrorMessage, isPermissionDeniedError } from '../utils/task.utils'

  interface Props {
    taskId: string
    currentUserId: string
    isAdmin: boolean
    canComment: boolean
  }

  let { taskId, currentUserId, isAdmin, canComment }: Props = $props()

  let comments = $state<TaskCommentItem[]>([])
  let page = $state(1)
  let totalPages = $state(1)
  let totalItems = $state(0)
  let loading = $state(true)
  let loadingMore = $state(false)
  let errorMessage = $state<string | null>(null)
  let permissionDenied = $state(false)

  let newMessage = $state('')
  let pendingFiles = $state<File[]>([])
  let fileInputEl = $state<HTMLInputElement | null>(null)
  let postError = $state<string | null>(null)
  let posting = $state(false)

  function isImageFilename(filename?: string): boolean {
    if (!filename) return false
    return /\.(png|jpe?g|gif|webp|avif)$/i.test(filename)
  }

  function handleFileSelect(e: Event) {
    const input = e.currentTarget as HTMLInputElement
    if (!input.files) return
    const next = [...pendingFiles]
    for (const f of Array.from(input.files)) {
      if (f.size > 10 * 1024 * 1024) {
        toast.error(`${f.name} exceeds 10MB limit`)
        continue
      }
      next.push(f)
    }
    pendingFiles = next
    input.value = ''
  }

  function removePendingFile(index: number) {
    pendingFiles = pendingFiles.filter((_, i) => i !== index)
  }

  let editingId = $state<string | null>(null)
  let editMessage = $state('')
  let savingEdit = $state(false)

  function senderLabel(item: TaskCommentItem): string {
    if (item.expand?.sender?.name) return item.expand.sender.name
    if (item.expand?.sender?.email) return item.expand.sender.email
    if (item.sender === currentUserId) return 'You'
    return `User (${item.sender.slice(0, 8)})`
  }

  function formatTimestamp(iso: string): string {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return ''
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  function renderMessage(content?: string): string {
    if (!content) return ''
    return marked.parse(content, { async: false }) as string
  }

  async function loadComments(nextPage = 1, append = false) {
    if (append) {
      loadingMore = true
    } else {
      loading = true
    }
    errorMessage = null
    permissionDenied = false

    try {
      const res = await listTaskComments(taskId, nextPage, 30)
      comments = append ? [...comments, ...res.items] : res.items
      page = res.page
      totalPages = res.totalPages
      totalItems = res.totalItems
    } catch (err) {
      permissionDenied = isPermissionDeniedError(err)
      errorMessage = getTaskErrorMessage(err, 'Unable to load comments.')
    } finally {
      loading = false
      loadingMore = false
    }
  }

  async function handlePost(e: SubmitEvent) {
    e.preventDefault()
    if (posting || !canComment) return
    postError = null

    const parsed = taskCommentSchema.safeParse({ message: newMessage })
    if (!parsed.success) {
      postError = parsed.error.issues[0]?.message || 'Invalid comment'
      return
    }
    if (!parsed.data.message && pendingFiles.length === 0) {
      postError = 'Please enter a message or attach at least one document.'
      return
    }

    posting = true
    try {
      const uploadedIds: string[] = []
      for (const file of pendingFiles) {
        const uploaded = await uploadTaskCommentAttachment(file)
        uploadedIds.push(uploaded.id)
      }

      const created = await createTaskComment(
        taskId,
        parsed.data.message,
        currentUserId,
        uploadedIds
      )
      comments = [...comments, created]
      totalItems += 1
      newMessage = ''
      pendingFiles = []
      if (fileInputEl) fileInputEl.value = ''
      toast.success('Comment posted')
    } catch (err) {
      const msg = getTaskErrorMessage(err, 'Failed to post comment.')
      postError = msg
      toast.error(msg)
    } finally {
      posting = false
    }
  }

  async function handleSaveEdit(comment: TaskCommentItem) {
    if (savingEdit) return
    const parsed = taskCommentSchema.safeParse({ message: editMessage })
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || 'Comment cannot be empty')
      return
    }

    savingEdit = true
    try {
      const updated = await updateTaskComment(comment.id, parsed.data.message)
      comments = comments.map((c) => (c.id === comment.id ? updated : c))
      editingId = null
      toast.success('Comment updated')
    } catch (err) {
      toast.error(getTaskErrorMessage(err, 'Failed to update comment.'))
    } finally {
      savingEdit = false
    }
  }

  onMount(() => loadComments(1, false))
</script>

<section
  aria-label="Task comments"
  class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
>
  <div class="flex items-center justify-between gap-2">
    <h3 class="text-base font-bold text-aspada-navy flex items-center gap-2">
      <span class="i-lucide-message-square text-base text-aspada-steel" aria-hidden="true"></span>
      Comments ({totalItems})
    </h3>
  </div>

  {#if loading}
    <div class="space-y-3" aria-busy="true">
      <div class="h-16 rounded-xl bg-slate-100 animate-pulse"></div>
      <div class="h-16 rounded-xl bg-slate-100 animate-pulse"></div>
    </div>
  {:else if permissionDenied}
    <p class="text-sm text-amber-800">{errorMessage}</p>
  {:else if errorMessage}
    <div
      class="flex items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-sm text-red-700"
    >
      <span>{errorMessage}</span>
      <button
        type="button"
        onclick={() => loadComments(1, false)}
        class="font-bold underline cursor-pointer"
      >
        Retry
      </button>
    </div>
  {:else if comments.length === 0}
    <p class="text-sm text-aspada-steel/75">No comments yet. Start the discussion below.</p>
  {:else}
    <div class="space-y-3">
      {#each comments as comment (comment.id)}
        {@const canEditThis = isAdmin || comment.sender === currentUserId}
        <article class="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2">
          <div class="flex items-center justify-between gap-2 text-xs">
            <div class="flex items-center gap-2">
              <span class="font-bold text-aspada-navy">{senderLabel(comment)}</span>
              <time class="text-aspada-steel/70" datetime={comment.created}>
                {formatTimestamp(comment.created)}
              </time>
            </div>

            {#if canEditThis && editingId !== comment.id}
              <button
                type="button"
                onclick={() => {
                  editingId = comment.id
                  editMessage = comment.message || ''
                }}
                class="text-xs font-semibold text-aspada-steel hover:text-aspada-navy cursor-pointer"
              >
                Edit
              </button>
            {/if}
          </div>

          {#if editingId === comment.id}
            <form
              onsubmit={(e) => {
                e.preventDefault()
                handleSaveEdit(comment)
              }}
              class="space-y-2"
            >
              <textarea
                rows="3"
                bind:value={editMessage}
                aria-label="Edit comment"
                class="!p-3 !rounded-xl !text-sm !font-normal"></textarea>
              <div class="flex justify-end gap-2">
                <button
                  type="button"
                  onclick={() => (editingId = null)}
                  class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-aspada-steel cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  class="!px-3.5 !py-1.5 !rounded-lg !text-xs cursor-pointer disabled:opacity-50"
                >
                  {savingEdit ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          {:else}
            {#if comment.message}
              <div class="prose prose-sm prose-slate max-w-none">
                <!-- eslint-disable-next-line svelte/no-at-html-tags -- Task comment markdown rendered via marked -->
                {@html renderMessage(comment.message)}
              </div>
            {/if}

            {#if comment.expand?.attachments && comment.expand.attachments.length > 0}
              <div class="pt-2 flex flex-wrap gap-2">
                {#each comment.expand.attachments as att (att.id)}
                  {@const fileUrl = pb.files.getURL(att, att.attachment)}
                  {#if isImageFilename(att.attachment)}
                    <a
                      href={fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="group block rounded-xl border border-slate-200 bg-white p-1.5 hover:border-aspada-navy transition-colors"
                    >
                      <img
                        src={fileUrl}
                        alt={att.title || att.attachment}
                        class="h-20 w-28 object-cover rounded-lg"
                        loading="lazy"
                      />
                      <span
                        class="block text-[11px] font-medium text-aspada-navy truncate max-w-[112px] mt-1 px-0.5"
                      >
                        {att.title || att.attachment}
                      </span>
                    </a>
                  {:else}
                    <a
                      href={fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-aspada-navy hover:bg-slate-100"
                    >
                      <span class="i-lucide-paperclip text-xs text-aspada-steel" aria-hidden="true"
                      ></span>
                      <span class="truncate max-w-[180px]">{att.title || att.attachment}</span>
                      <span
                        class="i-lucide-external-link text-[11px] text-aspada-steel"
                        aria-hidden="true"
                      ></span>
                    </a>
                  {/if}
                {/each}
              </div>
            {/if}
          {/if}
        </article>
      {/each}

      {#if page < totalPages}
        <div class="text-center pt-1">
          <button
            type="button"
            disabled={loadingMore}
            onclick={() => loadComments(page + 1, true)}
            class="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-aspada-navy hover:bg-slate-50 cursor-pointer disabled:opacity-50"
          >
            {loadingMore ? 'Loading...' : 'Load older/more comments'}
          </button>
        </div>
      {/if}
    </div>
  {/if}

  {#if canComment}
    <form onsubmit={handlePost} class="pt-3 border-t border-slate-100 space-y-2">
      <label for="new-task-comment" class="block text-xs font-bold text-aspada-steel">
        Add a comment
      </label>
      <textarea
        id="new-task-comment"
        rows="3"
        bind:value={newMessage}
        placeholder="Write an update or question (supports Markdown)..."
        class="!p-3 !rounded-xl !text-sm !font-normal"></textarea>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <label
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-aspada-navy hover:bg-slate-100 cursor-pointer"
        >
          <span class="i-lucide-paperclip text-xs" aria-hidden="true"></span>
          Attach Document
          <input
            bind:this={fileInputEl}
            type="file"
            multiple
            onchange={handleFileSelect}
            class="sr-only"
          />
        </label>
        <span class="text-[11px] text-aspada-steel/80">Max 10MB per file</span>
      </div>

      {#if pendingFiles.length > 0}
        <div class="flex flex-wrap gap-1.5">
          {#each pendingFiles as file, idx (idx)}
            <span
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-aspada-silver/40 text-xs font-medium text-aspada-navy"
            >
              <span class="truncate max-w-[180px]">{file.name}</span>
              <button
                type="button"
                aria-label="Remove {file.name}"
                onclick={() => removePendingFile(idx)}
                class="text-rose-600 hover:text-rose-800 cursor-pointer"
              >
                <span class="i-lucide-x text-xs block" aria-hidden="true"></span>
              </button>
            </span>
          {/each}
        </div>
      {/if}

      {#if postError}
        <p class="text-xs font-semibold text-red-600">{postError}</p>
      {/if}
      <div class="flex justify-end">
        <button
          type="submit"
          disabled={posting || (!newMessage.trim() && pendingFiles.length === 0)}
          class="!px-5 !py-2.5 !rounded-xl !text-xs disabled:opacity-50 cursor-pointer"
        >
          {posting ? 'Posting...' : 'Post Comment'}
        </button>
      </div>
    </form>
  {:else}
    <p class="text-xs text-aspada-steel/70 italic">
      Read-only view. Only admins or active assignees can post comments.
    </p>
  {/if}
</section>
