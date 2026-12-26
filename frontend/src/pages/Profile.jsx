import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  BookOpen,
  Check,
  CircleUserRound,
  FileText,
  LockKeyhole,
  LogOut,
  Pencil,
  ScanSearch,
  Settings,
  UserRound
} from 'lucide-react'
import AppPage from '../components/AppPage'
import {
  getProfile,
  getSessionToken,
  logoutAccount,
  updateProfile,
} from '../services/api'

const initialProfile = { name: 'TrustTrace Member', email: 'Sign in to load account email' }

export default function Profile() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(initialProfile)
  const [form, setForm] = useState(initialProfile)
  const [isEditing, setIsEditing] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [emailUpdates, setEmailUpdates] = useState(false)

  useEffect(() => {
    if (!getSessionToken()) return
    getProfile()
      .then((profileResponse) => {
        const profileData = profileResponse?.data?.profile
        if (profileData) {
          const loaded = {
            name: profileData.display_name || 'TrustTrace Member',
            email: profileData.email,
          }
          setProfile(loaded)
          setForm(loaded)
        }
      })
      .catch((error) => {
        setProfileError(error instanceof Error ? error.message : 'Account data could not be loaded.')
      })
  }, [])

  const saveProfile = async (event) => {
    event.preventDefault()
    const name = form.name.trim()
    if (!name) {
      setProfileError('Name cannot be blank.')
      return
    }
    try {
      await updateProfile({ name })
      setProfile({ name, email: form.email.trim() })
      setIsEditing(false)
      setSavedNotice(true)
      setProfileError('')
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Profile could not be saved.')
    }
  }

  const cancelEdit = () => {
    setForm(profile)
    setIsEditing(false)
    setSavedNotice(false)
    setProfileError('')
  }

  return (
    <AppPage
      eyebrow="Account"
      title="My Profile"
      description="Manage your TrustTrace profile and account activity."
    >
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm leading-6 text-amber-100" role="status">
        <CircleUserRound size={20} className="mt-0.5 shrink-0 text-amber-300" />
        <p><strong>Account profile:</strong> profile details and account activity are stored in the configured local TrustTrace database.</p>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#101914] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-lime-400/20 bg-lime-400/10 text-lime-300">
              <UserRound size={26} />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{profile.name}</h2>
              <p className="mt-1 text-sm text-gray-400">{profile.email}</p>
            </div>
          </div>
          {!isEditing && (
            <button type="button" onClick={() => { setForm(profile); setIsEditing(true); setSavedNotice(false); setProfileError('') }} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm text-gray-300 hover:border-lime-400/50 hover:text-white">
              <Pencil size={16} /> Edit profile
            </button>
          )}
        </div>
        {profileError && <p role="alert" className="mt-4 text-sm text-red-200">{profileError}</p>}
        {savedNotice && <p role="status" className="mt-5 flex items-center gap-2 text-sm text-lime-300"><Check size={16} />Profile updated and saved to your account.</p>}

        {isEditing && (
          <form onSubmit={saveProfile} className="mt-6 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className="mb-2 block text-sm text-gray-300">Name</label>
              <input id="profile-name" type="text" required maxLength={100} value={form.name} onChange={(event) => { setProfileError(''); setForm((current) => ({ ...current, name: event.target.value })) }} className="w-full rounded-lg border border-white/10 bg-[#080d0b] px-4 py-3 text-sm text-white outline-none focus:border-lime-400" />
            </div>
            <div>
              <label htmlFor="profile-email" className="mb-2 block text-sm text-gray-300">Email</label>
              <input id="profile-email" type="email" required maxLength={254} value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} className="w-full rounded-lg border border-white/10 bg-[#080d0b] px-4 py-3 text-sm text-white outline-none focus:border-lime-400" />
            </div>
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button type="submit" className="rounded-lg bg-lime-400 px-4 py-2.5 text-sm font-semibold text-black hover:bg-lime-300">Save profile</button>
              <button type="button" onClick={cancelEdit} className="rounded-lg border border-white/15 px-4 py-2.5 text-sm text-gray-300 hover:border-white/40">Cancel</button>
            </div>
          </form>
        )}
      </section>

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-[#101914] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-lime-400/10 p-2.5 text-lime-400"><Settings size={19} /></div>
            <div>
              <h2 className="font-semibold">Account settings</h2>
              <p className="mt-1 text-xs text-gray-500">Local preference for this page session.</p>
            </div>
          </div>
          <label className="mt-5 flex cursor-pointer items-center justify-between gap-4 border-t border-white/5 pt-4">
            <span>
              <span className="block text-sm text-gray-300">Learning reminders</span>
              <span className="mt-1 block text-xs text-gray-500">Local toggle; no messages are sent.</span>
            </span>
            <input type="checkbox" checked={emailUpdates} onChange={(event) => setEmailUpdates(event.target.checked)} aria-label="Toggle demo learning reminders" className="h-4 w-4 accent-lime-400" />
          </label>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#101914] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-lime-400/10 p-2.5 text-lime-400"><Activity size={19} /></div>
            <div>
              <h2 className="font-semibold">Learning progress</h2>
              <p className="mt-1 text-xs text-gray-500">Stored learning progress</p>
            </div>
          </div>
          <p className="mt-5 border-t border-white/5 pt-4 text-sm leading-6 text-gray-400">Completed lessons are saved when you are signed in.</p>
          <Link to="/learning" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-lime-300 hover:text-lime-200"><BookOpen size={16} />Open Learning Hub</Link>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#101914] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-lime-400/10 p-2.5 text-lime-400"><ScanSearch size={19} /></div>
            <div>
              <h2 className="font-semibold">Scan history</h2>
              <p className="mt-1 text-xs text-gray-500">Stored analysis history</p>
            </div>
          </div>
          <div className="mt-5 border-t border-white/5 pt-4 text-center">
            <p className="text-sm text-gray-400">View your account's saved analyses.</p>
            <Link to="/detector" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-lime-300 hover:text-lime-200"><ScanSearch size={16} />Open Scam Detector</Link>
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#101914] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-lime-400/10 p-2.5 text-lime-400"><FileText size={19} /></div>
            <div>
              <h2 className="font-semibold">Report history</h2>
              <p className="mt-1 text-xs text-gray-500">Stored community reports</p>
            </div>
          </div>
          <div className="mt-5 border-t border-white/5 pt-4 text-center">
            <p className="text-sm text-gray-400">View and submit scam reports.</p>
            <Link to="/report-scam" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-lime-300 hover:text-lime-200"><FileText size={16} />Report a scam</Link>
          </div>
        </section>
      </div>

      <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#101914] p-5">
        <div className="flex items-start gap-3">
          <LockKeyhole size={20} className="mt-0.5 shrink-0 text-gray-500" />
          <div>
            <h2 className="text-sm font-semibold">Sign out</h2>
            <p className="mt-1 text-sm leading-6 text-gray-500">End the current authenticated session on this device.</p>
          </div>
        </div>
        <button type="button" onClick={async () => { try { await logoutAccount() } finally { navigate('/login') } }} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-300 hover:border-lime-400/50">
          <LogOut size={16} /> Sign out
        </button>
      </section>

      <div className="sr-only" aria-live="polite">{emailUpdates ? 'Learning reminders enabled for this session.' : 'Learning reminders disabled.'}</div>
    </AppPage>
  )
}
