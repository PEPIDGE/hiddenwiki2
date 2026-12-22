"use client"

import Link from "next/link"
import { ArrowUpRight, LayoutGrid, List, Lock } from "lucide-react"
import { useSites } from "@/components/tor/use-sites"
import { SiteArt } from "@/components/tor/ui"
import { Masthead } from "@/components/tor/masthead"
import { useStoredFlag } from "@/hooks/use-stored-flag"
import s from "./hub.module.css"

export default function HiddenWikiPage() {
  const sites = useSites()
  const [list, setList] = useStoredFlag("hw:directory-list", false)

  return (
    <div className={s.page} data-directory>
      <Masthead />
      <section aria-labelledby="directory-title">
        <div className={s.toolbar}>
          <h2 id="directory-title">Директория</h2>
          <span className={s.total}>[{String(sites.length).padStart(2, "0")}]</span>
          <div className={s.views} role="group" aria-label="Изглед">
            <button type="button" onClick={() => setList(false)} aria-pressed={!list} aria-label="Мрежа" title="Мрежа">
              <LayoutGrid size={17} />
            </button>
            <button type="button" onClick={() => setList(true)} aria-pressed={list} aria-label="Списък" title="Списък">
              <List size={19} />
            </button>
          </div>
        </div>

        <div className={s.grid} data-list={list || undefined}>
          {sites.map(({ id, path, unlocked, name, blurb }, index) => (
            <Link
              key={id}
              href={path}
              className={s.card}
              data-locked={!unlocked || undefined}
            >
              <span className={s.index} aria-hidden>{String(index + 1).padStart(2, "0")}</span>
              <SiteArt site={id} className={s.art} />
              <div className={s.copy}>
                <h3>{name}</h3>
                <p>{unlocked ? blurb : "Отключи с мисия в Moneytasks"}</p>
              </div>
              {unlocked ? (
                <ArrowUpRight size={19} className={s.arrow} aria-hidden />
              ) : (
                <Lock size={16} className={s.arrow} aria-label="Заключено" />
              )}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
