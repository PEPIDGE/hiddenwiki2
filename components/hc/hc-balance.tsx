"use client"

import Link from "next/link"
import { Coins } from "lucide-react"
import { usePlayer } from "@/lib/hc/client"
import s from "@/components/tor/shell.module.css"

// Hidden Coin balance for the top bar. Name and logout live in the sidebar.
export function HcBalance() {
  const { authenticated, coins } = usePlayer()

  if (!authenticated) {
    return (
      <Link href="/login" className={s.btn}>
        Вход
      </Link>
    )
  }

  return (
    <Link href="/hidden-wiki/moneytasks" className={s.coins} title="Hidden Coins: отвори мисиите">
      <Coins className={s.coinMark} size={17} aria-hidden />
      {coins.toLocaleString("bg-BG")}
      <span className={s.coinUnit}>HC</span>
    </Link>
  )
}
