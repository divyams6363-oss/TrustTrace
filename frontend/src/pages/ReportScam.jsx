import { useState } from 'react'
import { AlertCircle, CheckCircle2, FileText, Info, LoaderCircle, ShieldAlert, Upload, X } from 'lucide-react'
import AppPage from '../components/AppPage'
import { submitScamReport } from '../services/api'

const categories = [
  'Phishing or suspicious message',
  'Payment or UPI scam',
  'Fake shopping website',
  'Job or employment scam',
  'Impersonation or social engineering',
  'Investment or financial scam',
  'Other'
]

const initialForm = {
  category: '',
  description: '',
  suspiciousContact: '',
  incidentDate: '',
  financialLoss: ''
}

function localDateString() {
  const date = new Date()
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 10)
}

function isValidSuspiciousContact(value) {
  if (!value.trim()) return true
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value)
      return Boolean(url.hostname.includes('.'))
    } catch {
      return false
    }
  }
  if (value.includes('@')) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  const digits = value.replace(/\D/g, '')
  return digits.length >= 7 && digits.length <= 15 && /^[+\d().\s-]+$/.test(value)
}

export default function ReportScam() {
  const [form, setForm] = useState(initialForm)
  const [evidence, setEvidence] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [response, setResponse] = useState(null)

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
    setResponse(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setResponse(null)

    if (form.description.trim().length < 20) {
      setError('Please describe the incident in at least 20 characters.')
      return
    }
    if (!isValidSuspiciousContact(form.suspiciousContact)) {
      setError('Enter a valid website address, email address or phone number, or leave this optional field blank.')
      return
    }
    if (form.incidentDate > localDateString()) {
      setError('The incident date cannot be in the future.')
      return
    }
    if (form.financialLoss !== '' && Number(form.financialLoss) < 0) {
      setError('Financial loss cannot be a negative amount.')
      return
    }
    if (evidence && evidence.size > 10 * 1024 * 1024) {
      setError('The evidence file must be 10 MB or smaller.')
      return
    }

    setIsLoading(true)
    try {
      const result = await submitScamReport({
        ...form,
        description: form.description.trim(),
        suspiciousContact: form.suspiciousContact.trim()
      }, evidence)
      setResponse({
        kind: 'success',
        referenceId: result && typeof result === 'object' && typeof result.referenceId === 'string'
          ? result.referenceId
          : null
      })
      setForm(initialForm)
      setEvidence(null)
      event.target.reset()
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? `${requestError.message} Your report has not been confirmed as submitted or stored.`
          : 'The report could not be submitted. It has not been confirmed as stored.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AppPage
      eyebrow="Community safety"
      title="Report a Scam"
      description="Share details of a suspected scam. Reporting is not active until a real reporting service is connected."
    >
      <div role="status" className="mb-6 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm leading-6 text-amber-100">
        <Info size={20} className="mt-0.5 shrink-0 text-amber-300" />
        <p><strong>Demo mode:</strong> this form will not store or send your report until the reporting API is configured. Do not include passwords, OTPs, PINs, banking credentials or other sensitive personal information.</p>
      </div>

      {response?.kind === 'success' && (
        <div role="status" className="mb-6 flex items-start gap-3 rounded-xl border border-lime-400/20 bg-lime-400/5 p-4 text-sm leading-6 text-lime-100">
          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-lime-400" />
          <div>
            <p className="font-semibold">The connected service accepted your report.</p>
            {response.referenceId && <p className="mt-1">Reference ID: <span className="font-mono">{response.referenceId}</span></p>}
            {!response.referenceId && <p className="mt-1">The service did not return a reference ID.</p>}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-2xl border border-white/10 bg-[#101914] p-5 sm:p-8">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="report-category" className="mb-2 block text-sm font-medium text-gray-200">Scam category <span className="text-red-300">*</span></label>
            <select
              id="report-category"
              name="category"
              required
              value={form.category}
              onChange={updateField}
              className="w-full rounded-lg border border-white/10 bg-[#080d0b] px-4 py-3 text-sm text-white outline-none focus:border-lime-400"
            >
              <option value="" disabled>Select the closest category</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="report-description" className="mb-2 block text-sm font-medium text-gray-200">What happened? <span className="text-red-300">*</span></label>
            <textarea
              id="report-description"
              name="description"
              required
              minLength={20}
              maxLength={5000}
              rows={6}
              value={form.description}
              onChange={updateField}
              placeholder="Describe how you encountered the suspected scam and what happened. Leave out secrets and sensitive account details."
              className="w-full resize-y rounded-lg border border-white/10 bg-[#080d0b] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-gray-600 focus:border-lime-400"
            />
            <p className="mt-1 text-right text-xs text-gray-500" aria-live="polite">{form.description.length}/5000</p>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="report-contact" className="mb-2 block text-sm font-medium text-gray-200">Suspicious website, phone number or email <span className="text-gray-500">(optional)</span></label>
            <input
              id="report-contact"
              name="suspiciousContact"
              type="text"
              value={form.suspiciousContact}
              onChange={updateField}
              maxLength={500}
              placeholder="https://example.com, +1 555 0100 or contact@example.com"
              className="w-full rounded-lg border border-white/10 bg-[#080d0b] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-lime-400"
            />
            <p className="mt-1 text-xs text-gray-500">Enter only the suspicious contact detail, not your personal credentials.</p>
          </div>

          <div>
            <label htmlFor="report-date" className="mb-2 block text-sm font-medium text-gray-200">Incident date <span className="text-red-300">*</span></label>
            <input
              id="report-date"
              name="incidentDate"
              type="date"
              required
              max={localDateString()}
              value={form.incidentDate}
              onChange={updateField}
              className="w-full rounded-lg border border-white/10 bg-[#080d0b] px-4 py-3 text-sm text-white outline-none focus:border-lime-400"
            />
          </div>

          <div>
            <label htmlFor="report-loss" className="mb-2 block text-sm font-medium text-gray-200">Financial loss <span className="text-gray-500">(optional)</span></label>
            <input
              id="report-loss"
              name="financialLoss"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={form.financialLoss}
              onChange={updateField}
              placeholder="Amount (currency not specified)"
              className="w-full rounded-lg border border-white/10 bg-[#080d0b] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-lime-400"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="report-evidence" className="mb-2 block text-sm font-medium text-gray-200">Evidence attachment <span className="text-gray-500">(optional, max 10 MB)</span></label>
            <div className="rounded-xl border border-dashed border-white/15 bg-[#080d0b] p-4">
              <label htmlFor="report-evidence" className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-300 hover:border-lime-400/50 hover:text-white">
                <Upload size={17} /> Choose a file
              </label>
              <input
                id="report-evidence"
                type="file"
                accept="image/*,.pdf,.txt"
                onChange={(event) => {
                  setEvidence(event.target.files?.[0] ?? null)
                  setError('')
                  setResponse(null)
                }}
                className="sr-only"
              />
              {evidence && (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-white/5 px-3 py-2 text-sm text-gray-400">
                  <span className="flex min-w-0 items-center gap-2 truncate"><FileText size={16} className="shrink-0" />{evidence.name}</span>
                  <button type="button" onClick={() => setEvidence(null)} aria-label="Remove evidence file" className="shrink-0 text-gray-500 hover:text-white"><X size={17} /></button>
                </div>
              )}
              <p className="mt-2 text-xs leading-5 text-gray-500">Avoid uploading files containing passwords, payment credentials, private identity documents or unrelated personal information. Nothing is uploaded unless the reporting service is configured.</p>
            </div>
          </div>
        </div>

        {error && (
          <div role="alert" className="mt-6 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm leading-6 text-red-200">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />{error}
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
          <button type="submit" disabled={isLoading} className="inline-flex items-center gap-2 rounded-lg bg-lime-400 px-5 py-3 text-sm font-semibold text-black hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-60">
            {isLoading ? <LoaderCircle size={18} className="animate-spin" /> : <ShieldAlert size={18} />}
            {isLoading ? 'Submitting…' : 'Submit report'}
          </button>
          <p className="text-xs leading-5 text-gray-500">Required fields are marked with an asterisk.</p>
        </div>
      </form>
    </AppPage>
  )
}
