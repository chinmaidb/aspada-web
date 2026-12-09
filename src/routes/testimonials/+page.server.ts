import type { PageServerLoad } from './$types'
import { getPublicPB } from '$lib/server/pb'
import type { TestimonialInfoExpand } from '$types/index'
import type { TestimonialsResponse } from '$types/pocketbase-types'

export const load: PageServerLoad = async () => {
  const pb = getPublicPB()
  let testimonials: TestimonialsResponse<TestimonialInfoExpand>[] = []

  try {
    testimonials = await pb
      .collection('testimonials')
      .getFullList<TestimonialsResponse<TestimonialInfoExpand>>({
        sort: '-created',
        expand: 'project',
      })
  } catch (e) {
    console.error('Error fetching testimonials:', e)
  }

  return { testimonials }
}
