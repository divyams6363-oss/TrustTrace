
import {
  ShieldCheck,
  ScanSearch,
  AlertTriangle,
  CheckCircle,
  Activity,
  ArrowUpRight,
  Clock,
  BookOpen,
  Brain,
  FileWarning
} from 'lucide-react'
import { useEffect, useState } from 'react'

import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { getScanHistory, getSessionToken } from '../services/api'

const stats = [
  {
    title: 'Total Scans',
    value: '128',
    description: 'Messages and links checked',
    icon: ScanSearch
  },
  {
    title: 'Threats Detected',
    value: '24',
    description: 'Suspicious items identified',
    icon: AlertTriangle
  },
  {
    title: 'Safe Results',
    value: '104',
    description: 'Items marked as low risk',
    icon: CheckCircle
  },
  {
    title: 'Protection Status',
    value: 'Local',
    description: 'Rule-based analysis enabled',
    icon: ShieldCheck
  }
]

const activities = [
  {
    name: 'Suspicious SMS Message',
    type: 'Message Scan',
    date: 'Today',
    status: 'High Risk'
  },
  {
    name: 'Shopping Website Link',
    type: 'URL Scan',
    date: 'Yesterday',
    status: 'Safe'
  },
  {
    name: 'Unknown Email',
    type: 'Email Scan',
    date: 'Yesterday',
    status: 'Medium Risk'
  }
]

export default function Dashboard() {
  const [displayStats, setDisplayStats] = useState(stats)
  const [displayActivities, setDisplayActivities] = useState(activities)

  useEffect(() => {
    if (!getSessionToken()) return
    getScanHistory()
      .then((scanResponse) => {
        const scans = scanResponse?.data?.history || []
        const threats = scans.filter((scan) => /high|medium|suspicious|scam/i.test(scan.verdict || '')).length
        setDisplayStats([
          { ...stats[0], value: String(scans.length) },
          { ...stats[1], value: String(threats) },
          { ...stats[2], value: String(scans.length - threats) },
          { ...stats[3], value: 'Active', description: 'Local account connected' },
        ])
        if (scans.length) {
          setDisplayActivities(scans.slice(0, 3).map((scan) => ({
            name: scan.submitted_content?.slice(0, 52) || 'Scanned content',
            type: 'Stored scan',
            date: new Date(scan.created_at).toLocaleDateString(),
            status: /high/i.test(scan.verdict || '') ? 'High Risk' : /medium|suspicious/i.test(scan.verdict || '') ? 'Medium Risk' : 'Safe',
          })))
        }
      })
      .catch(() => {})
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-[#080d0b] text-white lg:flex-row">

      <Sidebar />

      <main className="min-w-0 flex-1 p-5 sm:p-8">

        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-lime-400">OVERVIEW</p>
            <h1 className="mt-2 text-3xl font-bold">Dashboard</h1>
            <p className="mt-2 text-sm text-gray-400">
              Explore the safety tools and lessons below.
            </p>
          </div>

          <Link
            to="/profile"
            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 hover:border-lime-400 hover:text-lime-400"
          >
            My Profile
          </Link>
        </header>

        {/* Welcome Banner */}
        <section className="mb-8 flex flex-col justify-between gap-5 rounded-2xl border border-lime-400/20 bg-gradient-to-r from-lime-400/10 to-[#0d1511] p-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold">
              Your Digital Safety Starts Here.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-400">
              Prepare suspicious messages and website links for future
              checks, learn warning signs, and stay one step ahead.
            </p>
            <Link
              to="/detector"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-lime-400 px-5 py-3 text-sm font-semibold text-black hover:bg-lime-300"
            >
              <ScanSearch size={18} />
              Scan Now
            </Link>
          </div>

          <ShieldCheck className="hidden h-24 w-24 text-lime-400/70 md:block" />
        </section>

        {/* Statistics */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Activity overview</h2>
            <span className="text-xs text-gray-500">Account data when signed in</span>
          </div>
          <p className="mb-4 rounded-lg border border-amber-400/15 bg-amber-400/5 px-4 py-3 text-xs leading-5 text-amber-100/80">
            Scan totals and recent activity come from your saved TrustTrace history. Sign in to connect your account.
          </p>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {displayStats.map((stat) => {
              const Icon = stat.icon

              return (
                <div
                  key={stat.title}
                  className="rounded-xl border border-white/10 bg-[#0d1511] p-5 transition hover:border-lime-400/30"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400">{stat.title}</p>
                    <Icon className="h-5 w-5 text-lime-400" />
                  </div>

                  <h3 className="mt-4 text-3xl font-bold">{stat.value}</h3>

                  <p className="mt-2 text-xs text-gray-500">
                    {stat.description}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        {/* Main Content */}
        <div className="mt-8 grid gap-6 xl:grid-cols-3">

          {/* Recent Activity */}
          <section className="rounded-xl border border-white/10 bg-[#0d1511] p-5 xl:col-span-2">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Recent Activity</h2>
                <p className="mt-1 text-xs text-gray-500">
                  Illustrative entries · not actual scans
                </p>
              </div>
              <Activity className="text-lime-400" />
            </div>

            <div className="space-y-4">
              {displayActivities.map((item) => (
                <div
                  key={item.name}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-lime-400/10 p-3">
                      <FileWarning className="h-5 w-5 text-lime-400" />
                    </div>

                    <div>
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.type} · {item.date}
                      </p>
                    </div>
                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs ${
                    item.status === 'Safe'
                      ? 'bg-lime-400/10 text-lime-400'
                      : item.status === 'High Risk'
                        ? 'bg-red-400/10 text-red-400'
                        : 'bg-yellow-400/10 text-yellow-400'
                  }`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Quick Actions */}
          <section className="rounded-xl border border-white/10 bg-[#0d1511] p-5">
            <h2 className="mb-5 text-lg font-semibold">Quick Actions</h2>

            <div className="space-y-3">
              <Link
                to="/detector"
                className="flex items-center justify-between rounded-lg border border-white/10 p-4 hover:border-lime-400/40 hover:bg-lime-400/5"
              >
                <div className="flex items-center gap-3">
                  <ScanSearch className="text-lime-400" />
                  <span className="text-sm">Scam Detector</span>
                </div>
                <ArrowUpRight size={17} className="text-gray-500" />
              </Link>

              <Link
                to="/learning"
                className="flex items-center justify-between rounded-lg border border-white/10 p-4 hover:border-lime-400/40 hover:bg-lime-400/5"
              >
                <div className="flex items-center gap-3">
                  <BookOpen className="text-lime-400" />
                  <span className="text-sm">Learning Hub</span>
                </div>
                <ArrowUpRight size={17} className="text-gray-500" />
              </Link>

              <Link
                to="/quiz"
                className="flex items-center justify-between rounded-lg border border-white/10 p-4 hover:border-lime-400/40 hover:bg-lime-400/5"
              >
                <div className="flex items-center gap-3">
                  <Brain className="text-lime-400" />
                  <span className="text-sm">Take a Quiz</span>
                </div>
                <ArrowUpRight size={17} className="text-gray-500" />
              </Link>

              <Link
                to="/report-scam"
                className="flex items-center justify-between rounded-lg border border-white/10 p-4 hover:border-lime-400/40 hover:bg-lime-400/5"
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="text-lime-400" />
                  <span className="text-sm">Report a Scam</span>
                </div>
                <ArrowUpRight size={17} className="text-gray-500" />
              </Link>
            </div>
          </section>
        </div>

        {/* Safety Tip */}
        <section className="mt-8 rounded-xl border border-lime-400/20 bg-lime-400/5 p-5">
          <div className="flex items-start gap-3">
            <Clock className="mt-1 text-lime-400" />
            <div>
              <h2 className="font-semibold text-lime-400">
                Cyber Safety Tip
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-400">
                Never share OTPs, passwords or banking details with
                unknown callers or suspicious websites. Always verify
                before you trust.
              </p>
            </div>
          </div>
        </section>

      </main>
    </div>
  )
}
