import { defineEnvVars } from '@sveltejs/kit/env'
import { z } from 'zod'

export const variables = defineEnvVars({
  PUBLIC_PB_URL: {
    public: true,
    schema: z.string().optional(),
  },
  PUBLIC_COMPANY_NAME: {
    public: true,
    schema: z.string().optional(),
  },
  PUBLIC_SITE_URL: {
    public: true,
    schema: z.string().optional(),
  },
  GEMINI_API_KEY: {
    public: false,
    schema: z.string().optional(),
  },
})
