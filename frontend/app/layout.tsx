import type { Metadata } from 'next';
import { Cormorant_Garamond, DM_Sans, Noto_Serif_Devanagari } from 'next/font/google';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import { AppProvider } from '@/components/providers/AppProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { PageTransitionShell } from '@/components/layout/PageTransitionShell';
import { SwaadFloatingWidget } from '@/components/swaad/SwaadFloatingWidget';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
});

const notoDevanagari = Noto_Serif_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '600'],
  variable: '--font-noto-devanagari',
});

export const metadata: Metadata = {
  title: 'RAAS – The Culinary Atlas of India | Every Flavour Has a Homeland',
  description:
    'Discover authentic regional Indian food, documented culinary heritage, local kitchens, curated food trails, Swaad AI, and real food ordering across India.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable} ${notoDevanagari.variable}`}
    >
      <body className="antialiased selection:bg-[#D5AE69]/30 selection:text-[#531F25]">
        <AppProvider>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
              <PageTransitionShell>{children}</PageTransitionShell>
            </main>
            <Footer />
            <SwaadFloatingWidget />
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
