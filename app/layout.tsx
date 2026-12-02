import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { Bangers, Bricolage_Grotesque, Geist_Mono, Source_Serif_4 } from 'next/font/google'
import { site } from '@/lib/site'
import { INTRO_FLAG, MOTION_FAILSAFE_MS } from '@/lib/motion'
import { SmoothScroll } from '@/components/motion/smooth-scroll'
import { Loader } from '@/components/motion/loader'
import { ModesProvider } from '@/components/glass/modes'
import { MangaBackdrop } from '@/components/glass/manga-backdrop'
import './globals.css'
import './glass.css'

// "Analyst report" faces: Bricolage Grotesque for titles and interface,
// Source Serif 4 for long reading, Geist Mono for code. Self-hosted by
// next/font, so the strict CSP needs no new host.
const sans = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--font-body',
  display: 'swap',
})

const serif = Source_Serif_4({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--font-serif',
  display: 'swap',
})

// Manga mode's comic display face. Not preloaded, since most visits never
// switch mode.
const manga = Bangers({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-manga',
  display: 'swap',
  preload: false,
})

const mono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-code',
  display: 'swap',
})

const title = `${site.name} | Cybersécurité & intelligence artificielle`
const description =
  "Portfolio d'Ojewumi Asaph Felix, étudiant en Licence 3 Cybersécurité et Intelligence Artificielle à l'ESATIC (Abidjan). Détection de fraude sur graphe, analyses de données publiques ivoiriennes, applications web et mobiles. Disponible pour un stage."

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: title,
    template: `%s | ${site.shortName}`,
  },
  description,
  applicationName: site.shortName,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    'Ojewumi Asaph Felix',
    'Asaph Felix',
    'cybersécurité',
    'intelligence artificielle',
    'analyse de données',
    'ESATIC',
    'Abidjan',
    'stage',
    'portfolio',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'profile',
    locale: 'fr_FR',
    url: site.url,
    siteName: site.shortName,
    title,
    description,
    firstName: 'Asaph Felix',
    lastName: 'Ojewumi',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Ojewumi Asaph Felix, cybersécurité et intelligence artificielle',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
  formatDetection: { telephone: false },
  // Icons come from app/icon.svg and app/apple-icon.png, fingerprinted by
  // Next so browsers never keep a stale favicon.
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#eef4fc' },
    { media: '(prefers-color-scheme: dark)', color: '#070f1d' },
  ],
  colorScheme: 'light dark',
}

// Runs before first paint so a stored or system dark theme never flashes light.
const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark');var m=localStorage.getItem('mode');if(m==='manga')document.documentElement.classList.add(m)}catch(e){}`

// Also before first paint: html.motion lets the CSS hold the hero in its
// entrance pose and html.intro shows the curtain. Without JavaScript or with
// reduced motion neither class exists, so everything is simply visible. The
// timer lifts both if the page never hydrates.
const motionScript = `(function(){var h=document.documentElement;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;h.classList.add('motion');var s;try{s=sessionStorage.getItem('${INTRO_FLAG}')}catch(e){}if(!s)h.classList.add('intro');setTimeout(function(){if(!('motionReady' in h.dataset))h.classList.remove('motion','intro')},${MOTION_FAILSAFE_MS})})()`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // data-scroll-behavior tells Next to suspend the CSS smooth scroll
    // during route changes; without it, arriving on /#section from a
    // project page overshot the section by several hundred pixels.
    <html lang="fr" className={`${sans.variable} ${serif.variable} ${mono.variable} ${manga.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript + ';' + motionScript }} />
      </head>
      <body className="bg-background pb-20 text-foreground antialiased md:pb-0">
        <ModesProvider>
          <Loader />
          <a href="#contenu" className="skip-link">
            Aller au contenu
          </a>
          <MangaBackdrop />
          {children}
          <SmoothScroll />
        </ModesProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
