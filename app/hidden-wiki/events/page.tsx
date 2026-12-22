"use client"

import { useState } from "react"
import { Check, ChevronDown, Bookmark, TriangleAlert } from "lucide-react"
import s from "./events.module.css"
import { useSavedClueIds, getGameState, saveGameState, addClue } from "@/lib/game-state"
import { PageHeader } from "@/components/tor/ui"

const ORGS = [
  {
    id: "ORG-01",
    publicName: "Арт Студио Nexus",
    realName: "Братство на третото пробуждане",
    type: "СЕКТА",
    events: ["Огледален преход (21.09.2025)", "Захарна фабрика (16.10.2025)"],
    contact: "+359 88 414 1221",
    website: "artnexus-sofia.bg [offline]",
    warning: true,
    clue: "Арт Студио Nexus = публичен front на Братството. Организира Огледален преход и събитието в Захарна фабрика",
  },
  {
    id: "ORG-02",
    publicName: "Лунен Кръг — Астрология и Медитация",
    realName: "Институтът на Чистата формула",
    type: "СЕКТА",
    events: ["Месечни срещи (различни локации)", "Огледален преход (21.09.2025)"],
    contact: "+359 88 600 7700",
    website: "lunenkrag.bg",
    warning: false,
    clue: "Лунен Кръг = публично прикритие на Института на Чистата формула. Участва в Огледален преход",
  },
  {
    id: "ORG-03",
    publicName: "Огледален преход",
    realName: "Съвместна операция: Братство + Чистата формула + Нощен сигнал",
    type: "СЪБИТИЙНА ОРГАНИЗАЦИЯ",
    events: ["21.09.2025 — NDK, Sofia (потвърдено)", "15.10.2025 — CANCELLED (или ПРЕМЕСТЕНО?)"],
    contact: "+359 87 500 1030",
    website: "ogledalen-prehod.net",
    warning: true,
    clue: "Огледален преход — три секти работят заедно. Лора видяна на събитие от 21.09. Събитието на 15.10 е отменено или преместено",
  },
  {
    id: "ORG-04",
    publicName: "Нощен сигнал FM",
    realName: "Нощен сигнал",
    type: "СЕКТА",
    events: ["Неофициални събирания (нощни)", "Събитие 15.10.2025 (неясно)"],
    contact: "+359 88 414 1221",
    website: "noshten-signal.net [offline]",
    warning: true,
    clue: "Нощен сигнал FM = front на Нощен сигнал. Споделя телефон с оператор Д. Михайлов",
  },
  {
    id: "ORG-05",
    publicName: "Документален архив — Balkantrace",
    realName: "Архивът на сенките",
    type: "ОНЛАЙН ОРГАНИЗАЦИЯ",
    events: ["Без публични събития"],
    contact: "N/A",
    website: "balkantrace.onion",
    warning: false,
    clue: "Balkantrace = front на Архивът на сенките. Публикува decoy GPS данни",
  },
]

export default function EventsPage() {
  const savedClues = useSavedClueIds()
  const [expanded, setExpanded] = useState<string | null>(null)

  const handleSave = (org: typeof ORGS[number]) => {
    const id = `events-org-${org.id}`
    if (savedClues.includes(id)) return
    const gs = getGameState()
    const updated = addClue(gs, {
      id, title: `[EVENTS] ${org.publicName}`,
      text: org.clue, sourceRoute: "/events",
      confidence: org.warning ? 4 : 2, status: "unverified",
    })
    saveGameState(updated)
  }

  return (
    <div className={s.page}>
      <PageHeader
        title="Events"
        accent="var(--primary)"
        site="events"
        intro="Провери кой стои зад събитията. Три секти участват в „Огледален преход“ – ключова следа по случая с Лора Костова."
      />
      <div className={s.organizations}>
        {ORGS.map((org) => {
          const isExpanded = expanded === org.id
          const isSaved = savedClues.includes(`events-org-${org.id}`)
          return (
            <article key={org.id} className={s.org}>
              <button
                type="button"
                className={s.heading}
                aria-expanded={isExpanded}
                aria-controls={org.id}
                onClick={() => setExpanded(isExpanded ? null : org.id)}
              >
                <span>
                  <span className={s.type}>
                    {org.warning && <TriangleAlert size={14} aria-label="Внимание" />}
                    {org.type}
                  </span>
                  <strong>{org.publicName}</strong>
                  <span className={s.real}>Реална организация · {org.realName}</span>
                </span>
                {isSaved && <Check size={18} className={s.saved} aria-label="Запазено" />}
                <ChevronDown size={20} aria-hidden />
              </button>
              <div id={org.id} hidden={!isExpanded} className={s.details}>
                <dl>
                  <div>
                    <dt>Събития</dt>
                    {org.events.map((event) => <dd key={event}>{event}</dd>)}
                  </div>
                  <div>
                    <dt>Контакт</dt>
                    <dd>{org.contact}</dd>
                    <dd>{org.website}</dd>
                  </div>
                </dl>
                <p>{org.clue}</p>
                <button type="button" disabled={isSaved} onClick={() => handleSave(org)}>
                  {isSaved ? <><Check size={16} />Запазено</> : <><Bookmark size={16} />Запази улика</>}
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
