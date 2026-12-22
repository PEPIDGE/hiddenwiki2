"use client"

import type { CSSProperties } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { House, Lock, LogOut, UserRound } from "lucide-react"
import { useSites } from "./use-sites"
import { usePlayer } from "@/lib/hc/client"
import s from "./shell.module.css"

const ROOT = "/hidden-wiki"

export function TorNav({ onNavigate }: { onNavigate: () => void }) {
  const { player, authenticated, logout } = usePlayer()
  const pathname = usePathname() ?? ""
  const sites = useSites()

  const atHub = pathname === ROOT || pathname === "/"

  return (
    <nav className={s.nav} aria-label="Сайтове">
      <div className={s.navList}>
        <Link href={ROOT} className={s.navItem} onNavigate={onNavigate} aria-current={atHub ? "page" : undefined} data-active={atHub ? "" : undefined}>
          <House size={18} className={s.navIcon} />
          <span className={s.navName}>Начало</span>
        </Link>

        <div className={s.navGroup}>Сайтове</div>

        {sites.map((route) => {
          const { icon: Icon, unlocked } = route
          const active = pathname.startsWith(route.path)

          return (
            <Link
              key={route.id}
              href={route.path}
              onNavigate={onNavigate}
              aria-current={active ? "page" : undefined}
              className={s.navItem}
              style={{ "--accent": route.accentColor } as CSSProperties}
              data-active={active ? "" : undefined}
              data-locked={unlocked ? undefined : ""}
              title={unlocked ? undefined : "Заключено"}
            >
              <Icon size={18} className={s.navIcon} />
              <span className={s.navName}>{route.name}</span>
              {!unlocked && <Lock size={14} className={s.navLock} aria-label="Заключено" />}
            </Link>
          )
        })}
      </div>

      {authenticated && (
        <div className={s.navFoot}>
          <UserRound size={17} aria-hidden />
          <span className={s.handle} title={player?.handle}>
            {player?.handle}
          </span>
          <button type="button" className={s.logout} onClick={() => void logout()} title="Изход" aria-label="Изход">
            <LogOut size={17} />
          </button>
        </div>
      )}
    </nav>
  )
}
