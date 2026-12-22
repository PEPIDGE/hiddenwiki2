"use client"

import { useState } from "react"
import { ArrowRight, KeyRound, LoaderCircle, TriangleAlert } from "lucide-react"
import { Masthead } from "@/components/tor/masthead"
import s from "./login.module.css"

function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/login")) return "/hidden-wiki"
  return raw
}

export default function LoginPage() {
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    const value = code.trim()
    if (busy || !value) return
    setBusy(true)
    setError("")
    try {
      const res = await fetch("/api/hc/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: value }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data?.ok) {
        // Full navigation so the gate sees the new session cookie.
        window.location.replace(safeNext(new URLSearchParams(window.location.search).get("next")))
        return
      }
      setError(data?.error ?? "Достъпът е отказан.")
    } catch {
      setError("Няма връзка със сървъра.")
    }
    setBusy(false)
  }

  return (
    <main className={s.main}>
      <div className={s.access}>
        <Masthead login />
        <form className={s.form} onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}>
          <label htmlFor="access-code">Код за достъп</label>
          <p id="access-hint">Въведи личния код от физическото си копие.</p>
          <div className={s.field}>
            <KeyRound size={19} aria-hidden />
            <input
              id="access-code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase())
                setError("")
              }}
              placeholder="HW-XXXX-XXXX"
              autoFocus
              autoComplete="off"
              spellCheck={false}
              maxLength={64}
              aria-describedby={error ? "access-hint access-error" : "access-hint"}
              aria-invalid={!!error}
              readOnly={busy}
            />
          </div>
          {error && <div role="alert" id="access-error" className={s.error}>{error}</div>}
          <button type="submit" disabled={busy || !code.trim()}>
            {busy ? <>Проверка… <LoaderCircle size={18} className="animate-spin" /></> : <>Влез <ArrowRight size={19} /></>}
          </button>
        </form>
        <div className={s.warning}>
          <TriangleAlert size={15} aria-hidden />
          <span>Няма връщане назад. Каквото видиш вътре, остава с теб.</span>
        </div>
      </div>
    </main>
  )
}
