import { useEffect, useState } from 'react'
import { ArrowRight, FileWarning, RefreshCw, ShieldCheck, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import AppPage from '../components/AppPage'
import { getAdminSummary, getSessionToken } from '../services/api'

const reportStatuses = [
  { value: 'pending', label: 'Pending', styles: 'border-amber-400/20 bg-amber-400/5 text-amber-200' },
  { value: 'under_review', label: 'Under Review', styles: 'border-sky-400/20 bg-sky-400/5 text-sky-200' },
  { value: 'resolved', label: 'Resolved', styles: 'border-lime-400/20 bg-lime-400/5 text-lime-200' },
  { value: 'rejected', label: 'Rejected', styles: 'border-red-400/20 bg-red-400/5 text-red-200' },
]

export default function AdminDashboard() {
  const hasSession = Boolean(getSessionToken())
  const [summary, setSummary] = useState(null)
  const [loadedKey, setLoadedKey] = useState(null)
  const [error, setError] = useState(() => (
    hasSession ? '' : 'Sign in with the administrator account to view dashboard statistics.'
  ))
  const [refreshKey, setRefreshKey] = useState(0)
  const loading = hasSession && loadedKey !== refreshKey

  useEffect(() => {
    if (!hasSession) return undefined

    let active = true
    getAdminSummary()
      .then((response) => {
        if (!active) return
        setSummary(response?.data?.summary ?? null)
        setError('')
      })
      .catch((requestError) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Dashboard statistics could not be loaded.')
      })
      .finally(() => {
        if (active) setLoadedKey(refreshKey)
      })

    return () => {
      active = false
    }
  }, [hasSession, refreshKey])

  return (
    <AppPage
      eyebrow="Administration"
      title="Admin Dashboard"
      description="Live account, analysis, and scam-report totals from the TrustTrace SQLite database."
    >
      <div className="mb-5 flex justify-end">
        <button
          type="button"
          onClick={() => setRefreshKey((current) => current + 1)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm text-gray-300 hover:border-lime-400/50 hover:text-white disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {!summary ? (
        <p role={error ? 'alert' : 'status'} className={`rounded-xl border bg-[#101914] p-8 text-center text-sm ${error ? 'border-red-400/20 text-red-200' : 'border-white/10 text-gray-400'}`}>
          {loading ? 'Loading dashboard statistics...' : 'Dashboard statistics are unavailable. Use Refresh to try again.'}
        </p>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Link
              to="/admin/users"
              className="group rounded-2xl border border-white/10 bg-[#101914] p-5 transition hover:border-lime-400/40 hover:shadow-lg hover:shadow-lime-400/5"
            >
              <Users className="text-lime-400" size={22} />
              <p className="mt-4 text-sm text-gray-400">Registered users</p>
              <div className="mt-1 flex items-end justify-between">
                <p className="text-3xl font-bold">{summary?.users ?? '—'}</p>
                <span className="inline-flex items-center gap-1 text-xs text-lime-300">
                  Manage users <ArrowRight size={14} className="transition group-hover:translate-x-1" />
                </span>
              </div>
            </Link>

            <div className="rounded-2xl border border-white/10 bg-[#101914] p-5">
              <ShieldCheck className="text-lime-400" size={22} />
              <p className="mt-4 text-sm text-gray-400">Total analyses</p>
              <p className="mt-1 text-3xl font-bold">{summary?.analyses ?? '—'}</p>
            </div>

            <Link
              to="/admin/reports"
              className="group rounded-2xl border border-white/10 bg-[#101914] p-5 transition hover:border-lime-400/40 hover:shadow-lg hover:shadow-lime-400/5"
            >
              <FileWarning className="text-lime-400" size={22} />
              <p className="mt-4 text-sm text-gray-400">Scam reports</p>
              <div className="mt-1 flex items-end justify-between">
                <p className="text-3xl font-bold">{summary?.reports ?? '—'}</p>
                <span className="inline-flex items-center gap-1 text-xs text-lime-300">
                  Manage reports <ArrowRight size={14} className="transition group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </div>

          <section className="mt-8 rounded-2xl border border-white/10 bg-[#101914] p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Report status overview</h2>
            <p className="mt-1 text-sm text-gray-500">Select a status to open its matching reports.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {reportStatuses.map(({ value, label, styles }) => (
                <Link
                  key={value}
                  to={`/admin/reports?status=${value}`}
                  className={`rounded-xl border p-4 transition hover:border-lime-400/50 ${styles}`}
                >
                  <p className="text-sm">{label}</p>
                  <p className="mt-2 text-2xl font-bold">
                    {summary?.report_status_counts?.[value] ?? (loading ? '…' : 0)}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </AppPage>
  )
}
