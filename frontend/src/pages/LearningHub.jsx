import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  KeyRound,
  LockKeyhole,
  Mail,
  Search,
  ShieldCheck,
  ShoppingBag,
  Users,
  Wallet
} from 'lucide-react'
import AppPage from '../components/AppPage'
import learningLessons from '../data/learningLessons'
import { getLearningProgress, getSessionToken, saveLearningProgress } from '../services/api'

const iconByName = {
  mail: Mail,
  wallet: Wallet,
  shopping: ShoppingBag,
  briefcase: BriefcaseBusiness,
  key: KeyRound,
  users: Users,
  lock: LockKeyhole
}

export default function LearningHub() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All topics')
  const [selectedId, setSelectedId] = useState(null)
  const [completedIds, setCompletedIds] = useState([])

  useEffect(() => {
    if (!getSessionToken()) return
    getLearningProgress()
      .then((response) => {
        const entries = response?.data?.progress || []
        const completed = entries
          .filter((entry) => entry.completed)
          .map((entry) => entry.course_key)
        setCompletedIds(completed)
      })
      .catch(() => {})
  }, [])

  const categories = ['All topics', ...new Set(learningLessons.map((lesson) => lesson.category))]
  const selectedLesson = learningLessons.find((lesson) => lesson.id === selectedId)
  const visibleLessons = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()
    return learningLessons.filter((lesson) => {
      const matchesCategory = category === 'All topics' || lesson.category === category
      const searchableText = `${lesson.title} ${lesson.category} ${lesson.summary}`.toLowerCase()
      return matchesCategory && (!searchTerm || searchableText.includes(searchTerm))
    })
  }, [category, query])
  const progress = Math.round((completedIds.length / learningLessons.length) * 100)

  const toggleCompleted = (id) => {
    setCompletedIds((current) => {
      const next = current.includes(id)
        ? current.filter((lessonId) => lessonId !== id)
        : [...current, id]
      if (getSessionToken()) {
        saveLearningProgress({
          course_key: id,
          progress_percent: next.includes(id) ? 100 : 0,
          completed: next.includes(id),
        }).catch(() => {})
      }
      return next
    })
  }

  return (
    <AppPage
      eyebrow="Learn and stay safe"
      title="Learning Hub"
      description="Practical, original lessons for making safer choices online. Progress resets when you leave this page."
    >
      <section className="mb-7 rounded-2xl border border-lime-400/20 bg-lime-400/5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-lime-400/10 p-3 text-lime-400"><BookOpen size={22} /></div>
            <div>
              <h2 className="font-semibold">Your learning progress <span className="text-xs font-normal text-gray-500">(this page)</span></h2>
              <p className="mt-1 text-sm text-gray-400">{completedIds.length} of {learningLessons.length} lessons marked complete</p>
            </div>
          </div>
          <span className="text-2xl font-bold text-lime-300">{progress}%</span>
        </div>
        <div
          className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          aria-label="Learning progress on this page"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div className="h-full rounded-full bg-lime-400 transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      </section>

      {selectedLesson ? (
        <article className="rounded-2xl border border-white/10 bg-[#101914] p-5 sm:p-8">
          <button type="button" onClick={() => setSelectedId(null)} className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-lime-300">
            <ArrowLeft size={17} /> All lessons
          </button>
          <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-lime-400">{selectedLesson.category}</p>
              <h2 className="mt-2 text-2xl font-bold">{selectedLesson.title}</h2>
              <p className="mt-2 text-sm text-gray-400">{selectedLesson.summary}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-gray-400">
              <Clock3 size={14} /> {selectedLesson.readTime} read
            </span>
          </div>
          <div className="mt-7 space-y-6">
            {selectedLesson.sections.map((section) => (
              <section key={section.heading}>
                <h3 className="font-semibold text-white">{section.heading}</h3>
                <p className="mt-2 text-sm leading-7 text-gray-300">{section.body}</p>
              </section>
            ))}
          </div>
          <section className="mt-7 rounded-xl border border-lime-400/15 bg-lime-400/5 p-5">
            <h3 className="font-semibold text-lime-300">Key takeaways</h3>
            <ul className="mt-3 space-y-2">
              {selectedLesson.takeaways.map((takeaway) => (
                <li key={takeaway} className="flex gap-2 text-sm leading-6 text-gray-300">
                  <CheckCircle2 size={17} className="mt-1 shrink-0 text-lime-400" />{takeaway}
                </li>
              ))}
            </ul>
          </section>
          <button
            type="button"
            onClick={() => toggleCompleted(selectedLesson.id)}
            aria-pressed={completedIds.includes(selectedLesson.id)}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-lime-400 px-5 py-3 text-sm font-semibold text-black hover:bg-lime-300"
          >
            <CheckCircle2 size={17} />
            {completedIds.includes(selectedLesson.id) ? 'Mark as not complete' : 'Mark lesson complete'}
          </button>
        </article>
      ) : (
        <>
          <div className="mb-5">
            <label htmlFor="lesson-search" className="sr-only">Search lessons</label>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#101914] px-4 focus-within:border-lime-400/60">
              <Search size={19} className="shrink-0 text-gray-500" />
              <input
                id="lesson-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search lessons or topics"
                className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-gray-600"
              />
            </div>
          </div>
          <div aria-label="Learning categories" className="mb-6 flex gap-2 overflow-x-auto pb-2">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs transition ${
                  category === item
                    ? 'border-lime-400/50 bg-lime-400/10 text-lime-300'
                    : 'border-white/10 text-gray-400 hover:border-white/30 hover:text-white'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {visibleLessons.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {visibleLessons.map((lesson) => {
                const Icon = iconByName[lesson.icon] ?? ShieldCheck
                const isComplete = completedIds.includes(lesson.id)
                return (
                  <article key={lesson.id} className="flex flex-col rounded-2xl border border-white/10 bg-[#101914] p-5 transition hover:border-lime-400/30">
                    <div className="flex items-start justify-between gap-3">
                      <div className="rounded-xl bg-lime-400/10 p-3 text-lime-400"><Icon size={22} /></div>
                      {isComplete && <span className="inline-flex items-center gap-1 text-xs text-lime-300"><CheckCircle2 size={15} />Complete</span>}
                    </div>
                    <p className="mt-5 text-xs font-medium text-lime-400">{lesson.category}</p>
                    <h2 className="mt-2 text-lg font-semibold">{lesson.title}</h2>
                    <p className="mt-2 flex-1 text-sm leading-6 text-gray-400">{lesson.summary}</p>
                    <div className="mt-5 flex items-center justify-between border-t border-white/5 pt-4">
                      <span className="inline-flex items-center gap-1.5 text-xs text-gray-500"><Clock3 size={14} />{lesson.readTime}</span>
                      <button type="button" onClick={() => setSelectedId(lesson.id)} className="rounded-lg px-3 py-2 text-sm font-medium text-lime-300 hover:bg-lime-400/10">
                        Read lesson
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#101914] p-10 text-center">
              <Search className="mx-auto text-gray-500" size={27} />
              <h2 className="mt-4 font-semibold">No lessons match that search</h2>
              <p className="mt-2 text-sm text-gray-500">Try another phrase or choose a different category.</p>
            </div>
          )}
        </>
      )}
    </AppPage>
  )
}
