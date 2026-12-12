import type { CSSProperties, ReactNode } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import s from "./ui.module.css"

export function PageHeader({
  title,
  accent = "#00FF41",
  kicker,
  intro,
  aside,
}: {
  title: string
  accent?: string
  /** Plain-text kickers ("SITE // PAGE") are decorative and not shown; JSX kickers carry content and are. */
  kicker?: ReactNode
  intro?: ReactNode
  aside?: ReactNode
  /** Kept for compatibility with existing pages; the title no longer glitches. */
  intensity?: "low" | "medium" | "high"
}) {
  const showKicker = kicker != null && typeof kicker !== "string"
  return (
    <header className={s.header} style={{ "--accent": accent } as CSSProperties}>
      {showKicker && <div className={s.kicker}>{kicker}</div>}
      <div className={s.titleRow}>
        <h1 className={s.title}>{title}</h1>
        {aside && <div className={s.aside}>{aside}</div>}
      </div>
      {intro && <div className={s.intro}>{intro}</div>}
    </header>
  )
}

export function SectionTitle({
  title,
  meta,
  accent = "#00FF41",
}: {
  title: string
  /** Kept for compatibility; section numbers are no longer shown. */
  index?: string
  meta?: ReactNode
  accent?: string
}) {
  return (
    <div className={s.section} style={{ "--accent": accent } as CSSProperties}>
      <h2 className={s.sectionTitle}>{title}</h2>
      <span className={s.sectionRule} />
      {meta && <span className={s.sectionMeta}>{meta}</span>}
    </div>
  )
}

export function ProgressPips({
  done,
  total,
  label,
  accent = "#00FF41",
}: {
  done: number
  total: number
  label?: string
  accent?: string
}) {
  return (
    <div className={s.pips} style={{ "--accent": accent } as CSSProperties}>
      <div className={s.pipRow}>
        {Array.from({ length: total }, (_, i) => (
          <i key={i} data-on={i < done ? "" : undefined} />
        ))}
      </div>
      <span>
        <b>
          {done}/{total}
        </b>{" "}
        {label?.toLowerCase()}
      </span>
    </div>
  )
}

export function StatStrip({
  items,
  accent = "#00FF41",
}: {
  items: { label: string; value: ReactNode; color?: string }[]
  accent?: string
}) {
  return (
    <dl className={s.stats} style={{ "--accent": accent } as CSSProperties}>
      {items.map((item) => (
        <div key={item.label} className={s.stat}>
          <dt>{item.label}</dt>
          <dd style={item.color ? { color: item.color } : undefined}>{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function PortalGrid({
  items,
  accent = "#00FF41",
}: {
  items: { label: string; href: string; desc?: ReactNode; meta?: ReactNode }[]
  accent?: string
}) {
  return (
    <div className={s.portals} style={{ "--accent": accent } as CSSProperties}>
      {items.map((item) => (
        <Link key={item.href} href={item.href} className={s.portal}>
          <div className={s.portalTop}>
            <span className={s.portalLabel}>{item.label}</span>
            {item.meta && <span className={s.portalMeta}>{item.meta}</span>}
          </div>
          {item.desc && <div className={s.portalDesc}>{item.desc}</div>}
          <ArrowRight size={18} className={s.portalArrow} />
        </Link>
      ))}
    </div>
  )
}
