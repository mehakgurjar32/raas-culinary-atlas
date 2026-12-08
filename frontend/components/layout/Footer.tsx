import Link from 'next/link';

export function Footer() {
  return (
    <footer
      className="mt-20 border-t-4 border-[var(--raas-gold)] transition-colors duration-300"
      style={{ backgroundColor: 'var(--raas-footer-bg)', color: 'var(--raas-footer-ink)' }}
    >
      {/* Subtle geometric border accent */}
      <div
        className="h-1.5 w-full opacity-80"
        style={{
          background:
            'repeating-linear-gradient(90deg, var(--raas-secondary) 0 18px, var(--raas-rose) 18px 36px, var(--raas-accent) 36px 54px, var(--raas-terracotta) 54px 72px)',
        }}
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div
              className="h-11 w-11 rounded-t-full rounded-b-xl border border-[var(--raas-gold)] flex items-center justify-center"
              style={{ backgroundColor: 'var(--raas-primary)' }}
            >
              <span className="font-serif text-xl font-bold text-[var(--raas-secondary)]">R</span>
            </div>
            <div>
              <h3 className="font-serif text-2xl font-bold tracking-[0.14em] text-[var(--raas-gold)]">
                RAAS
              </h3>
              <p className="text-[11px] uppercase tracking-[0.18em] opacity-75">
                The Culinary Atlas of India
              </p>
            </div>
          </div>
          <p className="text-sm opacity-85 leading-relaxed">
            Every Flavour Has a Homeland. An illustrated culinary journal preserving India&apos;s
            forgotten recipes, historical citations, regional kitchens, and local hospitality.
          </p>
          <p className="mt-4 font-indic text-sm text-[var(--raas-secondary)]">
            अतिथि देवो भव · विरासत रसोई
          </p>
        </div>

        <div>
          <h4 className="font-serif text-xl font-semibold text-[var(--raas-gold)] mb-3">
            Atlas &amp; Heritage
          </h4>
          <ul className="space-y-2 text-sm opacity-85">
            <li><Link href="/explore" className="hover:text-[var(--raas-secondary)] transition-colors">Interactive Map of India</Link></li>
            <li><Link href="/dishes" className="hover:text-[var(--raas-secondary)] transition-colors">Regional Dishes &amp; Categories</Link></li>
            <li><Link href="/chronicles" className="hover:text-[var(--raas-secondary)] transition-colors">Food Chronicles &amp; Sources</Link></li>
            <li><Link href="/ingredients" className="hover:text-[var(--raas-secondary)] transition-colors">Ingredient Explorer</Link></li>
            <li><Link href="/seasonal" className="hover:text-[var(--raas-secondary)] transition-colors">Seasonal Rasoi Calendar</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-xl font-semibold text-[var(--raas-gold)] mb-3">
            Journeys &amp; Kitchens
          </h4>
          <ul className="space-y-2 text-sm opacity-85">
            <li><Link href="/restaurants" className="hover:text-[var(--raas-secondary)] transition-colors">Heritage Kitchens &amp; Ordering</Link></li>
            <li><Link href="/trails" className="hover:text-[var(--raas-secondary)] transition-colors">Curated Food Trails</Link></li>
            <li><Link href="/community" className="hover:text-[var(--raas-secondary)] transition-colors">Dadi Nani&apos;s Kitchen</Link></li>
            <li><Link href="/beyond-borders" className="hover:text-[var(--raas-secondary)] transition-colors">Beyond Borders (Diaspora)</Link></li>
            <li><Link href="/swaad" className="hover:text-[var(--raas-secondary)] transition-colors">Swaad AI Companion</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-xl font-semibold text-[var(--raas-gold)] mb-3">
            Voyager Atelier
          </h4>
          <ul className="space-y-2 text-sm opacity-85">
            <li><Link href="/passport" className="hover:text-[var(--raas-secondary)] transition-colors">My Food Passport</Link></li>
            <li><Link href="/orders" className="hover:text-[var(--raas-secondary)] transition-colors">Order Tracking &amp; History</Link></li>
            <li><Link href="/dashboard/restaurant" className="hover:text-[var(--raas-secondary)] transition-colors">Restaurant Partner Portal</Link></li>
            <li><Link href="/dashboard/admin" className="hover:text-[var(--raas-secondary)] transition-colors">Archivist Admin Portal</Link></li>
          </ul>
          <p className="mt-4 text-xs opacity-65 leading-relaxed">
            Historical facts are transparently separated from oral legends. Sample kitchens are marked clearly.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 px-6 text-center text-xs opacity-70">
        © {new Date().getFullYear()} RAAS – The Culinary Atlas of India · Built with MongoDB, Next.js, Express, Socket.IO &amp; GeoJSON.
      </div>
    </footer>
  );
}
