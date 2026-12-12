"use client"

import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { TorNav } from "@/components/tor/tor-nav"
import { TorTopBar } from "@/components/tor/tor-top-bar"
import { ROUTES_CONFIG, addVisitedRoute, getGameState } from "@/lib/game-state"
import { usePlayer } from "@/lib/hc/client"
import { PageIdentity, MarketNotifications } from "@/components/blackmarket/integration"
import { SourceInspector } from "@/components/tor/source-inspector"
import { pageName } from "@/components/tor/site-meta"
import s from "./shell.module.css"

interface TorShellProps {
  children: ReactNode
  currentSite?: string
  siteColor?: string
}

// Wide screens dock the panels next to the page; narrow screens open them as drawers.
const NAV_DOCK_QUERY = "(min-width: 1024px)"
const EVIDENCE_DOCK_QUERY = "(min-width: 1280px)"

const EvidenceBoard = dynamic(
  () => import("@/components/tor/evidence-board").then((mod) => mod.EvidenceBoard),
  { ssr: false, loading: () => <div className={s.evidencePlaceholder} /> }
)

function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(true)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const update = () => setMatches(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [query])
  return matches
}

// A boolean preference kept in localStorage (panel open/closed on desktop).
function useStoredFlag(key: string, fallback: boolean): [boolean, (value: boolean) => void] {
  const [value, setValue] = useState(fallback)
  useEffect(() => {
    const stored = window.localStorage.getItem(key)
    if (stored === "1" || stored === "0") setValue(stored === "1")
  }, [key])
  const set = useCallback(
    (next: boolean) => {
      setValue(next)
      try {
        window.localStorage.setItem(key, next ? "1" : "0")
      } catch {}
    },
    [key]
  )
  return [value, set]
}

export function TorShell({ children, siteColor = "#00FF41" }: TorShellProps) {
  const pathname = usePathname()
  const mainRef = useRef<HTMLElement>(null)
  const section = ROUTES_CONFIG.find((r) => pathname?.startsWith(r.path))
  const { ready } = usePlayer()

  const navCanDock = useMedia(NAV_DOCK_QUERY)
  const evidenceCanDock = useMedia(EVIDENCE_DOCK_QUERY)
  const [navDocked, setNavDocked] = useStoredFlag("hw:nav-open", true)
  const [evidenceDocked, setEvidenceDocked] = useStoredFlag("hw:evidence-open", true)
  const [drawer, setDrawer] = useState<"nav" | "evidence" | null>(null)
  const [codeOpen, setCodeOpen] = useState(false)
  const [clueCount, setClueCount] = useState(0)

  const navShown = navCanDock ? navDocked : drawer === "nav"
  const evidenceShown = evidenceCanDock ? evidenceDocked : drawer === "evidence"

  // Register each visited route (stored with the player's progress)
  useEffect(() => {
    if (ready && pathname) addVisitedRoute(pathname)
  }, [pathname, ready])

  useEffect(() => {
    setDrawer(null)
  }, [pathname])

  useEffect(() => {
    const read = () => setClueCount(getGameState().clues.length)
    read()
    const interval = setInterval(read, 1500)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!drawer) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawer(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [drawer])

  const toggleNav = () => {
    if (navCanDock) setNavDocked(!navDocked)
    else setDrawer((d) => (d === "nav" ? null : "nav"))
  }
  const toggleEvidence = () => {
    if (evidenceCanDock) setEvidenceDocked(!evidenceDocked)
    else setDrawer((d) => (d === "evidence" ? null : "evidence"))
  }
  const closeEvidence = () => {
    if (evidenceCanDock) setEvidenceDocked(false)
    else setDrawer(null)
  }

  const showTabs = section && section.id !== "blackmarket" && section.sublinks.length > 0

  return (
    <>
      <MarketNotifications />

      <div className={s.shell} style={{ "--site": siteColor } as CSSProperties}>
        <TorTopBar
          navShown={navShown}
          evidenceShown={evidenceShown}
          codeOpen={codeOpen}
          clueCount={clueCount}
          onToggleNav={toggleNav}
          onToggleEvidence={toggleEvidence}
          onToggleCode={() => setCodeOpen((o) => !o)}
        />

        <div className={s.body}>
          <div
            className={s.navSlot}
            data-docked={navDocked ? "" : undefined}
            data-drawer={drawer === "nav" ? "" : undefined}
          >
            <TorNav />
          </div>

          <button
            type="button"
            aria-label="Затвори панела"
            className={s.scrim}
            data-show={drawer ? "" : undefined}
            onClick={() => setDrawer(null)}
          />

          <main ref={mainRef} className={s.main}>
            <div className={s.mainScroll}>
              {showTabs && (
                <nav className={s.tabs} aria-label={section.label}>
                  {["", ...section.sublinks].map((sub) => {
                    const href = section.path + sub
                    return (
                      <Link
                        key={href}
                        href={href}
                        className={s.tab}
                        data-active={pathname === href ? "" : undefined}
                      >
                        {pageName(sub)}
                      </Link>
                    )
                  })}
                </nav>
              )}

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={pathname}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className={s.page}
                  data-page-source-root
                >
                  {children}
                  <PageIdentity />
                </motion.div>
              </AnimatePresence>
            </div>
            {codeOpen && <SourceInspector scopeRef={mainRef} onClose={() => setCodeOpen(false)} />}
          </main>

          <div
            className={s.evidenceSlot}
            data-docked={evidenceDocked ? "" : undefined}
            data-drawer={drawer === "evidence" ? "" : undefined}
          >
            <EvidenceBoard onClose={closeEvidence} />
          </div>
        </div>
      </div>
    </>
  )
}
