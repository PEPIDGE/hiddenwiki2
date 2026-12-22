"use client"

import { useCallback, useEffect, useState } from "react"

// Layout preferences only. Progress and clues stay in the player's server session.
export function useStoredFlag(key: string, fallback: boolean): [boolean, (value: boolean) => void] {
  const [value, setValue] = useState(fallback)
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key)
      if (stored === "1" || stored === "0") setValue(stored === "1")
    } catch {}
  }, [key])

  const set = useCallback((next: boolean) => {
    setValue(next)
    try {
      window.localStorage.setItem(key, next ? "1" : "0")
    } catch {}
  }, [key])
  return [value, set]
}
