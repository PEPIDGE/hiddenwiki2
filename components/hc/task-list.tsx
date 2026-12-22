"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowUpRight, CircleCheck, Lightbulb } from "lucide-react"
import s from "./tasks.module.css"
import { usePlayer } from "@/lib/hc/client"
import type { PublicTask } from "@/lib/hc/types"

const DIFF: Record<string, string> = { EASY: "var(--primary)", MEDIUM: "#eec275", HARD: "#ff9178" }

export function TaskList({ category }: { category: PublicTask["category"] }) {
  const { tasks, authenticated } = usePlayer()
  const items = useMemo(() => tasks.filter((t) => t.category === category), [tasks, category])

  if (!authenticated) {
    return (
      <div className={s.empty}>
        Влез с код за достъп, за да събираш Hidden Coins от тези задачи.
      </div>
    )
  }

  return (
    <div className={s.tasks}>
      {items.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  )
}

function TaskCard({ task }: { task: PublicTask }) {
  const { player, claim } = usePlayer()
  const done = player?.completedTasks.includes(task.id) ?? false

  const [answer, setAnswer] = useState("")
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null)
  const [showHint, setShowHint] = useState(false)

  const submit = async () => {
    if (busy || done || !answer.trim()) return
    setBusy(true)
    setMsg(null)
    const res = await claim(task.id, answer.trim())
    setBusy(false)
    if (res.ok && res.outcome === "correct") {
      setMsg({ kind: "ok", text: `+${res.reward} HC добавени!` })
      setAnswer("")
    } else if (res.outcome === "already") {
      setMsg({ kind: "ok", text: "Вече е взето." })
    } else {
      setMsg({ kind: "err", text: res.error ?? "Грешен отговор." })
    }
  }

  const diffColor = DIFF[task.difficulty] ?? "#cccccc"

  return (
    <article id={task.id} className={s.task} data-done={done || undefined}>
      <div className={s.meta}>
        <span style={{ color: diffColor }}>{task.difficulty}</span>
        <span>{task.id}</span>
        <strong>+{task.reward} HC</strong>
      </div>
      <h2>{done && <CircleCheck size={18} aria-hidden />}{task.title}</h2>
      <p>{task.brief}</p>

      {task.requires.length > 0 && (
        <div className={s.links}>
          {task.requires.map((route) => (
            <Link key={route} href={route}>
              {route.replace("/hidden-wiki", "")} <ArrowUpRight size={14} aria-hidden />
            </Link>
          ))}
        </div>
      )}

      {!done ? (
        <>
          <form onSubmit={(event) => { event.preventDefault(); void submit() }}>
            <input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder={task.answerLabel}
              aria-label={task.answerLabel}
              aria-invalid={msg?.kind === "err"}
            />
            <button type="submit" disabled={busy || !answer.trim()}>
              {busy ? "…" : "ПОДАЙ"}
            </button>
          </form>

          <button type="button" className={s.hint} aria-expanded={showHint} onClick={() => setShowHint(!showHint)}>
            <Lightbulb size={15} aria-hidden /> {showHint ? "Скрий подсказката" : "Покажи подсказка"}
          </button>
          {showHint && <p className={s.tip}>{task.answerHint}</p>}
        </>
      ) : (
        <div className={s.done}>
          {task.id === "bm-dead-drop" ? <Link href="/hidden-wiki/blackmarket">BLACKMARKET Е ОТКЛЮЧЕН → ВЛЕЗ</Link> : "НАГРАДАТА Е ПОЛУЧЕНА"}
        </div>
      )}

      <AnimatePresence>
        {msg && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={s.message}
            role="status"
            data-error={msg.kind === "err" || undefined}
          >
            {msg.text}
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}
