import type { PageServerLoad } from './$types'
import { getPublicPB } from '$lib/server/pb'
import type { ProjectExpand, TestimonialInfoExpand } from '$types/index'
import {
  Collections,
  MetadataCategoryTypeOptions,
  ProjectsStatusOptions,
  type MetadataResponse,
  type ProjectsResponse,
  type TestimonialsResponse,
} from '$types/pocketbase-types'

export const load: PageServerLoad = async ({ setHeaders }) => {
  const pb = getPublicPB()

  const [projects, stats, testimonials] = await Promise.all([
    pb.collection(Collections.Projects).getFullList<ProjectsResponse<ProjectExpand>>({
      filter: `status = "${ProjectsStatusOptions.ongoing}"`,
      limit: 10,
      expand: 'coverImage',
      fields:
        'id,title,category,city,district,status,coverImage,expand.coverImage.id,expand.coverImage.collectionId,expand.coverImage.attachment',
    }),
    pb.collection(Collections.Metadata).getFullList<MetadataResponse>({
      filter: `categoryType = "${MetadataCategoryTypeOptions.statsSettings}"`,
    }),
    pb.collection(Collections.Testimonials).getFullList<TestimonialsResponse<TestimonialInfoExpand>>({
      sort: '-created',
      limit: 3,
      expand: 'attachments',
    }),
  ])

  const firstCover = projects[0]?.expand?.coverImage
  const heroLcpImage = firstCover?.attachment
    ? pb.files.getURL(firstCover, firstCover.attachment, { thumb: '1200', quality: 50 })
    : undefined

  setHeaders({
    'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
  })

  return {
    projects,
    stats,
    testimonials,
    heroLcpImage,
  }
}
