import { redirect } from '@sveltejs/kit'
import { sequence, type Handle } from '@sveltejs/kit/hooks'
import { createPB } from '$lib/pb'
import { UsersFeatureOptions, UsersRoleOptions } from '$types/pocketbase-types'

const logHandle: Handle = async ({ event, resolve }) => {
  const method = event.request.method
  const url = event.url.pathname
  const timestamp = new Date().toISOString()

  console.log(`[${timestamp}] ${method} ${url}`)
  return resolve(event)
}

const authHandle: Handle = async ({ event, resolve }) => {
  const { pathname } = event.url

  // Only apply to admin, crm, and vms api routes
  if (
    !pathname.startsWith('/admin') &&
    !pathname.startsWith('/crm') &&
    !pathname.startsWith('/api/vms')
  ) {
    return resolve(event)
  }

  // Allow SvelteKit internal assets and favicon
  if (pathname.startsWith('/_app') || pathname.startsWith('/favicon')) {
    return resolve(event)
  }

  // Allow admin login page
  if (pathname === '/admin/login') {
    return resolve(event)
  }

  // Validate authentication for protected admin routes
  const cookieHeader = event.request.headers.get('cookie') ?? ''
  const pb = createPB(cookieHeader)
  pb.authStore.loadFromCookie(cookieHeader)

  try {
    if (pb.authStore.isValid) {
      await pb.collection('users').authRefresh()
    }
  } catch {
    pb.authStore.clear()
  }

  if (!pb.authStore.isValid) {
    throw redirect(302, '/admin/login')
  }

  event.locals.user = pb.authStore.record as App.Locals['user']
  event.locals.token = pb.authStore.token

  // Feature-based access control
  const user = pb.authStore.record
  const features = user?.feature || []

  const featureRouteMap = [
    { path: '/admin/projects', feature: UsersFeatureOptions.website },
    { path: '/admin/socials', feature: UsersFeatureOptions.website },
    { path: '/admin/gallery', feature: UsersFeatureOptions.website },
    { path: '/admin/company', feature: UsersFeatureOptions.website },
    { path: '/admin/testimonials', feature: UsersFeatureOptions.website },
    { path: '/admin/stats', feature: UsersFeatureOptions.website },
    { path: '/admin/blog', feature: UsersFeatureOptions.blog },
    { path: '/admin/dms', feature: UsersFeatureOptions.dms },
    { path: '/admin/tasks', feature: UsersFeatureOptions.tms },
    { path: '/admin/finance', feature: UsersFeatureOptions.vms },
    { path: '/api/vms', feature: UsersFeatureOptions.vms },
    { path: '/crm', feature: UsersFeatureOptions.crm },
  ]

  if (pathname.startsWith('/admin/agents') && user?.role !== UsersRoleOptions.admin) {
    throw redirect(302, '/admin')
  }

  for (const route of featureRouteMap) {
    if (pathname.startsWith(route.path)) {
      if (!features.includes(route.feature)) {
        if (pathname !== '/admin') {
          throw redirect(302, '/admin')
        }
      }
    }
  }

  const response = await resolve(event)

  response.headers.append(
    'set-cookie',
    pb.authStore.exportToCookie({
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    })
  )

  return response
}

export const handle = sequence(logHandle, authHandle)
