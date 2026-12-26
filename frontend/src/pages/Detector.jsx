import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Link as LinkIcon,
  LoaderCircle,
  LockKeyhole,
  Mail,
  MessageSquare,
  RotateCcw,
  ScanSearch,
  ShieldCheck
} from 'lucide-react'
import AppPage from '../components/AppPage'
import { requestDetection, recordScan, saveAnalysis, getSessionToken } from '../services/api'

const scanTypes = [
  { id: 'message', label: 'Text message', icon: MessageSquare },
  { id: 'url', label: 'Website URL', icon: LinkIcon },
  { id: 'email', label: 'Email content', icon: Mail }
]

const placeholders = {
  message: 'Paste a suspicious SMS or message here…',
  url: 'Enter the website address, including https://',
  email: 'Paste the suspicious email text here…'
}

export default function Detector({ initialType = 'message' }) {
  const [scanType, setScanType] = useState(initialType)
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const clearForm = () => {
    setContent('')
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const trimmedContent = content.trim()
    if (!trimmedContent) {
      setError('Enter the message, email or website address you want to check.')
      return
    }

    let submittedContent = trimmedContent
    if (scanType === 'url') {
      try {
        const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(trimmedContent)
        submittedContent = hasScheme ? trimmedContent : `https://${trimmedContent}`
        const url = new URL(submittedContent)
        if (!['http:', 'https:'].includes(url.protocol)) {
          throw new Error('Unsupported protocol')
        }
      } catch {
        setError('Enter a complete website address beginning with http:// or https://.')
        return
      }
    }

    setIsLoading(true)
    try {
      const result = await requestDetection({ type: scanType, content: submittedContent })
      let storageWarning = ''
      if (getSessionToken()) {
        try {
          await saveAnalysis({
            analysis_type: scanType === 'email' ? 'text' : scanType,
            submitted_content: submittedContent,
            risk_score: result.riskScore,
            risk_level: result.riskClassification,
            result,
          })
          await recordScan({
            submitted_content: submittedContent,
            result,
            verdict: result.riskClassification || 'unverified',
            confidence: typeof result.riskScore === 'number' ? result.riskScore / 100 : null,
          })
        } catch (storageError) {
          storageWarning = storageError instanceof Error
            ? `The scan could not be saved to all history views: ${storageError.message}`
            : 'The scan could not be saved to all history views. Check your connection and try again.'
        }
      } else {
        storageWarning = 'This scan was not saved. Sign in or create an account to keep it in your history.'
      }
      navigate('/analysis-result', {
        state: { result, submittedContent, scanType, storageWarning }
      })
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? `${requestError.message} No result was received; treat this content as unverified.`
          : 'The check could not be completed. No result was received; treat this content as unverified.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AppPage
      eyebrow="Security centre"
      title="Scam Detector"
      description="Prepare a suspicious message, website address or email for a local risk check."
    >
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm leading-6 text-amber-100" role="status">
        <AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-300" />
        <p><strong>Local analysis:</strong> content is checked by TrustTrace heuristics. Results are preliminary and should not be treated as proof of fraud.</p>
      </div>

      <section className="mb-6 rounded-2xl border border-lime-400/20 bg-gradient-to-br from-lime-400/10 to-[#101914] p-5 sm:p-7">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-lime-400/10 p-3 text-lime-400">
            <ShieldCheck size={26} />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Pause before you interact</h2>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-400">
              Do not open suspicious links or reply to unexpected messages. Remove private details before pasting content.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#101914] p-5 sm:p-7">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Choose what to check</h2>
          <p className="mt-1 text-sm text-gray-500">The selected type helps the future detection service interpret your submission.</p>
        </div>

        <div role="group" aria-label="Content type" className="grid gap-3 sm:grid-cols-3">
          {scanTypes.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={scanType === id}
              onClick={() => {
                setScanType(id)
                setError('')
              }}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-400 ${
                scanType === id
                  ? 'border-lime-400 bg-lime-400/10 text-lime-300'
                  : 'border-white/10 bg-[#080d0b] text-gray-400 hover:border-white/30 hover:text-white'
              }`}
            >
              <Icon size={20} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-7">
          <label htmlFor="scan-content" className="mb-2 block text-sm font-medium text-gray-200">
            {scanType === 'url' ? 'Website address' : scanType === 'email' ? 'Email content' : 'Message content'}
          </label>
          <textarea
            id="scan-content"
            value={content}
            onChange={(event) => {
              setContent(event.target.value)
              setError('')
            }}
            placeholder={placeholders[scanType]}
            rows={8}
            maxLength={10000}
            aria-required="true"
            aria-describedby="scan-help scan-count"
            className="w-full resize-y rounded-xl border border-white/10 bg-[#080d0b] p-4 text-sm leading-7 text-white outline-none placeholder:text-gray-600 focus:border-lime-400 focus:ring-1 focus:ring-lime-400"
          />
          <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-gray-500">
            <span id="scan-help">Maximum 10,000 characters. Avoid including personal or financial information.</span>
            <span id="scan-count" aria-live="polite">{content.length}/10000</span>
          </div>

          {error && (
            <div role="alert" className="mt-5 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm leading-6 text-red-200">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-lime-400 px-5 py-3 text-sm font-semibold text-black transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? <LoaderCircle size={18} className="animate-spin" /> : <ScanSearch size={18} />}
              {isLoading ? 'Checking…' : 'Check content'}
              {!isLoading && <ArrowRight size={17} />}
            </button>
            <button
              type="button"
              onClick={clearForm}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm text-gray-300 transition hover:border-white/40 hover:text-white disabled:opacity-50"
            >
              <RotateCcw size={17} />
              Clear
            </button>
          </div>
        </form>
      </section>

      <aside className="mt-6 flex items-start gap-3 rounded-xl border border-white/10 bg-[#101914] p-5">
        <LockKeyhole className="mt-0.5 shrink-0 text-lime-400" size={20} />
        <div>
          <h2 className="text-sm font-semibold">Protect your information</h2>
          <p className="mt-1 text-sm leading-6 text-gray-400">
            Never share passwords, one-time passcodes, payment PINs or banking credentials. A detector cannot guarantee a link or message is safe.
          </p>
        </div>
      </aside>
    </AppPage>
  )
}
