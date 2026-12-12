"use client"

import { type CSSProperties, useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { House, Lock, LogOut } from "lucide-react"
import { ROUTES_CONFIG, getGameState, type GameState } from "@/lib/game-state"
import { usePlayer } from "@/lib/hc/client"
import { MARKET_MISSION } from "@/lib/blackmarket/catalog"
import { SITE_META } from "@/components/tor/site-meta"
import s from "./shell.module.css"

const ROOT = "/hidden-wiki"

export function TorNav() {
  const { player, authenticated, logout } = usePlayer()
  const pathname = usePathname() ?? ""
  const [gameState, setGameState] = useState<GameState | null>(null)

  useEffect(() => {
    setGameState(getGameState())
    const interval = setInterval(() => setGameState(getGameState()), 1500)
    return () => clearInterval(interval)
  }, [])

  const isUnlocked = (routeId: string) => {
    if (routeId === "blackmarket") return player?.completedTasks.includes(MARKET_MISSION) ?? false
    if (!gameState) return true // optimistic — show everything before state loads
    const config = ROUTES_CONFIG.find((r) => r.id === routeId)
    if (!config) return false
    if (!config.locked) return true
    return gameState.unlockedRoutes.includes(config.path)
  }

  const atHub = pathname === ROOT || pathname === "/"

  return (
    <nav className={s.nav} aria-label="Сайтове">
      <div className={s.navList}>
        <Link href={ROOT} className={s.navItem} data-active={atHub ? "" : undefined}>
          <House size={18} className={s.navIcon} />
          <span className={s.navName}>Начало</span>
        </Link>

        <div className={s.navGroup}>Сайтове</div>

        {ROUTES_CONFIG.map((route) => {
          const meta = SITE_META[route.id]
          const Icon = meta?.icon ?? House
          const unlocked = isUnlocked(route.id)
          const active = pathname.startsWith(route.path)

          return (
            <Link
              key={route.id}
              href={route.path}
              className={s.navItem}
              style={{ "--accent": route.accentColor } as CSSProperties}
              data-active={active ? "" : undefined}
              data-locked={unlocked ? undefined : ""}
              title={unlocked ? undefined : "Заключено"}
            >
              <Icon size={18} className={s.navIcon} />
              <span className={s.navName}>{meta?.name ?? route.label}</span>
              {!unlocked && <Lock size={14} className={s.navLock} aria-label="Заключено" />}
            </Link>
          )
        })}
      </div>

      {authenticated && (
        <div className={s.navFoot}>
          <span className={s.handle} title={player?.handle}>
            {player?.handle}
          </span>
          <button type="button" className={s.logout} onClick={() => void logout()}>
            <LogOut size={15} />
            Изход
          </button>
        </div>
      )}
    </nav>
  )
}
