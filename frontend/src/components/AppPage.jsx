import Sidebar from './Sidebar'

export default function AppPage({ eyebrow, title, description, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#080d0b] text-white lg:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
          <header className="mb-8">
            {eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime-400">
                {eyebrow}
              </p>
            )}
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
            {description && <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-400">{description}</p>}
          </header>
          {children}
        </div>
      </main>
    </div>
  )
}
