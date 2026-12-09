import type { PageServerLoad } from './$types'
import { createPB } from '$lib/pb'
import type { LeadsInfoExpand } from '$types/index'
import { Collections, type LeadsResponse } from '$types/pocketbase-types'

export const load: PageServerLoad = async ({ locals }) => {
  const pb = createPB()
  if (locals.token) {
    pb.authStore.save(locals.token, (locals.user as never) ?? null)
  }

  const leads = await pb.collection(Collections.Leads).getFullList<LeadsResponse<LeadsInfoExpand>>({
    expand: 'assignedAgent',
    sort: '-created',
  })

  return { leads }
}
