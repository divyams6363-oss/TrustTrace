
import { ShieldCheck } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#080d0b] px-6 py-8">

      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">

        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-lime-400" />
          <span className="text-lg font-bold text-white">
            Trust<span className="text-lime-400">Trace</span>
          </span>
        </div>

        <p className="text-center text-sm text-gray-500">
          Your digital safety, our priority.
        </p>

        <p className="text-xs text-gray-600">
          © 2026 TrustTrace. All rights reserved.
        </p>

      </div>
    </footer>
  )
}
