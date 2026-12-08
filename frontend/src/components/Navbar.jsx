
import { ShieldCheck, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="relative z-50 border-b border-white/10 bg-[#080d0b]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-2">
          <ShieldCheck className="h-8 w-8 text-lime-400" />
          <span className="text-2xl font-bold text-white">
            Trust<span className="text-lime-400">Trace</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <a href="#home" className="text-sm text-gray-300 hover:text-lime-400">Home</a>
          <a href="#features" className="text-sm text-gray-300 hover:text-lime-400">Features</a>
          <a href="#about" className="text-sm text-gray-300 hover:text-lime-400">About</a>
          <Link to="/login" className="text-sm text-gray-300 hover:text-lime-400">Login</Link>
          <Link to="/register" className="rounded-lg bg-lime-400 px-5 py-2.5 text-sm font-semibold text-black hover:bg-lime-300">
            Get Started
          </Link>
        </div>

        <button
          className="text-white md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {menuOpen && (
        <div className="flex flex-col gap-4 border-t border-white/10 px-6 py-5 md:hidden">
          <a href="#home" onClick={() => setMenuOpen(false)} className="text-gray-300">Home</a>
          <a href="#features" onClick={() => setMenuOpen(false)} className="text-gray-300">Features</a>
          <a href="#about" onClick={() => setMenuOpen(false)} className="text-gray-300">About</a>
          <Link to="/login" onClick={() => setMenuOpen(false)} className="text-gray-300">Login</Link>
          <Link to="/register" onClick={() => setMenuOpen(false)} className="font-semibold text-lime-400">Get Started</Link>
        </div>
      )}
    </nav>
  )
}
