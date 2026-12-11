import { createTaskComment } from '$features/tasks/data/tasks.repository'
import { getVoucherFollowUpTask } from './voucher-followup.service'

export interface DocAckTemplate {
  id: string
  template_id: string
  name: string
  field_count?: number
  roles?: string[]
  created_at?: string
}

export interface DocAckSendResult {
  document_id: string
  filename: string
  size?: number
  page_count?: number
  sha256?: string
  template_id: string
  template_name?: string
  docAckUrl?: string
}

export async function listDocAckTemplates(): Promise<DocAckTemplate[]> {
  const res = await fetch('/api/vms/doc-ack/templates', {
    method: 'GET',
  })
  const data = (await res.json().catch(() => ({}))) as {
    templates?: DocAckTemplate[]
    message?: string
  }
  if (!res.ok) {
    throw new Error(data.message || 'Failed to load Doc-Ack templates')
  }
  return data.templates ?? []
}

export async function sendVoucherToDocAck(
  voucherId: string,
  templateId: string,
  options?: { currentUserId?: string; templateName?: string }
): Promise<DocAckSendResult> {
  const res = await fetch(`/api/vms/vouchers/${encodeURIComponent(voucherId)}/send-doc-ack`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ templateId }),
  })

  const data = (await res.json().catch(() => ({}))) as DocAckSendResult & { message?: string }
  if (!res.ok) {
    throw new Error(data.message || 'Failed to send voucher PDF to Doc-Ack')
  }

  // Best-effort audit comment on the linked follow-up task
  if (options?.currentUserId) {
    try {
      const followUp = await getVoucherFollowUpTask(voucherId)
      if (followUp?.task.id) {
        const tplLabel = options.templateName || data.template_name || templateId
        await createTaskComment(
          followUp.task.id,
          `Sent voucher PDF (**${data.filename}**) to Doc-Ack using template **${tplLabel}** (Document ID: \`${data.document_id}\`).`,
          options.currentUserId
        )
      }
    } catch (err) {
      console.warn('Could not log Doc-Ack dispatch on follow-up task:', err)
    }
  }

  return data
}
