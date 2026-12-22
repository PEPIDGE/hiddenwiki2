import { Car, CreditCard, Files, Images, KeyRound } from "lucide-react"
import { PageHeader, PortalGrid } from "@/components/tor/ui"

const ACCENT = "#FFB000"

const PAGES = [
  { icon: <Files size={23} strokeWidth={1.6} />, label: "Docs",      href: "/hidden-wiki/leaks/docs",      desc: "Изтекли документи, организационни файлове" },
  { icon: <Images size={23} strokeWidth={1.6} />, label: "Archive",   href: "/hidden-wiki/leaks/archive",   desc: "Снимки, кадри, Захарна фабрика" },
  { icon: <Car size={23} strokeWidth={1.6} />, label: "Vehicles",  href: "/hidden-wiki/leaks/vehicles",  desc: "Регистрирани превозни средства" },
  { icon: <CreditCard size={23} strokeWidth={1.6} />, label: "Cards",     href: "/hidden-wiki/leaks/cards",     desc: "Изтекли дебитни карти и транзакции" },
  { icon: <KeyRound size={23} strokeWidth={1.6} />, label: "Passwords", href: "/hidden-wiki/leaks/passwords", desc: "Хеширани и обикновени пароли" },
]

export default function LeaksPage() {
  return (
    <div style={{ maxWidth: 1080, margin: "0 auto" }}>
      <PageHeader
        title="LEAKS"
        site="leaks"
        accent={ACCENT}
        kicker={`DATA DUMP // ${PAGES.length} КАТЕГОРИИ`}
        intro="Избери категория изтекли данни."
      />
      <PortalGrid items={PAGES} accent={ACCENT} />
    </div>
  )
}
