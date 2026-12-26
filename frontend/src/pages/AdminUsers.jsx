import { useEffect, useState } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, Eye, RefreshCw, Search, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import AppPage from '../components/AppPage'
import { getAdminUser, getAdminUsers, getSessionToken } from '../services/api'

const PAGE_SIZE = 25

function displayDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Unknown' : date.toLocaleString()
}

export default function AdminUsers() {
  const hasSession = Boolean(getSessionToken())
  const [filters, setFilters] = useState({ search: '', status: 'all' })
  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, pages: 0 })
  const [page, setPage] = useState(1)
  const [loadedKey, setLoadedKey] = useState(null)
  const [error, setError] = useState(() => (
    hasSession ? '' : 'Sign in with the administrator account to view registered users.'
  ))
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedUser, setSelectedUser] = useState(null)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const requestKey = JSON.stringify([filters, page, refreshKey])
  const loading = hasSession && loadedKey !== requestKey

  useEffect(() => {
    if (!hasSession) return undefined

    let active = true
    getAdminUsers({ ...filters, page, limit: PAGE_SIZE })
      .then((response) => {
        if (!active) return
        setUsers(response?.data?.users || [])
        setPagination(response?.data?.pagination || { page, limit: PAGE_SIZE, total: 0, pages: 0 })
        setError('')
      })
      .catch((requestError) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Registered users could not be loaded.')
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [filters, hasSession, page, refreshKey, requestKey])

  const changeFilter = (key, value) => {
    setPage(1)
    setFilters((current) => ({ ...current, [key]: value }))
  }

  const openDetails = async (userId) => {
    setSelectedUser(null)
    setLoadingDetails(true)
    setError('')
    try {
      const response = await getAdminUser(userId)
      setSelectedUser(response?.data ?? null)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'User details could not be loaded.')
    } finally {
      setLoadingDetails(false)
    }
  }

  const firstRecord = pagination.total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const lastRecord = Math.min(page * PAGE_SIZE, pagination.total)

  return (
    <AppPage
      eyebrow="Administration"
      title="User Management"
      description="Registered accounts and account-related statistics from SQLite. Passwords, hashes, and session tokens are never returned."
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
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh users
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-white/10 bg-[#101914] p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Registered users</h2>
            <p className="mt-1 text-sm text-gray-500">{pagination.total} account{pagination.total === 1 ? '' : 's'} in SQLite</p>
          </div>
          <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-[minmax(240px,1fr)_160px]">
            <label className="relative">
              <span className="sr-only">Search users by name or email</span>
              <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                value={filters.search}
                onChange={(event) => changeFilter('search', event.target.value)}
                maxLength={200}
                placeholder="Search name or email"
                className="w-full rounded-lg border border-white/10 bg-[#080d0b] py-2.5 pl-10 pr-3 text-sm text-white outline-none focus:border-lime-400"
              />
            </label>
            <label>
              <span className="sr-only">Filter users by status</span>
              <select
                value={filters.status}
                onChange={(event) => changeFilter('status', event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#080d0b] px-3 py-2.5 text-sm text-white outline-none focus:border-lime-400"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-gray-500">
                <th className="px-3 py-3 font-medium">User ID</th>
                <th className="px-3 py-3 font-medium">Full name</th>
                <th className="px-3 py-3 font-medium">Email address</th>
                <th className="px-3 py-3 font-medium">Registered</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan="6" className="px-3 py-10 text-center text-gray-400">Loading users...</td></tr>
              ) : error && users.length === 0 ? (
                <tr><td colSpan="6" className="px-3 py-10 text-center text-red-200">Users could not be loaded.</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan="6" className="px-3 py-10 text-center text-gray-400">No registered users match these filters.</td></tr>
              ) : users.map((user) => (
                <tr key={user.id} className="text-gray-300 hover:bg-white/[0.02]">
                  <td className="px-3 py-3 font-mono text-xs text-gray-500">{user.id}</td>
                  <td className="px-3 py-3 font-medium text-white">{user.name || 'Name not provided'}</td>
                  <td className="px-3 py-3">{user.email}</td>
                  <td className="px-3 py-3 text-gray-400">{displayDate(user.created_at)}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded-full border px-2.5 py-1 text-xs ${user.status === 'active' ? 'border-lime-400/20 bg-lime-400/5 text-lime-200' : 'border-amber-400/20 bg-amber-400/5 text-amber-200'}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openDetails(user.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300 hover:border-lime-400/40 hover:text-lime-200"
                    >
                      <Eye size={14} /> View details
                    </button>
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

      {(loadingDetails || selectedUser) && (
        <section className="mt-6 rounded-2xl border border-lime-400/20 bg-[#101914] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-lime-400">Account details</p>
              <h2 className="mt-1 text-lg font-semibold">{loadingDetails ? 'Loading user...' : selectedUser.user.name || 'Name not provided'}</h2>
            </div>
            <button type="button" onClick={() => setSelectedUser(null)} aria-label="Close user details" className="rounded-lg border border-white/10 p-2 text-gray-400 hover:text-white">
              <X size={17} />
            </button>
          </div>
          {selectedUser && (
            <>
              <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  ['User ID', selectedUser.user.id],
                  ['Full name', selectedUser.user.name || 'Name not provided'],
                  ['Email address', selectedUser.user.email],
                  ['Registration date', displayDate(selectedUser.user.created_at)],
                  ['Account status', selectedUser.user.status],
                  ['Total analyses', selectedUser.user.analysis_count],
                  ['Scam reports submitted', selectedUser.user.report_count],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-white/5 bg-[#080d0b] p-3">
                    <dt className="text-xs text-gray-500">{label}</dt>
                    <dd className="mt-1 break-words text-sm text-gray-200">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6">
                <h3 className="text-sm font-semibold">Quiz scores</h3>
                {selectedUser.quiz_scores.length === 0 ? (
                  <p className="mt-2 text-sm text-gray-500">No quiz results recorded.</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {selectedUser.quiz_scores.map((result) => (
                      <li key={result.id} className="flex flex-wrap justify-between gap-2 rounded-lg border border-white/5 bg-[#080d0b] px-3 py-2 text-sm">
                        <span className="text-gray-300">{result.category || 'General'}</span>
                        <span className="text-lime-200">{result.score}/{result.total} · {displayDate(result.created_at)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </section>
      )}
    </AppPage>
  )
}
