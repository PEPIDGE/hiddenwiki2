"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { PALETTE, useSavedClueIds, getGameState, saveGameState, addClue } from "@/lib/game-state"
import { PageHeader } from "@/components/tor/ui"
import records from "@/components/tor/records.module.css"
import { MembershipRegister } from "@/components/blackmarket/integration"

const ACCENT = PALETTE.green

const TICKETS = [
  { id: "TK-9901", event: "Огледална нощ", seat: "VIP-13B", issued: "2024-11-28", holder: "[REDACTED]", status: "USED", anomaly: true, clue: "Билет TK-9901: VIP-13B — директна връзка с апартамент 13B" },
  { id: "TK-9902", event: "ARS Quarterly", seat: "ROW-7", issued: "2024-10-10", holder: "ARS Member", status: "USED", anomaly: false, clue: null },
  { id: "TK-9903", event: "CIRCUIT-3 Initiation", seat: "RELAY-NODE", issued: "2024-12-01", holder: "OP::RED_X", status: "USED", anomaly: true, clue: "TK-9903: OP::RED_X — билет за CIRCUIT-3 инициация" },
  { id: "TK-9904", event: "B.ORC Transfer", seat: "DRIVER", issued: "2024-12-05", holder: "[REDACTED]", status: "PENDING", anomaly: true, clue: "TK-9904: DRIVER seat — B.ORC Transfer, Audi A3 шофьор" },
  { id: "TK-9905", event: "Forum Debrief #12", seat: "GENERAL", issued: "2024-11-05", holder: "anon_7731", status: "CANCELLED", anomaly: false, clue: null },
]

const STATUS_COLOR: Record<string, string> = { USED: "#00FF41", PENDING: ACCENT, CANCELLED: "#9ea39f" }

export default function EventsTicketsPage() {
  const [selected, setSelected] = useState<string | null>(null)
  const saved = useSavedClueIds()

  const handleSave = (tk: typeof TICKETS[number]) => {
    if (!tk.clue) return
    const id = `ticket-${tk.id}`
    if (saved.includes(id)) return
    const gs = getGameState()
    saveGameState(addClue(gs, { id, title: `[TICKETS] ${tk.id}`, text: tk.clue, sourceRoute: "/events/tickets", confidence: 3, status: "unverified" }))
  }

  return (
    <div style={{ maxWidth: 820, margin: "0 auto" }}>
      <PageHeader title="TICKETS" accent={ACCENT} kicker="EVENTS // TICKETS" intro="5 билета — 3 с потенциални улики." />
      <MembershipRegister />

      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <div className={records.ticketHead}>
          {["ID", "EVENT", "SEAT", "ISSUED", "STATUS"].map((h) => (
            <div key={h} style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "#9ea39f", letterSpacing: "0.2em" }}>{h}</div>
          ))}
        </div>

        {TICKETS.map((tk, i) => {
          const id = `ticket-${tk.id}`
          const isSaved = saved.includes(id)
          const isExp = selected === tk.id
          return (
            <div key={tk.id}>
              <motion.button type="button" className={records.ticket} aria-expanded={isExp} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                onClick={() => setSelected(isExp ? null : tk.id)}
              >
                <div style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: tk.anomaly ? ACCENT : "#9ea39f" }}>{tk.id}</div>
                <div style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: tk.anomaly ? "#cccccc" : "#9ea39f" }}>{tk.event}</div>
                <div style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: tk.anomaly ? `${ACCENT}80` : "#9ea39f" }}>{tk.seat}</div>
                <div style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "#9ea39f" }}>{tk.issued}</div>
                <div style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: STATUS_COLOR[tk.status] }}>{tk.status}</div>
              </motion.button>
              <AnimatePresence>
                {isExp && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.16 }} style={{ overflow: "hidden" }}>
                    <div style={{ padding: "12px 14px", background: "#060200", border: `1px solid ${ACCENT}20`, borderTop: "none" }}>
                      <div style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "#9ea39f", marginBottom: 6 }}>Носител: {tk.holder}</div>
                      {tk.clue && (
                        <>
                          <div style={{ padding: "8px 12px", background: "#0a0300", border: `1px solid ${ACCENT}20`, marginBottom: 10 }}>
                            <div style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "#a67130", marginBottom: 3 }}>УЛИКА</div>
                            <div style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: ACCENT }}>{tk.clue}</div>
                          </div>
                          <button onClick={(e) => { e.stopPropagation(); handleSave(tk) }} disabled={isSaved}
                            style={{ background: "transparent", border: `1px solid ${isSaved ? "#222" : `${ACCENT}40`}`, color: isSaved ? "#9ea39f" : ACCENT, fontFamily: "var(--font-mono)", fontSize: 12, padding: "10px 16px", cursor: isSaved ? "default" : "pointer" }}>
                            {isSaved ? "ЗАПИСАНО" : "ЗАПАЗИ"}
                          </button>
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}
