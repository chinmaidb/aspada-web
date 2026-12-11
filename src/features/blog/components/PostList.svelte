<script lang="ts">
  import type { PostInfoExpand } from '$types/index'
  import type { PostsResponse } from '$types/pocketbase-types'
  import PostCard from './PostCard.svelte'

  interface Props {
    posts: PostsResponse<PostInfoExpand>[]
  }

  let { posts }: Props = $props()
</script>

<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
  {#each posts as post (post.id)}
    <PostCard {post} />
  {/each}
</div>
