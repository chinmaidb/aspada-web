import type { PageServerLoad } from './$types'
import { getPublicPB } from '$lib/server/pb'
import type { ProjectExpand } from '$types/index'
import {
  Collections,
  ProjectsStatusOptions,
  type ProjectsResponse,
} from '$types/pocketbase-types'

export const load: PageServerLoad = async ({ params }) => {
  const pb = getPublicPB()
  const { category } = params
  let projectsList: ProjectsResponse<ProjectExpand>[] = []

  try {
    projectsList = await pb
      .collection(Collections.Projects)
      .getFullList<ProjectsResponse<ProjectExpand>>({
        sort: '-created',
        expand: 'coverImage,projectDetails',
        filter: `category = "${category}"`,
      })
  } catch (e) {
    console.error('Error fetching projects:', e)
  }

  return {
    category,
    ongoingProjects: projectsList.filter((p) => p.status === ProjectsStatusOptions.ongoing),
    upcomingProjects: projectsList.filter((p) => p.status === ProjectsStatusOptions.upcoming),
    completedProjects: projectsList.filter((p) => p.status === ProjectsStatusOptions.completed),
  }
}
