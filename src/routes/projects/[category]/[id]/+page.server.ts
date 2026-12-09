import { error } from '@sveltejs/kit'
import { marked } from 'marked'
import type { PageServerLoad } from './$types'
import { getPublicPB } from '$lib/server/pb'
import type { ProjectInfoExpand } from '$types/index'
import {
  Collections,
  MetadataCategoryTypeOptions,
  type AttachmentsResponse,
  type MetadataResponse,
  type ProjectsResponse,
} from '$types/pocketbase-types'

export const load: PageServerLoad = async ({ params }) => {
  const pb = getPublicPB()
  const { id } = params

  let galleryImages: { url: string; title: string }[] = []
  let amenities: MetadataResponse[] = []
  let specifications: MetadataResponse[] = []
  let socials: NonNullable<ProjectInfoExpand['socials']> = []
  let projectGallery: MetadataResponse[] = []
  let brochureUrl = ''

  try {
    const record = await pb
      .collection(Collections.Projects)
      .getOne<ProjectsResponse<ProjectInfoExpand>>(id, {
        expand: 'projectDetails,socials,coverImage,coverVideo,brochure',
      })

    const coverImageUrl = pb.files.getURL(
      record.expand?.coverImage,
      record.expand?.coverImage?.attachment,
      { quality: 90 }
    )

    const coverVideoUrl = pb.files.getURL(
      record.expand?.coverVideo,
      record.expand?.coverVideo?.attachment,
      { quality: 90 }
    )

    if (record.expand?.brochure) {
      brochureUrl = pb.files.getURL(record.expand.brochure, record.expand.brochure.attachment)
    }

    if (record.expand) {
      amenities =
        (await Promise.all(
          (record.expand.projectDetails ?? [])
            .filter((y) => y.categoryType === MetadataCategoryTypeOptions.amenity)
            .map(async (md: MetadataResponse) => {
              const iconAttachmentID = md.attachments[0] || ''
              if (iconAttachmentID !== '') {
                const iconAttachment: AttachmentsResponse = await pb
                  .collection(Collections.Attachments)
                  .getOne(iconAttachmentID)
                const iconAttachmentUrl = pb.files.getURL(
                  iconAttachment,
                  iconAttachment.attachment
                )
                md.attachments = [iconAttachmentUrl]
              }
              return md
            })
        )) || []

      specifications =
        record.expand.projectDetails?.filter(
          (y) => y.categoryType === MetadataCategoryTypeOptions.specification
        ) || []

      projectGallery =
        record.expand.projectDetails?.filter(
          (y) => y.categoryType === MetadataCategoryTypeOptions.gallery
        ) || []

      socials = record.expand.socials || []

      const specAttachments = specifications.flatMap((spec) => spec.attachments || [])
      const projectGalleryAttachments = projectGallery.flatMap((pj) => pj.attachments || [])
      specAttachments.push(...projectGalleryAttachments)

      if (specAttachments.length > 0) {
        const filterString = specAttachments.map((attId) => `id="${attId}"`).join(' || ')
        const galleryAttachments = await pb
          .collection('attachments')
          .getFullList({ filter: filterString })
        galleryImages = galleryAttachments.map((attachment) => ({
          url: pb.files.getURL(attachment, attachment.attachment, {
            quality: 80,
            thumb: '1200x800',
          }),
          title: attachment.title,
        }))
      }
    }

    const project = {
      ...record,
      coverImage: coverImageUrl,
      coverVideo: coverVideoUrl,
      brochure: brochureUrl,
      description: await marked.parse(record.description || ''),
    }

    return {
      project,
      galleryImages,
      amenities,
      specifications,
      socials,
      brochureUrl,
    }
  } catch (e) {
    console.error('Error fetching project:', e)
    throw error(404, 'Project not found')
  }
}
