
import { ShieldCheck, Search, GraduationCap, FileWarning, ArrowRight, LockKeyhole, ScanSearch } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

const features = [
  {
    icon: ScanSearch,
    title: 'Scam Detection',
    description: 'Prepare suspicious messages and links for a future detection service, and learn what warning signs to look for.',
  },
  {
    icon: GraduationCap,
    title: 'Learn & Stay Safe',
    description: 'Explore practical cybersecurity lessons and improve your digital awareness.',
  },
  {
    icon: FileWarning,
    title: 'Report Scams',
    description: 'Report suspicious activity and help build a safer digital community.',
  },
]

export default function Home() {
  return (
    <div id="home" className="min-h-screen bg-[#080d0b] text-white">
      <Navbar />

      <main>
        <section className="relative overflow-hidden px-6 py-24 md:py-32">
          <div className="pointer-events-none absolute left-1/2 top-10 h-80 w-80 -translate-x-1/2 rounded-full bg-lime-400/10 blur-[120px]" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-2">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-lime-400/20 bg-lime-400/10 px-4 py-2 text-sm text-lime-300">
                <ShieldCheck size={16} />
                Your digital safety companion
              </div>

              <h1 className="max-w-2xl text-5xl font-bold leading-tight tracking-tight md:text-7xl">
                Think Before You
                <span className="block text-lime-400">Trust.</span>
              </h1>

              <p className="mt-7 max-w-xl text-lg leading-8 text-gray-400">
                Navigate the digital world with confidence. Learn to recognise
                suspicious messages, understand online scams and build safer
                digital habits with TrustTrace.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-lg bg-lime-400 px-6 py-3.5 font-semibold text-black transition hover:bg-lime-300"
                >
                  Get Started <ArrowRight size={18} />
                </Link>
                <a
                  href="#features"
                  className="rounded-lg border border-white/15 px-6 py-3.5 font-semibold text-white transition hover:border-lime-400 hover:text-lime-400"
                >
                  Explore Features
                </a>
              </div>

              <div className="mt-12 flex items-center gap-3 text-sm text-gray-500">
                <LockKeyhole size={17} className="text-lime-400" />
                Awareness. Protection. Confidence.
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute inset-0 rounded-3xl bg-lime-400/10 blur-3xl" />
              <div className="relative rounded-3xl border border-lime-400/20 bg-[#101914] p-7 shadow-2xl shadow-black/40">
                <div className="flex items-center justify-between border-b border-white/10 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-lime-400/10 p-3">
                      <ShieldCheck className="text-lime-400" size={25} />
                    </div>
                    <div>
                      <p className="font-semibold">TrustTrace Safety Check</p>
                      <p className="text-xs text-gray-500">Digital safety centre</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-amber-400/10 px-3 py-1 text-xs text-amber-200">Demo mode</span>
                </div>

                <div className="mt-7 rounded-xl border border-white/10 bg-[#080d0b] p-5">
                  <p className="text-sm text-gray-400">Your safety starts here</p>
                  <p className="mt-2 text-xl font-semibold">Check before you click.</p>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Learn how to recognise suspicious links and messages before interacting with them.
                  </p>
                  <div className="mt-6 flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3">
                    <Search className="text-lime-400" size={20} />
                    <span className="text-sm text-gray-500">Detection service not connected</span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/[0.04] p-4">
                    <p className="text-xs text-gray-500">Learn</p>
                    <p className="mt-1 font-semibold">Stay informed</p>
                  </div>
                  <div className="rounded-xl bg-white/[0.04] p-4">
                    <p className="text-xs text-gray-500">Protect</p>
                    <p className="mt-1 font-semibold">Stay alert</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="border-t border-white/10 bg-[#0b120e] px-6 py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime-400">
                What TrustTrace offers
              </p>
              <h2 className="mt-4 text-3xl font-bold md:text-4xl">
                A smarter way to stay safe online
              </h2>
              <p className="mt-4 leading-7 text-gray-400">
                Tools and knowledge to help you recognise digital threats and make informed decisions.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-white/10 bg-[#101914] p-7 transition hover:-translate-y-1 hover:border-lime-400/40"
                  >
                    <div className="mb-6 inline-flex rounded-xl bg-lime-400/10 p-3">
                      <Icon className="text-lime-400" size={26} />
                    </div>
                    <h3 className="text-xl font-semibold">{feature.title}</h3>
                    <p className="mt-3 leading-7 text-gray-400">{feature.description}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section id="about" className="px-6 py-20 text-center">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-bold">Make every click a <span className="text-lime-400">safer one.</span></h2>
            <p className="mt-5 leading-7 text-gray-400">
              TrustTrace aims to make digital safety easier to understand, access and practise.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 px-6 py-7 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} TrustTrace. Building a safer digital community.
      </footer>
    </div>
  )
}
