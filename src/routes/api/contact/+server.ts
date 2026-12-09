import { json } from '@sveltejs/kit'
import { z } from 'zod'
import type { RequestHandler } from './$types'
import { getAuthPB } from '$lib/server/pb'
import { Collections } from '$types/pocketbase-types'

const contactSchema = z.object({
  fullName: z.string(),
  contactEmail: z.string().email(),
  contactNo: z
    .string()
    .min(10)
    .max(10)
    .regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number'),
  interest: z.string().max(512),
})

export const POST: RequestHandler = async ({ request }) => {
  try {
    const body = await request.json()
    const parsed = contactSchema.safeParse(body)
    if (!parsed.success) {
      return json(
        { error: parsed.error.issues[0]?.message || 'Invalid contact details' },
        { status: 400 }
      )
    }

    const { fullName, contactEmail, contactNo, interest } = parsed.data
    const pb = getAuthPB(request)
    const created = await pb.collection(Collections.Leads).create({
      fullName,
      contactEmail,
      contactNo,
      interest,
      source: 'aspadaForms',
      status: 'New',
    })

    return json(created)
  } catch (err) {
    console.error('Contact submission error:', err)
    return json({ error: 'Failed to submit contact' }, { status: 500 })
  }
}
