import { json } from '@sveltejs/kit'
import { createPB } from '$lib/pb'
import {
  DocAckConfigError,
  DocAckUpstreamError,
  bindDocAckTemplate,
  getDocAckConfig,
} from '$lib/server/docack'
import {
  Collections,
  UsersFeatureOptions,
  UsersRoleOptions,
  VouchersStatusOptions,
} from '$types/pocketbase-types'
import type { RequestHandler } from './$types'

export const POST: RequestHandler = async ({ params, request, locals }) => {
  const user = locals.user
  if (!user || !locals.token) {
    return json({ message: 'Authentication required.' }, { status: 401 })
  }

  const isAdmin = user.role === UsersRoleOptions.admin
  const hasVms = (user.feature || []).includes(UsersFeatureOptions.vms)
  if (!isAdmin && !hasVms) {
    return json({ message: 'VMS access required.' }, { status: 403 })
  }

  const voucherId = params.id
  if (!voucherId) {
    return json({ message: 'Voucher ID is required.' }, { status: 400 })
  }

  let body: { templateId?: string }
  try {
    body = (await request.json()) as { templateId?: string }
  } catch {
    return json({ message: 'Invalid JSON request body.' }, { status: 400 })
  }

  const templateId = body.templateId?.trim()
  if (!templateId) {
    return json({ message: 'Please select a template.' }, { status: 400 })
  }

  const pb = createPB()
  pb.authStore.save(locals.token, null)

  let voucherNo = ''
  try {
    const voucher = await pb.collection(Collections.Vouchers).getOne(voucherId, {
      fields: 'id,status,voucherNo',
    })

    if (voucher.status !== VouchersStatusOptions.posted) {
      return json({ message: 'Only posted vouchers can be sent to Doc-Ack.' }, { status: 400 })
    }
    voucherNo = voucher.voucherNo || `voucher-${voucher.id}`
  } catch {
    return json({ message: 'Voucher not found or inaccessible.' }, { status: 404 })
  }

  // Fetch authoritative PDF bytes from PocketBase
  const pdfUrl = pb.buildURL(`/api/vms/vouchers/${encodeURIComponent(voucherId)}/pdf`)
  const pdfRes = await fetch(pdfUrl, {
    headers: { Authorization: locals.token },
  })
  if (!pdfRes.ok) {
    return json({ message: `Failed to generate voucher PDF (${pdfRes.status}).` }, { status: 502 })
  }

  const pdfBytes = await pdfRes.arrayBuffer()
  const safeName = voucherNo.replace(/[^a-zA-Z0-9_-]/g, '') || `voucher-${voucherId}`
  const filename = `${safeName}.pdf`

  const formData = new FormData()
  formData.append('template_id', templateId)
  if (user.email) {
    formData.append('sender_email', user.email)
  }
  formData.append('file', new Blob([pdfBytes], { type: 'application/pdf' }), filename)

  try {
    const { baseUrl } = getDocAckConfig()
    const result = await bindDocAckTemplate(formData)
    return json({
      ...result,
      docAckUrl: baseUrl,
    })
  } catch (err) {
    if (err instanceof DocAckConfigError) {
      return json({ message: err.message }, { status: 503 })
    }
    if (err instanceof DocAckUpstreamError) {
      return json({ message: err.message }, { status: err.status >= 400 ? err.status : 502 })
    }
    return json({ message: 'Failed to send voucher PDF to Doc-Ack.' }, { status: 502 })
  }
}
