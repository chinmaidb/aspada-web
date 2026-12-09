import { error } from '@sveltejs/kit'
import { marked } from 'marked'
import type { PageServerLoad } from './$types'
import { getPublicPB } from '$lib/server/pb'
import type { PostInfoExpand } from '$types/index'
import type { PostsResponse } from '$types/pocketbase-types'

export const load: PageServerLoad = async ({ params }) => {
  const pb = getPublicPB()
  const { id } = params

  try {
    const post = await pb.collection('posts').getOne<PostsResponse<PostInfoExpand>>(id, {
      expand: 'category,featuredImage',
    })

    const contentHtml = await marked.parse(post.content || '')
    const description = post.content
      ? post.content.replace(/<[^>]*>?/gm, '').slice(0, 160) + '...'
      : 'Read this article on Aspada Developers.'

    const fileURL = post.expand?.featuredImage
      ? pb.files.getURL(post.expand.featuredImage, String(post.expand.featuredImage.attachment))
      : ''

    return {
      post,
      contentHtml,
      description,
      fileURL,
    }
  } catch (e) {
    console.error('Error fetching post:', e)
    throw error(404, 'Post not found')
  }
}
