import type { Metadata } from 'next'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource-variable/onest'
import '@fontsource-variable/oswald'
import { Analytics } from '@vercel/analytics/next'
import { HcProvider } from '@/lib/hc/client'
import { MarketProvider } from '@/lib/blackmarket/client'
import './globals.css'

export const metadata: Metadata = {
  title: 'HIDDEN WIKI',
  description: 'Разследване. Декриптиране. Истината чака.',
  icons: { icon: '/signal.svg' },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="bg">
      <body className="font-mono antialiased bg-background text-foreground">
        <HcProvider><MarketProvider>{children}</MarketProvider></HcProvider>
        <Analytics />
      </body>
    </html>
  )
}
