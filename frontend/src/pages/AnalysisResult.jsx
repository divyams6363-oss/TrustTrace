import { Link, useLocation } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CircleHelp,
  ExternalLink,
  ShieldCheck
} from 'lucide-react'
import AppPage from '../components/AppPage'

function isPresent(value) {
  return value !== undefined && value !== null && value !== ''
}

export default function AnalysisResult() {
  const { state } = useLocation()
  const result = state?.result
  const submittedContent = state?.submittedContent
  const hasResult = result && typeof result === 'object' && !Array.isArray(result)
  const classification = hasResult ? result.riskClassification : null
  const score = hasResult && Number.isFinite(result.riskScore) ? result.riskScore : null
  const explanation = hasResult ? result.explanation : null
  const indicators = hasResult && Array.isArray(result.suspiciousIndicators) ? result.suspiciousIndicators : []
  const recommendations = hasResult && Array.isArray(result.recommendations) ? result.recommendations : []

  return (
    <AppPage
      eyebrow="Security centre"
      title="Analysis result"
      description="Results are displayed only when provided by the configured detection service."
    >
      {hasResult ? (
        <div className="space-y-5">
          <section className="rounded-2xl border border-white/10 bg-[#101914] p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-lime-400/10 p-3 text-lime-400">
                  {isPresent(classification) ? <ShieldCheck size={25} /> : <CircleHelp size={25} />}
                </div>
                <div>
                  <p className="text-sm text-gray-400">Risk classification</p>
                  <h2 className="mt-1 text-2xl font-bold">
                    {isPresent(classification) ? String(classification) : 'Not provided'}
                  </h2>
                </div>
              </div>
              {score !== null && (
                <div className="rounded-xl border border-white/10 bg-[#080d0b] px-4 py-3">
                  <p className="text-xs text-gray-500">Risk score</p>
                  <p className="mt-1 text-xl font-semibold text-lime-300">{score}</p>
                </div>
              )}
            </div>
            {isPresent(explanation) && (
              <div className="mt-6 border-t border-white/10 pt-5">
                <h3 className="text-sm font-semibold">Explanation</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-300">{String(explanation)}</p>
              </div>
            )}
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-2xl border border-white/10 bg-[#101914] p-5">
              <div className="flex items-center gap-2">
                <AlertTriangle size={19} className="text-amber-300" />
                <h2 className="font-semibold">Suspicious indicators</h2>
              </div>
              {indicators.length ? (
                <ul className="mt-4 space-y-3">
                  {indicators.map((indicator, index) => (
                    <li key={`${String(indicator)}-${index}`} className="rounded-lg border border-white/5 bg-[#080d0b] p-3 text-sm leading-6 text-gray-300">
                      {typeof indicator === 'string' ? indicator : JSON.stringify(indicator)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-6 text-gray-500">The service did not provide any indicators.</p>
              )}
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#101914] p-5">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={19} className="text-lime-400" />
                <h2 className="font-semibold">Safety recommendations</h2>
              </div>
              {recommendations.length ? (
                <ul className="mt-4 space-y-3">
                  {recommendations.map((recommendation, index) => (
                    <li key={`${String(recommendation)}-${index}`} className="rounded-lg border border-white/5 bg-[#080d0b] p-3 text-sm leading-6 text-gray-300">
                      {typeof recommendation === 'string' ? recommendation : JSON.stringify(recommendation)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-6 text-gray-500">The service did not provide recommendations.</p>
              )}
            </section>
          </div>

          {typeof submittedContent === 'string' && (
            <details className="rounded-xl border border-white/10 bg-[#101914] p-5">
              <summary className="cursor-pointer text-sm font-medium text-gray-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-400">
                View the submitted content
              </summary>
              <pre className="mt-4 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-[#080d0b] p-4 font-sans text-sm leading-6 text-gray-400">{submittedContent}</pre>
            </details>
          )}
        </div>
      ) : (
        <section className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-[#101914] p-7 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-400/10 text-amber-300">
            <CircleHelp size={27} />
          </div>
          <h2 className="mt-5 text-xl font-semibold">No analysis result available</h2>
          <p className="mt-3 text-sm leading-6 text-gray-400">
            A result appears here only after a connected detection service returns one. No verdict has been generated for this page. Treat any suspicious content as unverified.
          </p>
          <Link to="/detector" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-lime-400 px-5 py-3 text-sm font-semibold text-black hover:bg-lime-300">
            <ExternalLink size={17} />
            Go to Scam Detector
          </Link>
        </section>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/detector" className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm text-gray-300 hover:border-lime-400/50 hover:text-white">
          <ArrowLeft size={17} />
          Scan another item
        </Link>
        <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm text-gray-300 hover:border-lime-400/50 hover:text-white">
          <ShieldCheck size={17} />
          Return to Dashboard
        </Link>
      </div>
    </AppPage>
  )
}
