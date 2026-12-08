const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim()
const DETECTION_PATH = import.meta.env.VITE_SCAM_DETECTION_PATH?.trim()
const REPORT_PATH = import.meta.env.VITE_SCAM_REPORT_PATH?.trim()

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function requireApiConfiguration(path) {
  if (!API_BASE_URL) {
    throw new Error('The API base URL has not been configured.')
  }
  if (!path) {
    throw new Error('The API endpoint has not been configured.')
  }
}

export async function requestApi(path, options = {}) {
  requireApiConfiguration(path)

  const url = `${API_BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
  const isFormData = options.body instanceof FormData
  const headers = new Headers(options.headers)

  if (options.body && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response
  try {
    response = await fetch(url, { ...options, headers })
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? `Could not connect to the API: ${error.message}`
        : 'Could not connect to the API.',
      { cause: error }
    )
  }

  if (response.status === 204) {
    if (!response.ok) {
      throw new ApiError(`The API request failed (${response.status}).`, response.status)
    }
    return null
  }

  const contentType = response.headers.get('content-type') ?? ''
  let result
  if (contentType.includes('application/json')) {
    try {
      result = await response.json()
    } catch {
      throw new ApiError('The API returned an unreadable response.', response.status)
    }
  } else {
    result = await response.text()
  }

  if (!response.ok) {
    const message = result && typeof result === 'object' && typeof result.message === 'string'
      ? result.message
      : `The API request failed (${response.status}).`
    throw new ApiError(message, response.status)
  }

  return result
}

export function requestDetection({ type, content }) {
  requireApiConfiguration(DETECTION_PATH)
  return requestApi(DETECTION_PATH, {
    method: 'POST',
    body: JSON.stringify({ type, content })
  })
}

export function submitScamReport(fields, evidence) {
  requireApiConfiguration(REPORT_PATH)
  const body = new FormData()

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) {
      body.append(key, value)
    }
  })
  if (evidence) {
    body.append('evidence', evidence)
  }

  return requestApi(REPORT_PATH, { method: 'POST', body })
}
