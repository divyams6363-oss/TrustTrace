const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() ?? ''
const DETECTION_PATH = import.meta.env.VITE_SCAM_DETECTION_PATH?.trim() || '/api/analyze'
const REPORT_PATH = import.meta.env.VITE_SCAM_REPORT_PATH?.trim() || '/api/reports'
const TOKEN_KEY = 'trusttrace_session_token'
const ROLE_KEY = 'trusttrace_user_role'

export function getSessionToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setSessionToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export function getSessionRole() {
  return localStorage.getItem(ROLE_KEY) || ''
}

export function setSessionRole(role) {
  if (role) localStorage.setItem(ROLE_KEY, role)
  else localStorage.removeItem(ROLE_KEY)
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function requireApiConfiguration(path) {
  if (!path) {
    throw new Error('The API endpoint has not been configured.')
  }
}

export async function requestApi(path, options = {}) {
  requireApiConfiguration(path)

  const normalizedPath = path.replace(/^\/+/, '')
  const normalizedBase = API_BASE_URL.replace(/\/+$/, '').replace(/\/api$/i, '')
  const url = normalizedBase
    ? `${normalizedBase}/${normalizedPath}`
    : `/${normalizedPath}`
  const isFormData = options.body instanceof FormData
  const headers = new Headers(options.headers)
  const token = getSessionToken()
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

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
    const message = result && typeof result === 'object' && typeof result.error === 'string'
      ? result.error
      : result && typeof result === 'object' && typeof result.message === 'string'
        ? result.message
      : `The API request failed (${response.status}).`
    throw new ApiError(message, response.status)
  }

  return result
}

export function requestDetection({ type, content }) {
  requireApiConfiguration(DETECTION_PATH)
  const endpoint = type === 'url'
    ? `${DETECTION_PATH.replace(/\/+$/, '')}/url`
    : type === 'email'
      ? `${DETECTION_PATH.replace(/\/+$/, '')}/text`
      : type === 'digital-arrest'
        ? `${DETECTION_PATH.replace(/\/+$/, '')}/digital-arrest`
        : `${DETECTION_PATH.replace(/\/+$/, '')}/text`
  const body = type === 'url' ? { url: content } : { message: content }
  return requestApi(endpoint, {
    method: 'POST',
    body: JSON.stringify(body)
  }).then((response) => {
    const result = response?.data ?? response
    if (!result || typeof result !== 'object') return response
    const detectedSignals = Array.isArray(result.detected_signals) ? result.detected_signals : []
    const riskReasons = Array.isArray(result.risk_breakdown?.reasons)
      ? result.risk_breakdown.reasons
      : detectedSignals.map((item) => ({
        id: item.id,
        label: item.label || item.signal || item.id,
        matched_keywords: item.matched_keywords || [],
        points: item.risk_contribution ?? item.severity,
        explanation: item.explanation,
      }))
    return {
      riskClassification: result.risk_level,
      riskScore: result.risk_score,
      explanation: Array.isArray(result.explanation) ? result.explanation.join('\n') : result.explanation,
      suspiciousIndicators: detectedSignals.map((item) => item.explanation || item.signal || item.id),
      detectedKeywords: [...new Set(detectedSignals.flatMap((item) => (
        Array.isArray(item.matched_keywords) && item.matched_keywords.length
          ? item.matched_keywords
          : [item.signal || item.id].filter(Boolean)
      )))],
      riskReasons: riskReasons.map((item) => ({
        id: item.id,
        label: item.label || item.id,
        keywords: item.matched_keywords || [],
        points: item.points ?? 0,
        explanation: item.explanation || '',
      })),
      combinationBonus: result.risk_breakdown?.combination_bonus ?? 0,
      recommendations: result.recommendations,
    }
  })
}

export function registerAccount({ name, email, password }) {
  return requestApi('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  }).then((response) => {
    setSessionToken(response?.data?.token)
    setSessionRole(response?.data?.user?.role)
    return response
  })
}

export function loginAccount({ email, password }) {
  return requestApi('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }).then((response) => {
    setSessionToken(response?.data?.token)
    setSessionRole(response?.data?.user?.role)
    return response
  })
}

export function getCurrentUser() {
  return requestApi('/api/auth/me').then((response) => {
    setSessionRole(response?.data?.user?.role)
    return response
  })
}

export function logoutAccount() {
  return requestApi('/api/auth/logout', { method: 'POST' })
    .finally(() => {
      setSessionToken(null)
      setSessionRole(null)
    })
}

export function getProfile() {
  return requestApi('/api/profile')
}

export function updateProfile(profile) {
  return requestApi('/api/profile', {
    method: 'PATCH',
    body: JSON.stringify(profile),
  })
}

export function getLearningProgress() {
  return requestApi('/api/learning-progress')
}

export function saveLearningProgress(progress) {
  return requestApi('/api/learning-progress', {
    method: 'PUT',
    body: JSON.stringify(progress),
  })
}

export function getScanHistory() {
  return requestApi('/api/history/scans')
}

export function recordScan(scan) {
  return requestApi('/api/history/scans', {
    method: 'POST',
    body: JSON.stringify(scan),
  })
}

export function getReports() {
  return requestApi('/api/reports')
}

export function saveAnalysis(analysis) {
  return requestApi('/api/analyses', {
    method: 'POST',
    body: JSON.stringify(analysis),
  })
}

export function getAnalyses({ search = '', risk = 'ALL' } = {}) {
  const params = new URLSearchParams()
  if (search) params.set('search', search)
  if (risk) params.set('risk', risk)
  return requestApi(`/api/analyses?${params.toString()}`)
}

export function deleteAnalysis(id) {
  return requestApi(`/api/analyses/${id}`, { method: 'DELETE' })
}

export function saveQuizResult(result) {
  return requestApi('/api/quiz/results', {
    method: 'POST',
    body: JSON.stringify(result),
  })
}

export function getQuizResults() {
  return requestApi('/api/quiz/results')
}

export function getAdminSummary() {
  return requestApi('/api/admin/summary')
}

export function getAdminReports({
  status = 'all',
  category = '',
  search = '',
  page = 1,
  limit = 25,
} = {}) {
  const params = new URLSearchParams()
  if (status) params.set('status', status)
  if (category) params.set('category', category)
  if (search) params.set('search', search)
  params.set('page', page)
  params.set('limit', limit)
  return requestApi(`/api/admin/reports?${params.toString()}`)
}

export function getAdminReport(id) {
  return requestApi(`/api/admin/reports/${id}`)
}

export function updateAdminReport(id, status) {
  return requestApi(`/api/admin/reports/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export function getAdminUsers({ search = '', status = 'all', page = 1, limit = 25 } = {}) {
  const params = new URLSearchParams()
  if (search) params.set('search', search)
  if (status) params.set('status', status)
  params.set('page', page)
  params.set('limit', limit)
  return requestApi(`/api/admin/users?${params.toString()}`)
}

export function getAdminUser(id) {
  return requestApi(`/api/admin/users/${id}`)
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

  return requestApi(REPORT_PATH, { method: 'POST', body }).then((response) => {
    const reports = response?.data?.reports
    const report = Array.isArray(reports) ? reports[0] : null
    return report
      ? { referenceId: report.referenceId || null }
      : response?.data?.referenceId
        ? { referenceId: response.data.referenceId }
        : response
  })
}
