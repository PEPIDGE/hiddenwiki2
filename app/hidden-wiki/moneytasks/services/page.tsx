"use client"

import { PageHeader } from "@/components/tor/ui"
import { TaskList } from "@/components/hc/task-list"

const ACCENT = "#A4FF52"

export default function ServicesPage() {
  return (
    <div style={{ maxWidth: 820, margin: "0 auto" }}>
      <PageHeader title="Services" accent={ACCENT} intro="Проучи следите в Leaks и Red Room. Подай решението си, за да получиш Hidden Coins." />
      <TaskList category="services" />
    </div>
  )
}
