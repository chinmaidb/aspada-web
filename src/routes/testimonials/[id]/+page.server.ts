import { error } from '@sveltejs/kit'
import { marked } from 'marked'
import type { PageServerLoad } from './$types'
import { getPublicPB } from '$lib/server/pb'
import type { TestimonialInfoExpand } from '$types/index'
import type { TestimonialsResponse } from '$types/pocketbase-types'

export const load: PageServerLoad = async ({ params }) => {
  const pb = getPublicPB()
  const { id } = params

  try {
    const testimonial = await pb
      .collection('testimonials')
      .getOne<TestimonialsResponse<TestimonialInfoExpand>>(id, {
        expand: 'project',
      })

    const testimonialContent = await marked.parse(testimonial.content || '')
    return {
      testimonial,
      project: testimonial.expand?.project ?? null,
      testimonialContent,
    }
  } catch (e) {
    console.error('Error fetching testimonial:', e)
    throw error(404, 'Testimonial not found')
  }
}
