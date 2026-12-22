"use client"

import { useState } from "react"
import Link from "next/link"
import * as AlertDialog from "@radix-ui/react-alert-dialog"
import { ArrowUpRight, ChevronDown, FolderSearch, Search, Trash2, X } from "lucide-react"
import { getGameState, removeClue, resolveClueRoute, ROUTES_CONFIG, type Clue } from "@/lib/game-state"
import { SITE_META, pageName } from "./site-meta"
import s from "./evidence.module.css"

interface EvidenceProps {
  clues: Clue[]
  onClose: () => void
  onNavigate: () => void
}

export function EvidenceBoard({ clues, onClose, onNavigate }: EvidenceProps) {
  const [query, setQuery] = useState("")
  const search = query.trim().toLowerCase()
  const results = [...clues].reverse().filter((clue) =>
    !search || [clue.title, clue.text, clue.sourceRoute].some((value) => value.toLowerCase().includes(search))
  )

  return (
    <aside className={s.board} aria-label="Досие с улики">
      <div className={s.head}>
        <h2 className={s.title}>Досие с улики <span>{clues.length}</span></h2>
        <button type="button" className={s.close} onClick={onClose} aria-label="Скрий уликите" title="Скрий уликите (Esc)">
          <X size={21} />
        </button>
      </div>

      {clues.length === 0 ? (
        <div className={s.empty}>
          <FolderSearch size={42} strokeWidth={1.3} aria-hidden />
          <h3>Още нямаш улики</h3>
          <p>Запази улика от някой сайт и ще можеш да я прегледаш тук.</p>
        </div>
      ) : (
        <>
          {(clues.length >= 5 || query) && (
            <label className={s.search}>
              <Search size={17} aria-hidden />
              <input
                type="search"
                placeholder="Търси в уликите"
                aria-label="Търси в уликите"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && query) {
                    event.preventDefault()
                    setQuery("")
                  }
                }}
              />
            </label>
          )}
          <ul className={s.list}>
            {results.map((clue) => <ClueItem key={clue.id} clue={clue} onNavigate={onNavigate} />)}
            {!results.length && <li className={s.noResults} role="status">Няма намерени улики.</li>}
          </ul>
        </>
      )}
    </aside>
  )
}

function ClueItem({ clue, onNavigate }: { clue: Clue; onNavigate: () => void }) {
  const route = resolveClueRoute(clue.sourceRoute)
  const site = ROUTES_CONFIG.find((entry) => route.startsWith(entry.path))
  const meta = site && SITE_META[site.id]
  const sub = site ? route.slice(site.path.length) : ""
  const title = clue.title.replace(/^\[[^\]]+\]\s*/, "") || clue.title

  return (
    <li className={s.item} data-site={site?.id}>
      <details>
        <summary>
          <span>
            <span className={s.source}>
              {meta && <meta.icon size={14} aria-hidden />}
              {meta?.name ?? "Hidden Wiki"}{sub && ` / ${pageName(sub)}`}
            </span>
            <span className={s.clueTitle}>{title}</span>
          </span>
          <ChevronDown size={18} aria-hidden />
        </summary>
        <p className={s.text}>{clue.text}</p>
        <div className={s.actions}>
          <Link href={{ pathname: route, query: { clue: clue.id } }} onNavigate={onNavigate}>
            Към източника <ArrowUpRight size={16} aria-hidden />
          </Link>
          <AlertDialog.Root>
            <AlertDialog.Trigger className={s.remove} aria-label="Изтрий уликата" title="Изтрий уликата">
              <Trash2 size={17} />
            </AlertDialog.Trigger>
            <AlertDialog.Portal>
              <AlertDialog.Overlay className={s.overlay} />
              <AlertDialog.Content className={s.dialog}>
                <AlertDialog.Title>Да изтрия ли уликата?</AlertDialog.Title>
                <AlertDialog.Description>
                  <span>{clue.title}</span>
                  Уликата ще бъде премахната от досието ти.
                </AlertDialog.Description>
                <div className={s.dialogActions}>
                  <AlertDialog.Cancel>Откажи</AlertDialog.Cancel>
                  <AlertDialog.Action
                    className={s.danger}
                    onClick={() => removeClue(getGameState(), clue.id)}
                  >
                    Изтрий
                  </AlertDialog.Action>
                </div>
              </AlertDialog.Content>
            </AlertDialog.Portal>
          </AlertDialog.Root>
        </div>
      </details>
    </li>
  )
}
