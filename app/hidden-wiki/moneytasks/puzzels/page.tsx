"use client"

import { PageHeader } from "@/components/tor/ui"
import { TaskList } from "@/components/hc/task-list"

const ACCENT = "#FFB000"

export default function PuzzelsPage() {
  return (
    <div style={{ maxWidth: 820, margin: "0 auto" }}>
      <PageHeader title="Puzzles" accent={ACCENT} intro="Потърси отговорите в Trace-node / Terminal и в изтеклите файлове от Leaks." />
      <TaskList category="puzzels" />
    </div>
  )
}
