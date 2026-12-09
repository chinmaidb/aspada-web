import type { UsersResponse } from './types/pocketbase-types'

declare global {
  namespace App {
    // interface Error {}
    interface Locals {
      user?: UsersResponse
      token?: string
    }
    // interface PageData {}
    // interface PageState {}
    // interface Platform {}
  }
}

export {}
