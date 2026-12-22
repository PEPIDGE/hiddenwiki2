"use client"

import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { ArrowLeft, ChevronRight, CodeXml, Folder, FolderOpen, Menu, PanelLeftClose } from "lucide-react"
import { usePlayer } from "@/lib/hc/client"
import { HcBalance } from "@/components/hc/hc-balance"
import { InboxBadge } from "@/components/blackmarket/integration"
import { ROUTES_CONFIG } from "@/lib/game-state"
import { siteName } from "@/components/tor/site-meta"
import s from "./shell.module.css"

interface TopBarProps {
  navShown: boolean
  evidenceShown: boolean
  codeOpen: boolean
  clueCount: number
  onToggleNav: () => void
  onToggleEvidence: () => void
  onToggleCode: () => void
}

const ROOT = "/hidden-wiki"

export function TorTopBar({
  navShown,
  evidenceShown,
  codeOpen,
  clueCount,
  onToggleNav,
  onToggleEvidence,
  onToggleCode,
}: TopBarProps) {
  const router = useRouter()
  const { authenticated } = usePlayer()
  const pathname = usePathname() ?? ""
  const site = ROUTES_CONFIG.find((r) => pathname.startsWith(r.path))

  // Hierarchical "up": first clear any query (e.g. open folder), then climb one
  // path segment at a time, never above the hub root.
  const atRoot = pathname === ROOT || pathname === "/"
  const goUp = () => {
    if (typeof window !== "undefined" && window.location.search) {
      router.push(pathname)
      return
    }
    const segments = pathname.split("/").filter(Boolean)
    segments.pop()
    const parent = "/" + segments.join("/")
    router.push(parent.startsWith(ROOT) ? parent : ROOT)
  }

  return (
    <header className={s.topbar}>
      <div className={s.brandGroup}>
        <Link href={ROOT} className={s.brand} aria-label="Hidden Wiki – Начало">
          <span className={s.logo} aria-hidden />
          <span>Hidden Wiki</span>
        </Link>
        <button
          id="menu-trigger"
          type="button"
          className={`${s.btn} ${s.menuBtn}`}
          onClick={onToggleNav}
          aria-expanded={navShown}
          aria-controls="site-navigation"
          aria-label="Меню"
          title={navShown ? "Скрий менюто" : "Покажи менюто"}
        >
          {navShown ? <PanelLeftClose size={19} /> : <Menu size={20} />}
        </button>
      </div>

      {!atRoot && (
        <nav className={s.crumbs} aria-label="Къде си">
          <button type="button" className={s.btn} onClick={goUp} aria-label="Назад" title="Назад">
            <ArrowLeft size={18} />
            <span className={s.btnLabel}>Назад</span>
          </button>
          {site && (
            <>
              <ChevronRight className={s.crumbSep} size={14} />
              <Link href={site.path} className={s.crumbSite}>
                {siteName(site.id, site.label)}
              </Link>
            </>
          )}
        </nav>
      )}
      {atRoot && authenticated && <span className={s.connection}>Свързан</span>}

      <div className={s.actions}>
        <HcBalance />
        <InboxBadge />
        <button
          id="code-trigger"
          type="button"
          className={s.btn}
          onClick={onToggleCode}
          aria-label="Код"
          aria-expanded={codeOpen}
          aria-controls={codeOpen ? "page-inspector" : undefined}
          data-active={codeOpen ? "" : undefined}
          title="Кодът на страницата"
        >
          <CodeXml size={18} />
          <span className={s.btnLabel}>Код</span>
        </button>
        <button
          id="evidence-trigger"
          type="button"
          className={`${s.btn} ${s.evidenceToggle}`}
          onClick={onToggleEvidence}
          aria-label="Улики"
          aria-expanded={evidenceShown}
          aria-controls="evidence-panel"
          aria-describedby="clue-count"
          data-active={evidenceShown ? "" : undefined}
          title={evidenceShown ? "Скрий уликите (Esc)" : "Покажи уликите"}
        >
          {evidenceShown ? <FolderOpen size={18} /> : <Folder size={18} />}
          <span>Улики</span>
          <span id="clue-count" className={s.count} aria-live="polite" aria-atomic="true">
            <span className="sr-only">Запазени улики </span>{clueCount}
          </span>
        </button>
      </div>
    </header>
  )
}
