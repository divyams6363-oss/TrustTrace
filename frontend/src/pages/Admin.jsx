import { useEffect, useState } from 'react'
import { AlertCircle, ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, Filter, RefreshCw, Search, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import AppPage from '../components/AppPage'
import {
  getAdminReport,
  getAdminReports,
  getSessionToken,
  updateAdminReport,
} from '../services/api'

const PAGE_SIZE = 25

const reportStatuses = [
  { value: 'all', label: 'All Reports' },
  { value: 'pending', label: 'Pending' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'rejected', label: 'Rejected' },
]

const statusStyles = {
  pending: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
  under_review: 'border-sky-400/30 bg-sky-400/10 text-sky-200',
  resolved: 'border-lime-400/30 bg-lime-400/10 text-lime-200',
  rejected: 'border-red-400/30 bg-red-400/10 text-red-200',
}

function displayDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Unknown' : date.toLocaleString()
}

export default function Admin() {
  const [searchParams] = useSearchParams()
  const hasSession = Boolean(getSessionToken())
  const [filters, setFilters] = useState(() => {
    const requestedStatus = searchParams.get('status')
    return {
      status: reportStatuses.some(({ value }) => value === requestedStatus) ? requestedStatus : 'all',
      category: '',
      search: '',
    }
  })
  const [page, setPage] = useState(1)
  const [reports, setReports] = useState([])
  const [categories, setCategories] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, pages: 0 })
  const [loadedKey, setLoadedKey] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [updatingReport, setUpdatingReport] = useState(null)
  const [selectedReport, setSelectedReport] = useState(null)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [error, setError] = useState(() => (
    hasSession ? '' : 'Sign in with the administrator account to manage scam reports.'
  ))
  const requestKey = JSON.stringify([filters, page, refreshKey])
  const loading = hasSession && loadedKey !== requestKey

  useEffect(() => {
    if (!hasSession) return undefined
    let active = true
    getAdminReports({ ...filters, page, limit: PAGE_SIZE })
      .then((response) => {
        if (!active) return
        setReports(response?.data?.reports || [])
        setCategories(response?.data?.categories || [])
        setPagination(response?.data?.pagination || { page, limit: PAGE_SIZE, total: 0, pages: 0 })
        setError('')
      })
      .catch((requestError) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Scam reports could not be loaded.')
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [filters, hasSession, page, refreshKey, requestKey])

  const updateFilter = (key, value) => {
    setPage(1)
    setFilters((current) => ({ ...current, [key]: value }))
  }

  const viewReport = async (reportId) => {
    setSelectedReport(null)
    setLoadingDetails(true)
    setError('')
    try {
      const response = await getAdminReport(reportId)
      setSelectedReport(response?.data?.report ?? null)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'The report details could not be loaded.')
    } finally {
      setLoadingDetails(false)
    }
  }

  const changeStatus = async (reportId, status) => {
    setUpdatingReport(reportId)
    setError('')
    try {
      await updateAdminReport(reportId, status)
      setSelectedReport((current) => current?.id === reportId ? { ...current, status } : current)
      setRefreshKey((current) => current + 1)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Report status could not be updated.')
    } finally {
      setUpdatingReport(null)
    }
  }

  const firstRecord = pagination.total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const lastRecord = Math.min(page * PAGE_SIZE, pagination.total)

  return (
    <AppPage
      eyebrow="Administration"
      title="Scam Reports Management"
      description="Review submitted reports, check suspicious URLs, and update their moderation status."
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/admin" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-lime-300">
          <ArrowLeft size={16} /> Admin Dashboard
        </Link>
        <button
          type="button"
          onClick={() => setRefreshKey((current) => current + 1)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm text-gray-300 hover:border-lime-400/50 hover:text-white disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh reports
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm leading-6 text-red-200">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <section className="rounded-2xl border border-white/10 bg-[#101914] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Submitted reports</h2>
            <p className="mt-1 text-sm text-gray-500">Report descriptions and URLs are untrusted user submissions.</p>
          </div>
          <p className="rounded-lg border border-lime-400/20 bg-lime-400/5 px-3 py-2 text-sm text-lime-200">
            {loading ? 'Loading…' : `${pagination.total} report${pagination.total === 1 ? '' : 's'}`}
          </p>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-[minmax(180px,1fr)_minmax(160px,220px)_minmax(160px,220px)]">
          <label className="relative block">
            <span className="sr-only">Search reports by description or URL</span>
            <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={filters.search}
              onChange={(event) => updateFilter('search', event.target.value)}
              maxLength={200}
              placeholder="Search description or URL"
              className="w-full rounded-lg border border-white/10 bg-[#080d0b] py-2.5 pl-10 pr-3 text-sm text-white outline-none focus:border-lime-400"
            />
          </label>
          <label className="relative block">
            <span className="sr-only">Filter reports by category</span>
            <Filter size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <select
              value={filters.category}
              onChange={(event) => updateFilter('category', event.target.value)}
              className="w-full appearance-none rounded-lg border border-white/10 bg-[#080d0b] py-2.5 pl-9 pr-9 text-sm text-white outline-none focus:border-lime-400"
            >
              <option value="">All categories</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" />
          </label>
          <label>
            <span className="sr-only">Filter reports by status</span>
            <select
              value={filters.status}
              onChange={(event) => updateFilter('status', event.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#080d0b] px-3 py-2.5 text-sm text-white outline-none focus:border-lime-400"
            >
              {reportStatuses.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[940px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-gray-500">
                <th className="px-3 py-3 font-medium">Report ID</th>
                <th className="px-3 py-3 font-medium">User ID</th>
                <th className="px-3 py-3 font-medium">Category / description</th>
                <th className="px-3 py-3 font-medium">Submitted</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan="6" className="px-3 py-10 text-center text-gray-400">Loading reports from SQLite...</td></tr>
              ) : error && reports.length === 0 ? (
                <tr><td colSpan="6" className="px-3 py-10 text-center text-red-200">Reports could not be loaded.</td></tr>
              ) : reports.length === 0 ? (
                <tr><td colSpan="6" className="px-3 py-10 text-center text-gray-400">No reports match these filters.</td></tr>
              ) : reports.map((report) => (
                <tr key={report.id} className="text-gray-300 hover:bg-white/[0.02]">
                  <td className="whitespace-nowrap px-3 py-3 font-mono text-xs text-gray-400">#{report.id}</td>
                  <td className="px-3 py-3 font-mono text-xs text-gray-500">{report.user_id}</td>
                  <td className="max-w-md px-3 py-3">
                    <span className="rounded-full border border-lime-400/20 bg-lime-400/5 px-2 py-1 text-xs text-lime-200">{report.category}</span>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-400">{report.description}</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-xs text-gray-400">{displayDate(report.created_at)}</td>
                  <td className="px-3 py-3">
                    <span className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-xs ${statusStyles[report.status] || 'border-white/10 text-gray-300'}`}>
                      {reportStatuses.find(({ value }) => value === report.status)?.label || report.status}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => viewReport(report.id)}
                        className="whitespace-nowrap rounded-lg border border-white/15 px-3 py-2 text-xs text-gray-300 hover:border-lime-400/50 hover:text-white"
                      >
                        View details
                      </button>
                      <label className="sr-only" htmlFor={`report-status-${report.id}`}>Update report status</label>
                      <select
                        id={`report-status-${report.id}`}
                        value={report.status}
                        disabled={updatingReport === report.id}
                        onChange={(event) => changeStatus(report.id, event.target.value)}
                        className="rounded-lg border border-white/10 bg-[#080d0b] px-2 py-2 text-xs text-white outline-none focus:border-lime-400 disabled:opacity-50"
                      >
                        {reportStatuses.filter(({ value }) => value !== 'all').map(({ value, label }) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-gray-500">
          <span>Showing {firstRecord}-{lastRecord} of {pagination.total}</span>
          <div className="flex items-center gap-2">
            <button type="button" disabled={loading || page <= 1} onClick={() => setPage((current) => current - 1)} className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 disabled:opacity-40">
              <ChevronLeft size={15} /> Previous
            </button>
            <span>Page {page} of {pagination.pages || 1}</span>
            <button type="button" disabled={loading || page >= pagination.pages} onClick={() => setPage((current) => current + 1)} className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 disabled:opacity-40">
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {(loadingDetails || selectedReport) && (
        <section className="mt-6 rounded-2xl border border-lime-400/20 bg-[#101914] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-lime-400">Report details</p>
              <h2 className="mt-1 text-lg font-semibold">{loadingDetails ? 'Loading report…' : `Report #${selectedReport.id}`}</h2>
            </div>
            <button type="button" onClick={() => setSelectedReport(null)} aria-label="Close report details" className="rounded-lg border border-white/10 p-2 text-gray-400 hover:text-white">
              <X size={17} />
            </button>
          </div>
          {selectedReport && (
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Complete description</h3>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-gray-300">{selectedReport.description}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Category and submitted date</h3>
                <p className="mt-2 text-sm text-gray-300">{selectedReport.category}</p>
                <p className="mt-1 text-sm text-gray-400">{displayDate(selectedReport.created_at)}</p>
                <p className="mt-1 text-xs text-gray-500">User ID: {selectedReport.user_id}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Suspicious URL</h3>
                {selectedReport.suspicious_url ? (
                  <>
                    <p className="mt-2 break-all font-mono text-sm text-lime-200">{selectedReport.suspicious_url}</p>
                    <p className="mt-1 text-xs text-amber-200">Untrusted URL - do not open it on this device.</p>
                  </>
                ) : <p className="mt-2 text-sm text-gray-500">Not provided</p>}
              </div>
              <div className="sm:col-span-2 rounded-xl border border-white/5 bg-[#080d0b] p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Incident details</h3>
                <p className="mt-2 text-sm text-gray-300">Incident date: {selectedReport.incident_date || 'Not provided'}</p>
                <p className="mt-1 text-sm text-gray-300">
                  Reported financial loss: {selectedReport.financial_loss === null ? 'Not provided' : selectedReport.financial_loss}
                </p>
                <p className="mt-1 text-sm text-gray-300">
                  Status: {reportStatuses.find(({ value }) => value === selectedReport.status)?.label || selectedReport.status}
                </p>
              </div>
            </div>
          )}
        </section>
      )}
    </AppPage>
  )
}
