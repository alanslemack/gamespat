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
  Rakkas,
  Reem_Kufi,
  Pacifico,
  Cormorant_Garamond,
  Pinyon_Script,
  Bangers,
  Comic_Neue,
  Great_Vibes,
  Oswald,
  Press_Start_2P,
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
  style: ['normal', 'italic'],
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

const rakkas = Rakkas({
  weight: ['400'],
  subsets: ['arabic', 'latin'],
  variable: '--font-pb-rakkas',
  display: 'swap',
});

const reemKufi = Reem_Kufi({
  weight: ['700'],
  subsets: ['arabic', 'latin'],
  variable: '--font-pb-reem-kufi',
  display: 'swap',
});

const pacifico = Pacifico({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-pb-pacifico',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  weight: ['600', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-pb-cormorant',
  display: 'swap',
});

const pinyon = Pinyon_Script({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-pb-pinyon',
  display: 'swap',
});

const bangers = Bangers({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-pb-bangers',
  display: 'swap',
});

const comicNeue = Comic_Neue({
  weight: ['700'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-pb-comic-neue',
  display: 'swap',
});

const greatVibes = Great_Vibes({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-pb-great-vibes',
  display: 'swap',
});

const oswald = Oswald({
  weight: ['500', '600'],
  subsets: ['latin'],
  variable: '--font-pb-oswald',
  display: 'swap',
});

const pressStart2p = Press_Start_2P({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-pb-pixel',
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
      className={`${montserrat.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${plusJakarta.variable} ${permanentMarker.variable} ${caveat.variable} ${playfair.variable} ${outfit.variable} ${bebasNeue.variable} ${rakkas.variable} ${reemKufi.variable} ${pacifico.variable} ${cormorant.variable} ${pinyon.variable} ${bangers.variable} ${comicNeue.variable} ${greatVibes.variable} ${oswald.variable} ${pressStart2p.variable}`}
    >
      {children}
    </div>
  );
}
