import { json } from '@sveltejs/kit'
import { DocAckConfigError, DocAckUpstreamError, listDocAckTemplates } from '$lib/server/docack'
import { UsersFeatureOptions, UsersRoleOptions } from '$types/pocketbase-types'
import type { RequestHandler } from './$types'

export const GET: RequestHandler = async ({ locals }) => {
  const user = locals.user
  if (!user) {
    return json({ message: 'Authentication required.' }, { status: 401 })
  }

  const isAdmin = user.role === UsersRoleOptions.admin
  const hasVms = (user.feature || []).includes(UsersFeatureOptions.vms)
  if (!isAdmin && !hasVms) {
    return json({ message: 'VMS access required.' }, { status: 403 })
  }

  try {
    const templates = await listDocAckTemplates()
    return json({ templates })
  } catch (err) {
    if (err instanceof DocAckConfigError) {
      return json({ message: err.message }, { status: 503 })
    }
    if (err instanceof DocAckUpstreamError) {
      return json({ message: err.message }, { status: err.status >= 400 ? err.status : 502 })
    }
    return json({ message: 'Failed to load Doc-Ack templates.' }, { status: 502 })
  }
}
