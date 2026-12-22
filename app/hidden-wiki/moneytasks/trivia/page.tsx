"use client"

import { PageHeader } from "@/components/tor/ui"
import { TaskList } from "@/components/hc/task-list"

const ACCENT = "#FF6B33"

export default function TriviaPage() {
  return (
    <div style={{ maxWidth: 820, margin: "0 auto" }}>
      <PageHeader title="Trivia" accent={ACCENT} intro="Прочети досиетата в Cult и отговори с име или ключова дума." />
      <TaskList category="trivia" />
    </div>
  )
}
