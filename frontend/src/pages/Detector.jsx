
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ShieldCheck,
  ScanSearch,
  Link,
  Mail,
  MessageSquare,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  LockKeyhole
} from 'lucide-react'
import Sidebar from '../components/Sidebar'

const scanTypes = [
  { id: 'message', label: 'Text Message', icon: MessageSquare },
  { id: 'url', label: 'Website URL', icon: Link },
  { id: 'email', label: 'Email Content', icon: Mail }
]

export default function Detector() {
  const [scanType, setScanType] = useState('message')
  const [content, setContent] = useState('')
  const [notice, setNotice] = useState('')
  const navigate = useNavigate()

  const handleScan = (e) => {
    e.preventDefault()

    if (!content.trim()) {
      setNotice('Please enter the content you want to check.')
      return
    }

    setNotice(
      'Demo mode: The detection backend is not connected yet. Your content has not been analysed. Actual scam detection will be available after backend integration.'
    )
  }

  const handleClear = () => {
    setContent('')
    setNotice('')
  }

  const placeholders = {
    message: 'Paste a suspicious SMS or message here...',
    url: 'Enter the suspicious website URL (https://example.com)...',
    email: 'Paste the suspicious email content here...'
  }

  return (
    <div className="flex min-h-screen bg-[#080d0b] text-white">
      <Sidebar />

      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-lime-400">
              TrustTrace / Security Centre
            </p>
            <h1 className="mt-2 text-3xl font-bold">
              Scam Detector
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Check suspicious messages, links and emails.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-lime-400/20 bg-lime-400/5 px-4 py-2">
            <span className="h-2 w-2 rounded-full bg-lime-400" />
            <span className="text-xs text-lime-300">
              Detection service pending
            </span>
          </div>
        </div>

        {/* Intro card */}
        <section className="mt-9 rounded-2xl border border-lime-400/20 bg-gradient-to-br from-lime-400/10 to-[#101914] p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-lime-400/10">
              <ShieldCheck size={34} className="text-lime-400" />
            </div>

            <div>
              <h2 className="text-xl font-semibold">
                Think before you trust.
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-400">
                Have you received an unexpected message, suspicious
                email or unfamiliar website link? Prepare it for a
                security check using the options below.
              </p>
            </div>
          </div>
        </section>

        {/* Scanner */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-[#101914] p-5 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-lime-400/10 p-3">
              <ScanSearch className="text-lime-400" size={24} />
            </div>
            <div>
              <h2 className="text-lg font-semibold">
                Start a Security Check
              </h2>
              <p className="text-sm text-gray-500">
                Select what you want to check.
              </p>
            </div>
          </div>

          {/* Scan type selection */}
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {scanTypes.map((type) => {
              const Icon = type.icon
              const selected = scanType === type.id

              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => {
                    setScanType(type.id)
                    setNotice('')
                  }}
                  className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                    selected
                      ? 'border-lime-400 bg-lime-400/10 text-lime-300'
                      : 'border-white/10 bg-[#080d0b] text-gray-400 hover:border-white/30'
                  }`}
                >
                  <Icon size={21} />
                  <span className="text-sm font-medium">
                    {type.label}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Input area */}
          <form onSubmit={handleScan} className="mt-8">
            <label className="mb-3 block text-sm font-medium text-gray-300">
              {scanType === 'url'
                ? 'Suspicious Website Address'
                : scanType === 'email'
                  ? 'Email Content'
                  : 'Suspicious Message'}
            </label>

            <textarea
              value={content}
              onChange={(e) => {
                setContent(e.target.value)
                setNotice('')
              }}
              placeholder={placeholders[scanType]}
              rows={8}
              maxLength={10000}
              className="w-full resize-y rounded-xl border border-white/10 bg-[#080d0b] p-4 text-sm leading-7 text-white outline-none placeholder:text-gray-600 focus:border-lime-400"
            />

            <div className="mt-2 flex justify-between text-xs text-gray-500">
              <span>Maximum 10,000 characters</span>
              <span>{content.length}/10000</span>
            </div>

            {notice && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm leading-6 text-amber-200"
              >
                <AlertCircle size={20} className="mt-0.5 shrink-0" />
                <p>{notice}</p>
              </div>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-lime-400 px-6 py-3 font-semibold text-black transition hover:bg-lime-300"
              >
                <ScanSearch size={19} />
                Check Content
                <ArrowRight size={17} />
              </button>

              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-6 py-3 text-sm text-gray-300 transition hover:border-white/40 hover:text-white"
              >
                <RotateCcw size={17} />
                Clear
              </button>
            </div>
          </form>
        </section>

        {/* Safety note */}
        <section className="mt-7 rounded-xl border border-white/10 bg-[#101914] p-5">
          <div className="flex items-start gap-3">
            <LockKeyhole className="mt-1 shrink-0 text-lime-400" size={20} />
            <div>
              <h3 className="font-semibold">
                Your Digital Safety Matters
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-400">
                Never share passwords, OTPs, banking PINs or confidential
                personal information. Avoid opening suspicious links
                while you are checking them.
              </p>
            </div>
          </div>
        </section>

        <p className="mt-8 text-center text-xs text-gray-600">
          TrustTrace · Awareness. Protection. Confidence.
        </p>

      </main>
    </div>
  )
}
