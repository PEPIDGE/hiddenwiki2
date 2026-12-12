"use client"

import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { ArrowLeft, CodeXml, FolderSearch, Menu, PanelLeftClose } from "lucide-react"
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
      <button
        type="button"
        className={`${s.btn} ${s.menuBtn}`}
        onClick={onToggleNav}
        aria-expanded={navShown}
        data-active={navShown ? "" : undefined}
      >
        {navShown ? <PanelLeftClose size={18} /> : <Menu size={18} />}
        <span className={s.btnLabel}>Меню</span>
      </button>

      {!atRoot && (
        <button type="button" className={s.btn} onClick={goUp} aria-label="Назад">
          <ArrowLeft size={17} />
          <span className={s.btnLabel}>Назад</span>
        </button>
      )}

      <nav className={s.crumbs} aria-label="Къде си">
        <Link href={ROOT} className={s.crumbRoot} data-current={site ? undefined : ""}>
          Hidden Wiki
        </Link>
        {site && (
          <>
            <span className={s.crumbSep}>/</span>
            <Link href={site.path} className={s.crumbSite}>
              {siteName(site.id, site.label)}
            </Link>
          </>
        )}
      </nav>

      <div className={s.actions}>
        <HcBalance />
        <InboxBadge />

        <button
          type="button"
          className={s.btn}
          onClick={onToggleEvidence}
          aria-expanded={evidenceShown}
          data-active={evidenceShown ? "" : undefined}
          title="Досието с уликите"
        >
          <FolderSearch size={17} />
          <span className={s.btnLabel}>Улики</span>
          {clueCount > 0 && <span className={s.count}>{clueCount}</span>}
        </button>

        <button
          type="button"
          className={s.btn}
          onClick={onToggleCode}
          aria-expanded={codeOpen}
          data-active={codeOpen ? "" : undefined}
          title="Кодът на страницата"
        >
          <CodeXml size={17} />
          <span className={s.btnLabel}>Код</span>
        </button>
      </div>
    </header>
  )
}
