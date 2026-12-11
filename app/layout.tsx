// app/layout.tsx
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { cookies } from 'next/headers';
import './globals.css';
import Registry from './registry';
import ThemeProvider from './theme-provider';
import { ThemeModeProvider } from './context/ThemeModeContext';
import { AuthProvider } from './context/AuthContext';
import NotificationListener from './components/notifications/NotificationListener';
import { LanguageProvider } from './i18n/LanguageContext';
import { FeedbackProvider } from './components/ui/Feedback';
import { DEFAULT_LANG, LANG_COOKIE, type Lang } from './i18n/messages';

// Open Sans, self-hosted (no request to Google Fonts at build or run time).
const openSans = localFont({
  src: [
    { path: './fonts/OpenSans-400Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/OpenSans-500Medium.woff2', weight: '500', style: 'normal' },
    { path: './fonts/OpenSans-600SemiBold.woff2', weight: '600', style: 'normal' },
    { path: './fonts/OpenSans-700Bold.woff2', weight: '700', style: 'normal' },
    { path: './fonts/OpenSans-800ExtraBold.woff2', weight: '800', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-open-sans',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://wingapro.com';
const SITE_NAME = 'WingaPro';
const SITE_TAGLINE = 'Vifurushi vya Data — Haraka, Salama na Nafuu';
const SITE_DESCRIPTION =
  'Nunua vifurushi vya data vya Vodacom, Airtel, Mixx by Yas na Halotel Tanzania. Lipa kwa pesa ya simu na upokee data papo hapo ukiwa na WingaPro.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  generator: 'Next.js',
  keywords: [
    'data bundles',
    'Tanzania',
    'Halotel',
    'Tigo',
    'Vodacom',
    'Airtel',
    'WingaPro',
    'buy data',
    'data bundles Tanzania',
    'mobile data',
    'M-Pesa',
    'Halopesa',
    'Mixx by Yas',
    'vifurushi vya data',
    'bando',
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'Telecommunications',

  alternates: {
    canonical: '/',
    languages: {
      'en-TZ': '/',
      'sw-TZ': '/',
    },
  },

  openGraph: {
    type: 'website',
    locale: 'sw_TZ',
    alternateLocale: ['en_TZ'],
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: '/images/wingapro.webp',
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — Data Bundles Made Easy`,
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: ['/images/wingapro.webp'],
    creator: '@wingapro',
  },

  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/images/wingapro.webp', type: 'image/webp', sizes: '512x512' },
    ],
    apple: '/images/wingapro.webp',
    shortcut: '/favicon.ico',
  },

  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  // Optional: add your Google Search Console verification code here once you have it
  // verification: {
  //   google: 'YOUR_GOOGLE_VERIFICATION_TOKEN',
  //   other: {
  //     'msvalidate.01': 'YOUR_BING_VERIFICATION_TOKEN',
  //   },
  // },

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8FAFC' },
    { media: '(prefers-color-scheme: dark)',  color: '#0E1526' },
  ],
  colorScheme: 'light dark',
};

// Organization + WebSite structured data (rendered in <head>)
const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/images/wingapro.webp`,
  description: SITE_DESCRIPTION,
  foundingDate: '2024',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Dar es Salaam',
    addressCountry: 'TZ',
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: '+255-626-280-497',
      contactType: 'customer service',
      email: 'support@wingapro.com',
      areaServed: 'TZ',
      availableLanguage: ['en', 'sw'],
    },
  ],
  sameAs: [
    // Add your social profiles once ready:
    // 'https://www.facebook.com/wingapro',
    // 'https://www.instagram.com/wingapro',
    // 'https://twitter.com/wingapro',
  ],
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: 'sw-TZ',
  publisher: {
    '@type': 'Organization',
    name: SITE_NAME,
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const saved = cookieStore.get(LANG_COOKIE)?.value;
  const lang: Lang = saved === 'en' || saved === 'sw' ? saved : DEFAULT_LANG;

  return (
    <html
      lang={lang}
      className={openSans.variable}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <head>
        {/* Theme flash prevention — runs before React hydrates */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('wingapro-theme');
                  var mode = (saved === 'dark' || saved === 'light') ? saved : 'light';
                  document.documentElement.setAttribute('data-theme', mode);
                  document.documentElement.style.colorScheme = mode;
                } catch (e) {}
              })();
            `,
          }}
        />

        {/* Organization structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c'),
          }}
        />

        {/* WebSite structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd).replace(/</g, '\\u003c'),
          }}
        />
      </head>
      <body>
        <Registry>
          <ThemeModeProvider>
            <ThemeProvider>
              <LanguageProvider initialLang={lang}>
                <FeedbackProvider>
                  <AuthProvider>
                    <NotificationListener />
                    {children}
                  </AuthProvider>
                </FeedbackProvider>
              </LanguageProvider>
            </ThemeProvider>
          </ThemeModeProvider>
        </Registry>
      </body>
    </html>
  );
}