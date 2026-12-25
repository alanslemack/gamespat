import type { Metadata } from 'next';
import {
  Press_Start_2P,
  Space_Mono,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';

const pressStart2P = Press_Start_2P({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-press-start',
  display: 'swap',
});

const spaceMono = Space_Mono({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-space-mono',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  weight: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:3000');

const siteTitle =
  'GAMES PAT 29 KARAKTER LUHUR — BY GENMATEK STUDIO X ALANSLEBEWW';
const siteDescription =
  'Permainan interaktif 29 Karakter Luhur oleh Genmatek Studio x Alanslebeww.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  icons: {
    icon: '/icon.jpg?v=3',
    shortcut: '/icon.jpg?v=3',
    apple: '/icon.jpg?v=3',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'GAMES PAT 29 KARAKTER LUHUR',
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'GAMES PAT 29 KARAKTER LUHUR — BY GENMATEK STUDIO X ALANSLEBEWW',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: ['/og-image.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${pressStart2P.variable} ${spaceMono.variable} ${plusJakartaSans.variable}`}
    >
      <body className="min-h-screen antialiased bg-[#253185] text-[#0B0D17]">
        {children}
      </body>
    </html>
  );
}
