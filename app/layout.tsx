// app/layout.tsx
// ─────────────────────────────────────────────────────────────
// Root layout: wraps the entire app with the RFQ Cart provider
// and applies global fonts + base Tailwind styles.
// ─────────────────────────────────────────────────────────────

import type { Metadata } from 'next';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { RfqCartProvider } from '@/context/RfqCartContext';
import './globals.css';

// ── Fonts ──────────────────────────────────────────────────
// Cormorant Garamond: editorial serif for headings — evokes craft and heritage
// Jost: clean geometric sans for body/UI text
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '600'],
  variable: '--font-cormorant',
});

const jost = Jost({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-jost',
});

export const metadata: Metadata = {
  title: 'Adega Creations | Request a Quote',
  description:
    'Browse the Adega Creations catalog and submit a custom inquiry for pricing and delivery.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <body className="bg-stone-50 text-stone-800 font-jost antialiased">
        <RfqCartProvider>
          {children}
        </RfqCartProvider>
        <Analytics />
      </body>
    </html>
  );
}
