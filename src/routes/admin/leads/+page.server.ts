import type { PageServerLoad } from './$types'
import { createPB } from '$lib/pb'
import { Collections, type LeadsResponse } from '$types/pocketbase-types'

export const load: PageServerLoad = async ({ locals }) => {
  const { user, token } = locals
  let initialLeads: LeadsResponse[] = []

  if (token) {
    try {
      const pb = createPB()
      pb.authStore.save(token, (user as never) ?? null)
      initialLeads = await pb.collection(Collections.Leads).getFullList<LeadsResponse>({
        sort: '-created',
      })
    } catch (err) {
      console.error('SSR leads fetch failed:', err)
    }
  }

  return {
    initialLeads,
  }
}
