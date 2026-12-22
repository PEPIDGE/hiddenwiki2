"use client"

import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react"
import { EvidenceBoard } from "@/components/tor/evidence-board"
import Link from "next/link"
import { MotionConfig } from "framer-motion"
import { usePathname } from "next/navigation"
import { useStoredFlag } from "@/hooks/use-stored-flag"
import { TorNav } from "@/components/tor/tor-nav"
import { TorTopBar } from "@/components/tor/tor-top-bar"
import { ROUTES_CONFIG, addVisitedRoute, useGameState } from "@/lib/game-state"
import { usePlayer } from "@/lib/hc/client"
import { PageIdentity, MarketNotifications } from "@/components/blackmarket/integration"
import { SourceInspector } from "@/components/tor/source-inspector"
import { pageName } from "@/components/tor/site-meta"
import s from "./shell.module.css"

// Wide screens dock the panels next to the page; narrow screens open them as drawers.
const NAV_DOCK_QUERY = "(min-width: 1024px)"
const EVIDENCE_DOCK_QUERY = "(min-width: 1280px)"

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

export function TorShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const mainRef = useRef<HTMLElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const { clues } = useGameState()
  const section = ROUTES_CONFIG.find((r) => pathname?.startsWith(r.path))
  const siteColor = section?.accentColor ?? "var(--primary)"
  const { ready } = usePlayer()

  const navCanDock = useMedia(NAV_DOCK_QUERY)
  const evidenceCanDock = useMedia(EVIDENCE_DOCK_QUERY)
  const [navDocked, setNavDocked] = useStoredFlag("hw:nav-open", true)
  const [evidenceDocked, setEvidenceDocked] = useStoredFlag("hw:evidence-open", false)
  const [drawer, setDrawer] = useState<"nav" | "evidence" | null>(null)
  const [codeOpen, setCodeOpen] = useState(false)

  const navShown = navCanDock ? navDocked : drawer === "nav"
  const evidenceShown = evidenceCanDock ? evidenceDocked : drawer === "evidence"

  // Register each visited route (stored with the player's progress)
  useEffect(() => {
    if (ready && pathname) addVisitedRoute(pathname)
  }, [pathname, ready])

  useEffect(() => {
    setDrawer(null)
    if (!window.location.hash) scrollRef.current?.scrollTo(0, 0)
    const activeTab = scrollRef.current?.querySelector<HTMLElement>('nav [aria-current="page"]')
    const tabs = activeTab?.parentElement
    if (activeTab && tabs) {
      tabs.scrollLeft = activeTab.offsetLeft - (tabs.clientWidth - activeTab.offsetWidth) / 2
    }
  }, [pathname])

  useEffect(() => {
    if ((drawer === "nav" && navCanDock) || (drawer === "evidence" && evidenceCanDock)) {
      setDrawer(null)
    }
  }, [drawer, navCanDock, evidenceCanDock])

  const closeEvidence = useCallback(() => {
    if (evidenceCanDock) setEvidenceDocked(false)
    setDrawer(null)
    document.getElementById("evidence-trigger")?.focus({ preventScroll: true })
  }, [evidenceCanDock, setEvidenceDocked])

  const closeDrawer = useCallback(() => {
    if (drawer) {
      setDrawer(null)
      document.getElementById(drawer === "nav" ? "menu-trigger" : "evidence-trigger")?.focus({ preventScroll: true })
    }
  }, [drawer])

  const closeCode = useCallback(() => {
    setCodeOpen(false)
    document.getElementById("code-trigger")?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (drawer) {
      const panel = document.getElementById(drawer === "nav" ? "site-navigation" : "evidence-panel")
      panel?.querySelector<HTMLElement>("button, a")?.focus({ preventScroll: true })
    }
  }, [drawer])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector('[role="alertdialog"], [role="dialog"], dialog[open]')) return
      if (drawer) closeDrawer()
      else if (codeOpen && !document.getElementById("evidence-panel")?.contains(event.target as Node)) closeCode()
      else if (evidenceShown) closeEvidence()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [drawer, codeOpen, evidenceShown, closeDrawer, closeCode, closeEvidence])

  const toggleNav = () => {
    if (navCanDock) {
      setDrawer(null)
      setNavDocked(!navDocked)
    } else setDrawer((d) => (d === "nav" ? null : "nav"))
  }
  const toggleEvidence = () => {
    if (evidenceCanDock) setEvidenceDocked(!evidenceDocked)
    else setDrawer((d) => (d === "evidence" ? null : "evidence"))
  }

  const showTabs = section && section.id !== "blackmarket" && section.sublinks.length > 0

  return (
    <MotionConfig reducedMotion="user">
      <MarketNotifications />

      <div className={s.shell} style={{ "--site": siteColor } as CSSProperties}>
        <TorTopBar
          navShown={navShown}
          evidenceShown={evidenceShown}
          codeOpen={codeOpen}
          clueCount={clues.length}
          onToggleNav={toggleNav}
          onToggleEvidence={toggleEvidence}
          onToggleCode={() => {
            setDrawer(null)
            setCodeOpen((o) => !o)
          }}
        />

        <div className={s.body}>
          <div
            id="site-navigation"
            inert={!navShown || drawer === "evidence"}
            className={s.navSlot}
            data-docked={navDocked ? "" : undefined}
            data-drawer={drawer === "nav" ? "" : undefined}
          >
            <TorNav onNavigate={() => setDrawer(null)} />
          </div>

          <button
            type="button"
            aria-label="Затвори панела"
            className={s.scrim}
            data-show={drawer ? "" : undefined}
            tabIndex={-1}
            onClick={closeDrawer}
          />

          <main ref={mainRef} className={s.main} inert={!!drawer}>
            <div className={s.mainScroll} ref={scrollRef}>
              {showTabs && (
                <nav className={s.tabs} aria-label={section.label}>
                  {["", ...section.sublinks].map((sub) => {
                    const href = section.path + sub
                    return (
                      <Link
                        key={href}
                        href={href}
                        aria-current={pathname === href ? "page" : undefined}
                        className={s.tab}
                        data-active={pathname === href ? "" : undefined}
                      >
                        {pageName(sub)}
                      </Link>
                    )
                  })}
                </nav>
              )}

              <div key={pathname} className={s.page} data-page-source-root>
                {children}
                <PageIdentity />
              </div>
            </div>
            {codeOpen && <SourceInspector scopeRef={mainRef} onClose={closeCode} />}
          </main>

          <div
            id="evidence-panel"
            inert={!evidenceShown}
            className={s.evidenceSlot}
            data-docked={evidenceDocked ? "" : undefined}
            data-drawer={drawer === "evidence" ? "" : undefined}
          >
            <EvidenceBoard clues={clues} onClose={closeEvidence} onNavigate={() => setDrawer(null)} />
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}
