import { useState, useEffect } from "react"
import { Shield, Check } from "react-feather"

export const CookieBanner = () => {
  const [visible, setVisible] = useState(false)
  const [autoAccepted, setAutoAccepted] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem("cookie_consent")
    if (!consent) {
      // Auto-accept cookies automatically after 1.5 seconds per user preference
      const autoTimer = setTimeout(() => {
        localStorage.setItem("cookie_consent", "accepted_auto")
        setAutoAccepted(true)
        setTimeout(() => setVisible(false), 2500)
      }, 1500)

      setVisible(true)
      return () => clearTimeout(autoTimer)
    }
  }, [])

  const handleAcceptAll = () => {
    localStorage.setItem("cookie_consent", "accepted")
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl animate-bounce-subtle">
      <div className="relative overflow-hidden rounded-2xl border border-teal-500/30 bg-slate-900/90 p-5 text-white shadow-2xl backdrop-blur-xl dark:border-teal-400/20 dark:bg-slate-950/95">
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-teal-500/10 blur-2xl pointer-events-none" />

        <div className="flex items-start gap-4">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30">
            <Shield className="h-5 w-5" />
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h4 className="text-base font-bold text-teal-300">Cookie & Session Notice</h4>
              {autoAccepted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
                  <Check className="h-3 w-3" /> Auto-Accepted
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              This application uses essential cookies and local storage tokens to preserve your JWT authentication session, theme settings, and attendance workspace data seamlessly.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleAcceptAll}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-600 px-4 text-xs font-bold text-white shadow-lg shadow-teal-500/20 transition hover:bg-teal-500 active:scale-95"
              >
                <Check className="h-4 w-4" /> Accept All Cookies
              </button>
              <button
                type="button"
                onClick={() => setVisible(false)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-3 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
