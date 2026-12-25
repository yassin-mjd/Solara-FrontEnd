import axios from 'axios'

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) return fallback

  if (!error.response) {
    return 'The service could not be reached. Check that the API is running and try again.'
  }

  if (error.response.status === 401) return fallback
  if (error.response.status === 403) return 'Your account does not have permission to do that.'

  const data: unknown = error.response.data
  if (data && typeof data === 'object') {
    const details = data as { detail?: unknown; message?: unknown; title?: unknown }
    const message = [details.detail, details.message, details.title]
      .find((value): value is string => typeof value === 'string' && value.trim().length > 0)
      ?.trim()

    if (message && message.length <= 240 && !/[\r\n]|\b(?:Exception|Traceback|at\s+[\w.$]+\()/i.test(message)) {
      return message
    }
  }

  return fallback
}
