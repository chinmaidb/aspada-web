export interface DocAckTemplateSummary {
  id: string
  template_id: string
  name: string
  field_count?: number
  roles?: string[]
  created_at?: string
}

export interface DocAckBindResponse {
  document_id: string
  filename: string
  size?: number
  page_count?: number
  sha256?: string
  source?: string
  uploader_email?: string
  template_id: string
  template_name?: string
  [key: string]: unknown
}

export class DocAckConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DocAckConfigError'
  }
}

export class DocAckUpstreamError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'DocAckUpstreamError'
    this.status = status
  }
}

export function getDocAckConfig(): { baseUrl: string; apiKey: string } {
  const procEnv =
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}
  const rawUrl = (procEnv.DOCACK_URL || procEnv.DOC_ACK_URL || '').trim()
  if (!rawUrl) {
    throw new DocAckConfigError('DOCACK_URL is not configured in .env')
  }
  const baseUrl = rawUrl.replace(/\/+$/, '')
  const apiKey = (procEnv.DOCACK_API_KEY || '').trim()
  return { baseUrl, apiKey }
}

function buildDocAckHeaders(apiKey: string): Record<string, string> {
  const headers: Record<string, string> = {}
  if (apiKey) {
    headers['X-API-Key'] = apiKey
    headers.Authorization = `Bearer ${apiKey}`
  }
  return headers
}

async function parseUpstreamError(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { message?: string; detail?: string; error?: string }
    return data.message || data.detail || data.error || fallback
  } catch {
    const text = await res.text().catch(() => '')
    return text || fallback
  }
}

export async function listDocAckTemplates(): Promise<DocAckTemplateSummary[]> {
  const { baseUrl, apiKey } = getDocAckConfig()
  const res = await fetch(`${baseUrl}/api/templates`, {
    method: 'GET',
    headers: buildDocAckHeaders(apiKey),
  })

  if (!res.ok) {
    const msg = await parseUpstreamError(res, `Doc-Ack templates request failed (${res.status})`)
    throw new DocAckUpstreamError(msg, res.status)
  }

  const data = (await res.json()) as DocAckTemplateSummary[]
  return Array.isArray(data) ? data : []
}

export async function bindDocAckTemplate(formData: FormData): Promise<DocAckBindResponse> {
  const { baseUrl, apiKey } = getDocAckConfig()
  const res = await fetch(`${baseUrl}/api/documents/bind-template`, {
    method: 'POST',
    headers: buildDocAckHeaders(apiKey),
    body: formData,
  })

  if (!res.ok) {
    const msg = await parseUpstreamError(res, `Doc-Ack bind-template failed (${res.status})`)
    throw new DocAckUpstreamError(msg, res.status)
  }

  return (await res.json()) as DocAckBindResponse
}
