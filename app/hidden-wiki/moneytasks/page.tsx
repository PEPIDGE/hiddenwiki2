"use client"

import Link from "next/link"
import { ArrowUpRight, BriefcaseBusiness, Brain, Puzzle, LockKeyhole, UnlockKeyhole } from "lucide-react"
import { PageHeader, PortalGrid, StatStrip } from "@/components/tor/ui"
import { usePlayer } from "@/lib/hc/client"
import { MARKET_MISSION } from "@/lib/blackmarket/catalog"
import s from "./missions.module.css"

const CATEGORIES = [
  { slug: "services", icon: BriefcaseBusiness, label: "Services", desc: "Разследвай договори и свързвай записи от различни сайтове." },
  { slug: "puzzels", icon: Puzzle, label: "Puzzles", desc: "Разчети шифри и потърси повтарящи се следи в Trace-node." },
  { slug: "trivia", icon: Brain, label: "Trivia", desc: "Отговори на въпроси за сектите от досиетата в Cult." },
]

export default function MoneyTasksPage() {
  const { player, tasks, coins } = usePlayer()
  const completed = new Set(player?.completedTasks)
  const unlocked = completed.has(MARKET_MISSION)
  const done = tasks.filter((task) => completed.has(task.id)).length
  const earnable = tasks.reduce((sum, task) => sum + task.reward, 0)
  const categories = CATEGORIES.map(({ slug, icon: Icon, label, desc }) => {
    const group = tasks.filter((task) => task.category === slug)
    return {
      icon: <Icon size={22} strokeWidth={1.6} />,
      label, desc,
      href: `/hidden-wiki/moneytasks/${slug}`,
      meta: `${group.filter((task) => completed.has(task.id)).length}/${group.length}`,
    }
  })

  return (
    <div className={s.page}>
      <PageHeader
        title="Moneytasks"
        site="moneytasks"
        accent="var(--primary)"
        intro="Избери мисия, проследи уликите и подай отговор, за да спечелиш Hidden Coins."
      />
      <StatStrip items={[
        { label: "Баланс", value: `${coins.toLocaleString("bg-BG")} HC`, color: "#eec275" },
        { label: "Изпълнени", value: `${done}/${tasks.length}` },
        { label: "Общо награди", value: `${earnable} HC` },
      ]} />

      <Link
        href={unlocked ? "/hidden-wiki/blackmarket" : `/hidden-wiki/moneytasks/services#${MARKET_MISSION}`}
        className={s.feature}
      >
        {unlocked ? <UnlockKeyhole size={21} /> : <LockKeyhole size={21} />}
        <div>
          <strong>{unlocked ? "Blackmarket е отключен" : "Специална мисия · Некро пощенско клеймо"}</strong>
          <p>{unlocked ? "Отвори Blackmarket" : "Отключи Blackmarket и вземи 50 HC за първата си услуга."}</p>
        </div>
        <ArrowUpRight size={19} />
      </Link>
      <PortalGrid items={categories} accent="var(--primary)" />
      <details className={s.info}>
        <summary>Как се събират Hidden Coins?</summary>
        <p>Всяка задача сочи към страници, които можеш да проучиш. Подай решението си в полето под задачата. След проверка на сървъра получаваш наградата еднократно.</p>
        <p>Монетите, уликите и отключените страници се пазят към личния ти код. Hidden Coins са вътрешна валута и не могат да се теглят.</p>
      </details>
    </div>
  )
}
