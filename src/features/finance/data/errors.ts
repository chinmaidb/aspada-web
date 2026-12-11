import { ClientResponseError } from 'pocketbase'
import { FinanceServiceError } from '../types/finance.types'

export function classifyFinanceError(
  err: unknown,
  fallbackMessage = 'An unexpected error occurred'
): FinanceServiceError {
  if (err instanceof FinanceServiceError) return err

  if (err instanceof ClientResponseError) {
    const status = err.status
    const responseData = (err.response ?? {}) as {
      message?: string
      data?: Record<string, { message?: string; code?: string }>
    }

    const fieldErrors: Record<string, string> = {}
    if (responseData.data && typeof responseData.data === 'object') {
      for (const [field, info] of Object.entries(responseData.data)) {
        if (info?.message) {
          fieldErrors[field] = info.message
        }
      }
    }

    if (status === 403 || status === 401) {
      return new FinanceServiceError(
        responseData.message || 'You do not have permission to perform this action.',
        'FORBIDDEN',
        { status, fieldErrors }
      )
    }

    if (status === 404) {
      return new FinanceServiceError(
        responseData.message || 'Requested record or endpoint was not found.',
        'NOT_FOUND',
        { status, fieldErrors }
      )
    }

    if (status === 409) {
      return new FinanceServiceError(
        responseData.message || 'A conflicting record already exists.',
        'CONFLICT',
        { status, fieldErrors }
      )
    }

    if (status === 400) {
      const hasUniqueErr = Object.values(responseData.data ?? {}).some(
        (d) => d?.code === 'validation_not_unique' || d?.message?.toLowerCase().includes('unique')
      )
      return new FinanceServiceError(
        responseData.message || 'Validation failed. Please review the highlighted fields.',
        hasUniqueErr ? 'DUPLICATE' : 'VALIDATION',
        { status, fieldErrors }
      )
    }

    return new FinanceServiceError(
      responseData.message || err.message || fallbackMessage,
      'UNKNOWN',
      {
        status,
        fieldErrors,
      }
    )
  }

  if (err instanceof Error) {
    return new FinanceServiceError(err.message || fallbackMessage, 'UNKNOWN')
  }

  return new FinanceServiceError(fallbackMessage, 'UNKNOWN')
}
