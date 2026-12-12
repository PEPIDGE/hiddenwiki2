import {
  CalendarDays,
  Coins,
  FileStack,
  Flame,
  MessagesSquare,
  Network,
  Radio,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react"

// Display names, icons and one-line blurbs for the sites in ROUTES_CONFIG.
// The ids, paths and unlock rules stay in lib/game-state.ts.
export const SITE_META: Record<string, { name: string; icon: LucideIcon; blurb: string }> = {
  moneytasks: { name: "Moneytasks", icon: Coins, blurb: "Мисии за Hidden Coins" },
  "red-room": { name: "Red Room", icon: Radio, blurb: "Архивът на излъчването" },
  leaks: { name: "Leaks", icon: FileStack, blurb: "Изтекли документи и бази" },
  cult: { name: "Cult", icon: Flame, blurb: "Досиетата на сектата" },
  events: { name: "Events", icon: CalendarDays, blurb: "Събития, организации, албуми" },
  forum: { name: "Forum", icon: MessagesSquare, blurb: "Анонимният форум" },
  blackmarket: { name: "Blackmarket", icon: ShoppingBag, blurb: "Само с покана" },
  "trace-node": { name: "Trace-node", icon: Network, blurb: "Финалната стъпка" },
}

export function siteName(id: string, fallback: string): string {
  return SITE_META[id]?.name ?? fallback
}

const PAGE_NAMES: Record<string, string> = {
  "": "Начало",
  "/puzzels": "Puzzles",
  "/deadletters": "Dead letters",
}

// "/chat-replay" → "Chat replay"
export function pageName(sub: string): string {
  if (sub in PAGE_NAMES) return PAGE_NAMES[sub]
  const words = sub.replace(/^\//, "").replace(/-/g, " ")
  return words.charAt(0).toUpperCase() + words.slice(1)
}
