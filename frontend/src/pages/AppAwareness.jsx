import { Accessibility, Download, PackageOpen, ShieldCheck } from 'lucide-react'
import AppPage from '../components/AppPage'

export default function AppAwareness() {
  const permissions = [
    'SMS or contacts access without a clear need',
    'Accessibility service permissions',
    'Screen overlay or display-over-other-apps permission',
    'Installation of packages from unknown sources',
    'Call log, microphone or location access',
  ]
  return (
    <AppPage eyebrow="App safety" title="Malicious Application Awareness" description="TrustTrace provides permission-based awareness; it does not perform actual APK malware scanning.">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {[
          [PackageOpen, 'Fake APK files', 'Unverified APK downloads can request excessive access.'],
          [Download, 'Fake banking apps', 'Check the publisher and download only from official sources.'],
          [Accessibility, 'Accessibility abuse', 'Accessibility permissions can capture screen actions.'],
          [ShieldCheck, 'Screen-sharing misuse', 'Never grant remote or screen access to an unknown caller.'],
        ].map(([Icon, title, text]) => (
          <article key={title} className="rounded-2xl border border-white/10 bg-[#101914] p-5">
            <Icon className="text-lime-400" />
            <h2 className="mt-4 font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-gray-400">{text}</p>
          </article>
        ))}
      </div>
      <section className="mt-6 rounded-2xl border border-lime-400/20 bg-lime-400/5 p-6">
        <h2 className="text-lg font-semibold">Permission safety checklist</h2>
        <ul className="mt-4 space-y-3">
          {permissions.map((permission) => (
            <li key={permission} className="flex gap-3 text-sm text-gray-300"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-lime-400" />{permission}</li>
          ))}
        </ul>
      </section>
    </AppPage>
  )
}
