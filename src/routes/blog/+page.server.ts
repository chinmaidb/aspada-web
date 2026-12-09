import type { PageServerLoad } from './$types'
import { getPublicPB } from '$lib/server/pb'
import type { PostInfoExpand } from '$types/index'
import type { PostsResponse } from '$types/pocketbase-types'

export const load: PageServerLoad = async () => {
  const pb = getPublicPB()
  let posts: PostsResponse<PostInfoExpand>[] = []

  try {
    posts = await pb.collection('posts').getFullList<PostsResponse<PostInfoExpand>>({
      sort: '-created',
      expand: 'category,featuredImage',
    })
  } catch (e) {
    console.error('Error fetching posts:', e)
  }

  return { posts }
}
