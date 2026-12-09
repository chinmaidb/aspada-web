import { json } from '@sveltejs/kit'
import type { RequestHandler } from './$types'
import { getAuthPB } from '$lib/server/pb'

export const POST: RequestHandler = async ({ request, cookies }) => {
  const pb = getAuthPB(request)
  pb.authStore.clear()
  cookies.delete('pb_auth', { path: '/' })
  return json({ success: true })
}
