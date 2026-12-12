"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { X } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import {
  getGameState,
  saveGameState,
  removeClue,
  resolveClueRoute,
  type Clue,
  type GameState,
} from "@/lib/game-state"
import s from "./evidence.module.css"

export function EvidenceBoard({ onClose }: { onClose?: () => void }) {
  const [state, setState] = useState<GameState | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Clue | null>(null)
  const router = useRouter()

  useEffect(() => {
    setState(getGameState())
    const interval = setInterval(() => setState(getGameState()), 1500)
    return () => clearInterval(interval)
  }, [])

  const goToClue = (clue: Clue) => {
    const route = resolveClueRoute(clue.sourceRoute)
    router.push(`${route}?clue=${encodeURIComponent(clue.id)}`)
  }

  const confirmDelete = () => {
    if (!pendingDelete) return
    const updated = removeClue(getGameState(), pendingDelete.id)
    saveGameState(updated)
    setState(updated)
    setPendingDelete(null)
  }

  const clues = state?.clues ?? []

  return (
    <aside className={s.board} aria-label="Досие с улики">
      <div className={s.head}>
        <h2 className={s.title}>
          Улики <span>{clues.length}</span>
        </h2>
        {onClose && (
          <button type="button" className={s.close} onClick={onClose} aria-label="Скрий уликите">
            <X size={18} />
          </button>
        )}
      </div>

      {clues.length === 0 ? (
        <p className={s.empty}>Още нямаш улики. Запазвай находките си из сайтовете и те ще се появят тук.</p>
      ) : (
        <ul className={s.list}>
          <AnimatePresence initial={false}>
            {clues.map((clue) => (
              <motion.li
                key={clue.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className={s.item}
              >
                <button type="button" className={s.open} onClick={() => goToClue(clue)} title="Отиди до уликата">
                  <span className={s.clueTitle}>{clue.title}</span>
                  <span className={s.clueSource}>{resolveClueRoute(clue.sourceRoute).replace("/hidden-wiki", "")}</span>
                </button>
                <button
                  type="button"
                  className={s.remove}
                  onClick={(e) => {
                    e.stopPropagation()
                    setPendingDelete(clue)
                  }}
                  aria-label="Изтрий уликата"
                  title="Изтрий уликата"
                >
                  <X size={15} />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <AnimatePresence>
        {pendingDelete && (
          <ConfirmDeleteModal
            clue={pendingDelete}
            onCancel={() => setPendingDelete(null)}
            onConfirm={confirmDelete}
          />
        )}
      </AnimatePresence>
    </aside>
  )
}

function ConfirmDeleteModal({
  clue,
  onCancel,
  onConfirm,
}: {
  clue: Clue
  onCancel: () => void
  onConfirm: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel()
      if (e.key === "Enter") onConfirm()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onCancel, onConfirm])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onClick={onCancel}
      className={s.overlay}
    >
      <motion.div
        initial={{ y: 8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        onClick={(e) => e.stopPropagation()}
        className={s.dialog}
        role="alertdialog"
        aria-labelledby="delete-clue-title"
      >
        <h3 id="delete-clue-title" className={s.dialogTitle}>
          Да изтрия ли уликата?
        </h3>
        <p className={s.dialogClue}>{clue.title}</p>
        <p className={s.dialogNote}>Това не може да се върне.</p>
        <div className={s.dialogActions}>
          <button type="button" className={s.cancel} onClick={onCancel}>
            Откажи
          </button>
          <button type="button" className={s.danger} onClick={onConfirm} autoFocus>
            Изтрий
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
