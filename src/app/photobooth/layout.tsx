import type { Metadata } from 'next';
import {
  Montserrat,
  Space_Grotesk,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Permanent_Marker,
  Caveat,
  Playfair_Display,
  Outfit,
  Bebas_Neue,
} from 'next/font/google';

const montserrat = Montserrat({
  weight: ['700', '800'],
  subsets: ['latin'],
  variable: '--font-pb-montserrat',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  weight: ['700'],
  subsets: ['latin'],
  variable: '--font-pb-space-grotesk',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  weight: ['500', '700'],
  subsets: ['latin'],
  variable: '--font-pb-jetbrains',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  weight: ['600', '700'],
  subsets: ['latin'],
  variable: '--font-pb-jakarta',
  display: 'swap',
});

const permanentMarker = Permanent_Marker({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-pb-marker',
  display: 'swap',
});

const caveat = Caveat({
  weight: ['700'],
  subsets: ['latin'],
  variable: '--font-pb-caveat',
  display: 'swap',
});

const playfair = Playfair_Display({
  weight: ['700'],
  subsets: ['latin'],
  variable: '--font-pb-playfair',
  display: 'swap',
});

const outfit = Outfit({
  weight: ['800', '900'],
  subsets: ['latin'],
  variable: '--font-pb-outfit',
  display: 'swap',
});

const bebasNeue = Bebas_Neue({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-pb-bebas',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PHOTOBOOTH • GENERUSTASIK — BY GENMATEK STUDIO X ALAMSLEBEWW',
  description:
    'Photobooth digital Pengajian Malam Tahun Baru • ProfesionalReligius • Generustasik.',
};

export default function PhotoboothLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${montserrat.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${plusJakarta.variable} ${permanentMarker.variable} ${caveat.variable} ${playfair.variable} ${outfit.variable} ${bebasNeue.variable}`}
    >
      {children}
    </div>
  );
}
