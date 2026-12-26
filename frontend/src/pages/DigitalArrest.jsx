import { AlertTriangle, PhoneCall, ShieldCheck, Video } from 'lucide-react'
import { Link } from 'react-router-dom'
import AppPage from '../components/AppPage'

export default function DigitalArrest() {
  return (
    <AppPage eyebrow="Threat awareness" title="Stop. Think. Don't Panic." description="Learn how digital arrest scams work and how to respond safely.">
      <section className="grid gap-5 md:grid-cols-3">
        {[
          [AlertTriangle, 'Threat of arrest', 'Scammers claim police, CBI, ED or customs officers have issued a warrant.'],
          [Video, 'Video-call intimidation', 'Calls may demand secrecy and keep the victim on video for pressure.'],
          [PhoneCall, 'Money or verification demand', 'They request payment or movement of money to a so-called safe account.'],
        ].map(([Icon, title, text]) => (
          <article key={title} className="rounded-2xl border border-white/10 bg-[#101914] p-5">
            <Icon className="text-amber-300" />
            <h2 className="mt-4 font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-gray-400">{text}</p>
          </article>
        ))}
      </section>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-lime-400/20 bg-lime-400/5 p-6">
          <ShieldCheck className="text-lime-400" />
          <h2 className="mt-4 text-lg font-semibold">What to do</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-gray-300">
            <li>Disconnect the call and verify the agency independently.</li>
            <li>Do not transfer money or share OTPs, passwords or identity documents.</li>
            <li>Preserve screenshots and report the incident.</li>
          </ul>
        </section>
        <section className="rounded-2xl border border-red-400/20 bg-red-400/5 p-6">
          <AlertTriangle className="text-red-300" />
          <h2 className="mt-4 text-lg font-semibold">Official reporting in India</h2>
          <p className="mt-3 text-sm leading-6 text-gray-300">National Cyber Crime Reporting Portal:</p>
          <a href="https://cybercrime.gov.in/" target="_blank" rel="noreferrer" className="mt-2 block text-sm text-lime-300 hover:underline">cybercrime.gov.in</a>
          <p className="mt-4 text-sm text-gray-300">Cybercrime helpline: <strong className="text-white">1930</strong></p>
        </section>
      </div>
      <Link to="/detector" className="mt-6 inline-flex rounded-lg bg-lime-400 px-5 py-3 text-sm font-semibold text-black">Analyze a suspicious message</Link>
    </AppPage>
  )
}
