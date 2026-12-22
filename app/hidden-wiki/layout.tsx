import type { ReactNode } from "react"
import { TorShell } from "@/components/tor/tor-shell"
import { SessionReady } from "@/components/hc/session-ready"

export default function HiddenWikiLayout({ children }: { children: ReactNode }) {
  return (
    <TorShell>
      <SessionReady>{children}</SessionReady>
    </TorShell>
  )
}
