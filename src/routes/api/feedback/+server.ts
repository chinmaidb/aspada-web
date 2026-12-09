import { json } from '@sveltejs/kit'
import { z } from 'zod'
import type { RequestHandler } from './$types'
import { getPublicPB } from '$lib/server/pb'
import { Collections } from '$types/pocketbase-types'

const feedbackSchema = z.object({
  cacheId: z.string(),
  isHelpful: z.boolean(),
})

export const POST: RequestHandler = async ({ request }) => {
  try {
    const body = await request.json()
    const parsed = feedbackSchema.safeParse(body)
    if (!parsed.success) {
      return json({ error: 'Invalid feedback payload' }, { status: 400 })
    }

    const { cacheId, isHelpful } = parsed.data
    const pb = getPublicPB()
    const checkIsHelpful = isHelpful ? 'helpful_count+' : 'unhelpful_count+'
    const updated = await pb.collection(Collections.ChatCache).update(cacheId, {
      [checkIsHelpful]: 1,
    })

    return json(updated)
  } catch (err) {
    console.error('Feedback error:', err)
    return json({ error: 'Failed to submit feedback' }, { status: 500 })
  }
}
