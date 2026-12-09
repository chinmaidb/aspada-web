import { PUBLIC_PB_URL } from '$app/env/public'
import PocketBase from 'pocketbase'
import type { TypedPocketBase } from '../types/pocketbase-types'

function getPbUrl(): string {
  if (PUBLIC_PB_URL) {
    return PUBLIC_PB_URL
  }

  return 'http://127.0.0.1:8090'
}

export function createPB(cookie?: string): TypedPocketBase {
  const pb = new PocketBase(getPbUrl()) as TypedPocketBase

  if (cookie) {
    pb.authStore.loadFromCookie(cookie)
  }

  return pb
}

const pb = new PocketBase(getPbUrl()) as TypedPocketBase

export default pb
