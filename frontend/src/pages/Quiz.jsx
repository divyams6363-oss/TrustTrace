import { useState } from 'react'
import { AlertCircle, ArrowLeft, ArrowRight, Brain, CheckCircle2, RotateCcw, ShieldCheck, XCircle } from 'lucide-react'
import AppPage from '../components/AppPage'
import quizQuestions from '../data/quizQuestions'
import { getSessionToken, saveQuizResult } from '../services/api'

export default function Quiz() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const question = quizQuestions[currentIndex]
  const answeredCount = Object.keys(answers).length
  const score = quizQuestions.reduce(
    (total, item) => total + (answers[item.id] === item.answer ? 1 : 0),
    0
  )
  const progress = Math.round((answeredCount / quizQuestions.length) * 100)

  const resetQuiz = () => {
    setCurrentIndex(0)
    setAnswers({})
    setSubmitted(false)
    setError('')
  }

  const submitQuiz = () => {
    if (answeredCount !== quizQuestions.length) {
      setError(`Answer all ${quizQuestions.length} questions before submitting. ${quizQuestions.length - answeredCount} remaining.`)
      return
    }
    setError('')
    setSubmitted(true)
    if (getSessionToken()) {
      saveQuizResult({
        category: 'General Cyber Safety',
        score,
        total: quizQuestions.length,
        answers,
      }).catch(() => {})
    }
  }

  return (
    <AppPage
      eyebrow="Practice what you know"
      title="Cyber Safety Quiz"
      description="Try these locally stored questions on phishing, payments, OTPs, job offers and account security. Your score is not saved."
    >
      <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-lime-400/20 bg-lime-400/5 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-lime-400/10 p-3 text-lime-400"><Brain size={23} /></div>
          <div>
            <h2 className="font-semibold">Knowledge check</h2>
            <p className="mt-1 text-sm text-gray-400">{quizQuestions.length} questions · No timer</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium">{answeredCount} / {quizQuestions.length} answered</p>
          <p className="mt-1 text-xs text-gray-500">Leaving this page resets your answers</p>
        </div>
      </section>

      <div
        className="mb-6 h-2 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-label="Quiz answer progress"
        aria-valuemin={0}
        aria-valuemax={quizQuestions.length}
        aria-valuenow={answeredCount}
      >
        <div className="h-full rounded-full bg-lime-400 transition-[width]" style={{ width: `${progress}%` }} />
      </div>

      {!submitted && (
        <nav aria-label="Quiz question navigation" className="mb-6 flex flex-wrap gap-2">
          {quizQuestions.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setCurrentIndex(index)
                setError('')
              }}
              aria-current={currentIndex === index ? 'step' : undefined}
              aria-label={`Go to question ${index + 1}${answers[item.id] !== undefined ? ', answered' : ', unanswered'}`}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-medium ${
                currentIndex === index
                  ? 'border-lime-400 bg-lime-400/10 text-lime-300'
                  : answers[item.id] !== undefined
                    ? 'border-lime-400/20 text-lime-300'
                    : 'border-white/10 text-gray-500 hover:border-white/30'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </nav>
      )}

      {submitted ? (
        <section className="rounded-2xl border border-white/10 bg-[#101914] p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="text-sm font-medium text-lime-400">Quiz complete</p>
              <h2 className="mt-2 text-3xl font-bold">{score} <span className="text-lg font-normal text-gray-400">/ {quizQuestions.length} correct</span></h2>
              <p className="mt-2 text-sm text-gray-400">Review the explanations below to reinforce safe habits.</p>
            </div>
            <button type="button" onClick={resetQuiz} className="inline-flex items-center gap-2 rounded-lg bg-lime-400 px-4 py-2.5 text-sm font-semibold text-black hover:bg-lime-300">
              <RotateCcw size={17} /> Retake quiz
            </button>
          </div>
          <div className="mt-6 space-y-4">
            {quizQuestions.map((item, index) => {
              const isCorrect = answers[item.id] === item.answer
              return (
                <article key={item.id} className="rounded-xl border border-white/10 bg-[#080d0b] p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    {isCorrect
                      ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-lime-400" />
                      : <XCircle size={20} className="mt-0.5 shrink-0 text-red-300" />}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-500">Question {index + 1} · {item.topic}</p>
                      <h3 className="mt-1 font-medium leading-6">{item.question}</h3>
                      <p className="mt-3 text-sm text-gray-400">
                        Your answer: <span className={isCorrect ? 'text-lime-300' : 'text-red-200'}>{item.options[answers[item.id]]}</span>
                      </p>
                      {!isCorrect && <p className="mt-1 text-sm text-gray-400">Correct answer: <span className="text-lime-300">{item.options[item.answer]}</span></p>}
                      <p className="mt-3 text-sm leading-6 text-gray-400">{item.explanation}</p>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-white/10 bg-[#101914] p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-lime-400">{question.topic}</p>
            <p className="text-sm text-gray-500">Question {currentIndex + 1} of {quizQuestions.length}</p>
          </div>
          <h2 className="mt-4 max-w-3xl text-xl font-semibold leading-8 sm:text-2xl">{question.question}</h2>
          <fieldset className="mt-6 space-y-3">
            <legend className="sr-only">Choose one answer</legend>
            {question.options.map((option, optionIndex) => {
              const isSelected = answers[question.id] === optionIndex
              return (
                <label key={option} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm leading-6 transition ${
                  isSelected ? 'border-lime-400/60 bg-lime-400/5 text-white' : 'border-white/10 text-gray-300 hover:border-white/30'
                }`}>
                  <input
                    type="radio"
                    name={question.id}
                    value={optionIndex}
                    checked={isSelected}
                    onChange={() => {
                      setAnswers((current) => ({ ...current, [question.id]: optionIndex }))
                      setError('')
                    }}
                    className="mt-1 accent-lime-400"
                  />
                  <span>{option}</span>
                </label>
              )
            })}
          </fieldset>

          {error && (
            <div role="alert" className="mt-5 flex items-start gap-2 rounded-lg border border-amber-400/20 bg-amber-400/5 p-3 text-sm text-amber-200">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />{error}
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((index) => index - 1)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm text-gray-300 hover:border-white/40 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft size={16} /> Previous
            </button>
            {currentIndex < quizQuestions.length - 1 ? (
              <button type="button" onClick={() => setCurrentIndex((index) => index + 1)} className="inline-flex items-center gap-2 rounded-lg border border-lime-400/30 px-4 py-2.5 text-sm font-medium text-lime-300 hover:bg-lime-400/5">
                Next <ArrowRight size={16} />
              </button>
            ) : (
              <button type="button" onClick={submitQuiz} className="inline-flex items-center gap-2 rounded-lg bg-lime-400 px-5 py-2.5 text-sm font-semibold text-black hover:bg-lime-300">
                <ShieldCheck size={17} /> Submit quiz
              </button>
            )}
          </div>
        </section>
      )}
    </AppPage>
  )
}
