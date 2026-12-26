import { useEffect, useState } from 'react'
import { AlertCircle, Search, Trash2 } from 'lucide-react'
import AppPage from '../components/AppPage'
import { deleteAnalysis, getAnalyses, getSessionToken } from '../services/api'

export default function ScanHistory() {
  const [records, setRecords] = useState([])
  const [search, setSearch] = useState('')
  const [risk, setRisk] = useState('ALL')
  const [error, setError] = useState(() => getSessionToken() ? '' : 'Sign in to view your scan history.')
  const [loading, setLoading] = useState(() => Boolean(getSessionToken()))

  const load = () => {
    if (!getSessionToken()) {
      setError('Sign in to view your scan history.')
      setLoading(false)
      return
    }
    setLoading(true)
    getAnalyses({ search, risk })
      .then((response) => setRecords(response?.data?.analyses || []))
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : 'History could not be loaded.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (!getSessionToken()) return
    getAnalyses({ search: '', risk: 'ALL' })
      .then((response) => setRecords(response?.data?.analyses || []))
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : 'History could not be loaded.'))
      .finally(() => setLoading(false))
  }, [])

  const removeRecord = async (id) => {
    try {
      await deleteAnalysis(id)
      setRecords((current) => current.filter((record) => record.id !== id))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Record could not be deleted.')
    }
  }

  return (
    <AppPage eyebrow="Account" title="Scan History" description="Review and manage your saved TrustTrace analyses.">
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_180px]">
        <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#101914] px-4">
          <Search size={18} className="text-gray-500" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && load()} placeholder="Search submitted content" className="w-full bg-transparent py-3 text-sm outline-none" />
        </label>
        <select value={risk} onChange={(event) => { setRisk(event.target.value); setTimeout(load, 0) }} className="rounded-xl border border-white/10 bg-[#101914] px-4 py-3 text-sm">
          <option value="ALL">All risks</option>
          <option value="LOW">Low risk</option>
          <option value="MEDIUM">Medium risk</option>
          <option value="HIGH">High risk</option>
        </select>
      </div>
      {error && <div role="alert" className="mb-5 flex gap-2 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200"><AlertCircle size={18} />{error}</div>}
      {loading ? (
        <p className="rounded-xl border border-white/10 p-8 text-center text-sm text-gray-400">Loading scan history…</p>
      ) : records.length === 0 ? (
        <p className="rounded-xl border border-white/10 p-8 text-center text-sm text-gray-500">No matching analyses found.</p>
      ) : (
        <div className="space-y-3">
          {records.map((record) => (
            <article key={record.id} className="rounded-xl border border-white/10 bg-[#101914] p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-wider text-lime-400">{record.analysis_type}</p>
                  <p className="mt-2 max-w-3xl truncate text-sm text-gray-300">{record.submitted_content}</p>
                  <p className="mt-2 text-xs text-gray-500">{new Date(record.created_at).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs ${record.risk_level === 'HIGH' ? 'bg-red-400/10 text-red-300' : record.risk_level === 'MEDIUM' ? 'bg-amber-400/10 text-amber-300' : 'bg-lime-400/10 text-lime-300'}`}>
                    {record.risk_level} · {record.risk_score}
                  </span>
                  <button type="button" onClick={() => removeRecord(record.id)} aria-label="Delete analysis" className="rounded-lg border border-white/10 p-2 text-gray-500 hover:border-red-400/40 hover:text-red-300"><Trash2 size={17} /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </AppPage>
  )
}
