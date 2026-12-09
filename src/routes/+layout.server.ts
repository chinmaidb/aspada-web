import { PUBLIC_COMPANY_NAME } from '$app/env/public'
import type { LayoutServerLoad } from './$types'
import { getPublicPB } from '$lib/server/pb'
import { Collections, type CompaniesResponse } from '$types/pocketbase-types'

export const load: LayoutServerLoad = async ({ locals }) => {
  const pb = getPublicPB()
  let companyProfile: CompaniesResponse | null = null

  try {
    const companyName = PUBLIC_COMPANY_NAME || 'Aspada'
    companyProfile = await pb
      .collection(Collections.Companies)
      .getFirstListItem(`companyName = "${companyName}"`)
  } catch {
    companyProfile = null
  }

  return {
    user: locals.user ?? null,
    token: locals.token ?? null,
    isAuthenticated: Boolean(locals.user),
    companyProfile,
  }
}
