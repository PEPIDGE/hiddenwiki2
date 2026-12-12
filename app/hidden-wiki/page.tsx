"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Lock } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import type { CSSProperties } from "react"
import { ROUTES_CONFIG, getGameState, type GameState } from "@/lib/game-state"
import { usePlayer } from "@/lib/hc/client"
import { MARKET_MISSION } from "@/lib/blackmarket/catalog"
import { SITE_META } from "@/components/tor/site-meta"
import s from "./hub.module.css"

const BOOT_KEY = "hw:booted"

const BOOT_LINES: { text: string; strong?: boolean }[] = [
  { text: "$ ./boot_hidden_wiki.sh --session=new --hops=3", strong: true },
  { text: "  [OK] Establishing encrypted relay..." },
  { text: "  [OK] Loading node map: 8 nodes found" },
  { text: "  [OK] Session token: " + Math.random().toString(36).slice(2, 10).toUpperCase() },
  { text: "  [!!] BLACKMARKET — invitation required" },
  { text: "  [OK] Evidence index decrypted — Лора Костова / 15.10.2025" },
  { text: "$ HIDDEN WIKI — ready.", strong: true },
]

export default function HiddenWikiPage() {
  const { player } = usePlayer()
  const [visibleLines, setVisibleLines] = useState(0)
  // null = not decided yet (avoids flashing the terminal for players who already saw it)
  const [booting, setBooting] = useState<boolean | null>(null)
  const [gameState, setGameState] = useState<GameState | null>(null)

  useEffect(() => {
    setGameState(getGameState())
    let seen = false
    try {
      seen = window.sessionStorage.getItem(BOOT_KEY) === "1"
      window.sessionStorage.setItem(BOOT_KEY, "1")
    } catch {}
    setBooting(!seen)
  }, [])

  // The boot terminal plays once per browser session; any click or key skips it.
  useEffect(() => {
    if (!booting) return
    if (visibleLines >= BOOT_LINES.length) {
      const t = setTimeout(() => setBooting(false), 450)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setVisibleLines((n) => n + 1), visibleLines === 0 ? 80 : 200)
    return () => clearTimeout(t)
  }, [booting, visibleLines])

  useEffect(() => {
    if (!booting) return
    const skip = () => setBooting(false)
    window.addEventListener("keydown", skip)
    return () => window.removeEventListener("keydown", skip)
  }, [booting])

  if (booting === null) return <div className={s.page} />

  return (
    <div className={s.page}>
      <AnimatePresence mode="wait">
        {booting ? (
          <motion.button
            key="boot"
            type="button"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={s.term}
            onClick={() => setBooting(false)}
            aria-label="Пропусни зареждането"
          >
            <div className={s.termBody}>
              {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
                <div key={i} className={s.line} data-strong={line.strong ? "" : undefined}>
                  {line.text}
                </div>
              ))}
              <span className={s.cursor}>█</span>
            </div>
            <div className={s.skip}>Натисни, за да пропуснеш</div>
          </motion.button>
        ) : (
          <motion.div
            key="hub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
          >
            <header className={s.hero}>
              <h1 className={s.title}>Hidden Wiki</h1>
              <p className={s.lead}>Избери сайт, за да продължиш разследването.</p>
            </header>

            <div className={s.grid}>
              {ROUTES_CONFIG.map((route) => {
                const meta = SITE_META[route.id]
                const Icon = meta?.icon
                const unlocked =
                  route.id === "blackmarket"
                    ? player?.completedTasks.includes(MARKET_MISSION) ?? false
                    : gameState
                      ? !route.locked || gameState.unlockedRoutes.includes(route.path)
                      : !route.locked

                return (
                  <Link
                    key={route.id}
                    href={route.path}
                    className={s.card}
                    data-locked={unlocked ? undefined : ""}
                    style={{ "--accent": route.accentColor } as CSSProperties}
                  >
                    <div className={s.cardTop}>
                      {Icon && <Icon size={22} className={s.icon} />}
                      {unlocked ? (
                        <ArrowRight size={18} className={s.arrow} />
                      ) : (
                        <Lock size={16} className={s.lock} aria-label="Заключено" />
                      )}
                    </div>
                    <div className={s.name}>{meta?.name ?? route.label}</div>
                    <div className={s.blurb}>
                      {unlocked ? meta?.blurb : "Отключва се с мисия в Moneytasks"}
                    </div>
                  </Link>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
