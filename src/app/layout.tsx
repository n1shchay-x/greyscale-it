import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, Plus_Jakarta_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const displaySerif = Instrument_Serif({
  weight: '400',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-display',
});

const jakartaSans = Plus_Jakarta_Sans({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-sans',
});

const plexMono = IBM_Plex_Mono({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-mono',
});

export const viewport: Viewport = {
  themeColor: '#F4F3EF',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'greyscale it. — Tactile Pixel & Dithering Lab',
  description:
    'Drop any photo, GIF, or 1–10s clip and render iconic greyscale pixel aesthetics right in your browser.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displaySerif.variable} ${jakartaSans.variable} ${plexMono.variable}`}
    >
      <body className="min-h-screen bg-[#F4F3EF] text-[#141414] antialiased selection:bg-[#141414] selection:text-[#F4F3EF]">
        {children}
      </body>
    </html>
  );
}
