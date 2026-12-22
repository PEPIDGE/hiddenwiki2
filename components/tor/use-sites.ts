"use client"

import { ROUTES_CONFIG, useGameState } from "@/lib/game-state"
import { usePlayer } from "@/lib/hc/client"
import { MARKET_MISSION } from "@/lib/blackmarket/catalog"
import { SITE_META } from "./site-meta"

// The directory and the sidebar should always agree, including after a mission reward.
export function useSites() {
  const { player } = usePlayer()
  const { unlockedRoutes } = useGameState()
  return ROUTES_CONFIG.map((route) => ({
    ...route,
    ...SITE_META[route.id],
    unlocked: route.id === "blackmarket"
      ? player?.completedTasks.includes(MARKET_MISSION) ?? false
      : !route.locked || unlockedRoutes.includes(route.path),
  }))
}
