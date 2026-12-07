
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react'

export default function Register() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (form.password !== form.confirmPassword) {
      alert('Passwords do not match!')
      return
    }

    alert('Registration UI is ready! Backend connection will be added later.')
  }

  return (
    <div className="min-h-screen bg-[#080d0b] text-white">

      <header className="border-b border-white/10 px-6 py-5">
        <Link to="/" className="flex w-fit items-center gap-2">
          <ShieldCheck className="h-8 w-8 text-lime-400" />
          <span className="text-2xl font-bold">
            Trust<span className="text-lime-400">Trace</span>
          </span>
        </Link>
      </header>

      <main className="flex min-h-[85vh] items-center justify-center px-5 py-12">

        <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-[#0d1511] md:grid-cols-2">

          <section className="hidden flex-col justify-center bg-lime-400/5 p-12 md:flex">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-lime-400/10">
              <ShieldCheck className="h-10 w-10 text-lime-400" />
            </div>

            <h1 className="text-4xl font-bold leading-tight">
              Your Safety.
              <br />
              Your <span className="text-lime-400">Priority.</span>
            </h1>

            <p className="mt-5 leading-7 text-gray-400">
              Create your TrustTrace account and take a step towards
              smarter and safer digital habits.
            </p>

            <div className="mt-10 space-y-4 text-sm text-gray-300">
              <p>✓ Explore scam detection tools</p>
              <p>✓ Improve your cyber awareness</p>
              <p>✓ Learn to identify online threats</p>
            </div>
          </section>

          <section className="p-8 sm:p-12">
            <h2 className="text-3xl font-bold">Create Account</h2>

            <p className="mt-2 text-sm text-gray-400">
              Join TrustTrace and stay protected online.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Full Name
                </label>

                <div className="flex items-center rounded-lg border border-white/10 bg-[#080d0b] px-4">
                  <User size={18} className="text-gray-500" />
                  <input
                    type="text"
                    name="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className="w-full bg-transparent px-3 py-3 text-white outline-none placeholder:text-gray-600"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Email Address
                </label>

                <div className="flex items-center rounded-lg border border-white/10 bg-[#080d0b] px-4">
                  <Mail size={18} className="text-gray-500" />
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    className="w-full bg-transparent px-3 py-3 text-white outline-none placeholder:text-gray-600"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Password
                </label>

                <div className="flex items-center rounded-lg border border-white/10 bg-[#080d0b] px-4">
                  <Lock size={18} className="text-gray-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Create a password (8+ characters)"
                    className="w-full bg-transparent px-3 py-3 text-white outline-none placeholder:text-gray-600"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-500 hover:text-lime-400"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Confirm Password
                </label>

                <div className="flex items-center rounded-lg border border-white/10 bg-[#080d0b] px-4">
                  <Lock size={18} className="text-gray-500" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    required
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    className="w-full bg-transparent px-3 py-3 text-white outline-none placeholder:text-gray-600"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="text-gray-500 hover:text-lime-400"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-lime-400 py-3 font-semibold text-black transition hover:bg-lime-300"
              >
                Create Account
              </button>

            </form>

            <p className="mt-7 text-center text-sm text-gray-400">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-lime-400 hover:text-lime-300">
                Sign In
              </Link>
            </p>

            <Link to="/" className="mt-6 block text-center text-sm text-gray-500 hover:text-lime-400">
              ← Back to Home
            </Link>
          </section>

        </div>
      </main>
    </div>
  )
}
