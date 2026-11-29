import type { Metadata, Viewport } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'
import SiteChrome from '@/components/SiteChrome'
import WhatsAppIcon from '@/components/WhatsAppIcon'
import { LangProvider } from '@/components/LangProvider'
import { getLang } from '@/lib/i18n/server'
import { makeT } from '@/lib/i18n'

export const viewport: Viewport = {
  themeColor: '#E10600',
}

export const metadata: Metadata = {
  title: 'Beira F1',
  description: 'A liga de previsões F1 da Beira, Moçambique. Fundada em 2021.',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/logos/beira-f1.png', type: 'image/png' },
    ],
    apple: '/logos/beira-f1.png',
    shortcut: '/logos/beira-f1.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Beira F1',
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang()
  const t = makeT(lang)
  return (
    <html lang={lang}>
      <head>
        <link rel="icon" href="/logos/beira-f1.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logos/beira-f1.png" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="min-h-screen bg-f1dark text-white antialiased">
        <LangProvider lang={lang}>
        <SiteChrome
          navbar={<Navbar />}
          footer={
          <footer className="text-center text-gray-500 text-sm py-8 mt-12 space-y-1.5">
            <p>{t('footer.line')}</p>
            <p>
              {t('footer.devBy')} <span className="text-gray-400">Harishkumar Naunitlal</span>
            </p>
            <p className="flex items-center justify-center gap-4 flex-wrap">
              <a
                href="mailto:info@beiraf1fanatics.com"
                className="text-gray-400 hover:text-white transition-colors underline underline-offset-2"
              >
                info@beiraf1fanatics.com
              </a>
              <a
                href="https://wa.me/258825029170"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-gray-400 hover:text-green-400 transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5" /> +258 82 502 9170
              </a>
            </p>
          </footer>
          }
        >
          {children}
        </SiteChrome>
        </LangProvider>
      </body>
    </html>
  )
}
