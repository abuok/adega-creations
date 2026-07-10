// app/page.tsx
// ─────────────────────────────────────────────────────────────
// Public catalog page — masonry grid of available inventory.
// Data is fetched server-side for fast initial load (SSR).
// The CartButton is a separate client component.
// ─────────────────────────────────────────────────────────────

import { supabase, isDemoMode } from '@/lib/supabase';
import type { InventoryItem } from '@/lib/supabase';
import InventoryCard from '@/components/InventoryCard';
import CartButton from '@/components/CartButton';
import InquiryLink from '@/components/InquiryLink';
import CatalogClient from '@/components/CatalogClient';

// Revalidate the page every 60 seconds (ISR)
export const revalidate = 60;

async function getAvailableInventory(): Promise<InventoryItem[]> {
  // Demo mode: return placeholder data
  if (isDemoMode) {
    return [
      {
        id: '1',
        title: '12th Century Bronze Ritual Vessel',
        description: 'Forged in the imperial workshops of the Song Dynasty, this magnificent bronze vessel bears the elegant geometric patterns that characterized the aesthetic refinement of an era renowned for its artistic sophistication. The rich, deep patina — developed over eight centuries of careful preservation — tells the story of countless hands that have held this sacred object, each leaving their trace in the living surface of the metal. The vessel\'s perfect proportions and the subtle harmony of its decorative elements speak to the mastery of artisans who understood that true beauty lies in the balance between form and function.',
        image_url: null,
        status: 'Available',
        stock_status: 'In Stock',
        stock_quantity: 1,
        created_at: new Date().toISOString()
      },
      {
        id: '2',
        title: 'Ceremonial Ancestral Mask',
        description: 'Carved from the dense, seasoned hardwood of the indigenous Molave tree, this ceremonial mask represents the spiritual bridge between the living and the ancestral realm. The original mineral pigments — ochre from the earth, charcoal from sacred fires — remain remarkably vibrant, a testament to the ritual significance that has preserved this piece through generations. The mask\'s elongated features and almond-shaped eyes reflect the distinctive artistic language of a culture that understood the power of transformation and the eternal presence of those who came before.',
        image_url: null,
        status: 'Available',
        stock_status: 'In Stock',
        stock_quantity: 1,
        created_at: new Date().toISOString()
      },
      {
        id: '3',
        title: 'Ming Dynasty Blue and White Vase',
        description: 'This exquisite porcelain vessel embodies the pinnacle of ceramic achievement during one of China\'s most celebrated dynasties. The cobalt blue pigment — imported at great cost from Persia — dances across the pristine white surface in intricate dragon motifs, each scale and flame rendered with breathtaking precision. The glaze, still flawless after five centuries, captures light in a way that seems to make the dragons come alive, their forms undulating across the curved surface like creatures swimming in an eternal celestial river.',
        image_url: null,
        status: 'Available',
        stock_status: 'Limited',
        stock_quantity: 2,
        created_at: new Date().toISOString()
      },
      {
        id: '4',
        title: 'Roman Silver Denarius Hoard',
        description: 'A collection of silver denarii spanning three centuries of Roman imperial history, each coin a miniature masterpiece bearing the profiles of emperors who shaped the Western world. The silver surfaces, worn smooth by countless hands that used them in commerce, carry the ghostly imprints of fingers long turned to dust. These are not merely currency — they are the fingerprints of history, tangible connections to the soldiers, merchants, and citizens whose daily lives were conducted through the exchange of these precious metal discs.',
        image_url: null,
        status: 'Available',
        stock_status: 'In Stock',
        stock_quantity: 5,
        created_at: new Date().toISOString()
      },
      {
        id: '5',
        title: 'Byzantine Silk Textile Fragment',
        description: 'This surviving fragment of Byzantine silk represents the luxurious textile arts that once clothed emperors and high ecclesiastics. The intricate weave — featuring the distinctive grape motifs and interlaced patterns that characterized Byzantine iconography — demonstrates the extraordinary skill of artisans in the imperial workshops. The deep red and gold threads, still vibrant after more than a millennium, were dyed using precious cochineal and actual gold leaf, a testament to the immense value placed on these textiles in an era where silk was literally worth its weight in gold.',
        image_url: null,
        status: 'Available',
        stock_status: 'Limited',
        stock_quantity: 1,
        created_at: new Date().toISOString()
      },
      {
        id: '6',
        title: 'Egyptian Faience Amulet Collection',
        description: 'A remarkable collection of faience amulets spanning the Old, Middle, and New Kingdoms, each piece a miniature prayer in material form. The turquoise glaze — the color of rebirth and eternal life — was achieved through a complex alchemical process known only to the most skilled Egyptian craftsmen. These amulets, shaped as scarabs, eyes of Horus, and protective deities, were once worn by individuals seeking divine protection, their magical properties activated through ritual and faith. Today, they serve as powerful reminders of a civilization that believed deeply in the power of symbols to shape reality.',
        image_url: null,
        status: 'Available',
        stock_status: 'In Stock',
        stock_quantity: 10,
        created_at: new Date().toISOString()
      },
      {
        id: '7',
        title: 'Greek Red-Figure Kylix',
        description: 'This drinking cup, or kylix, represents the height of Athenian ceramic art during the golden age of the 5th century BCE. The red-figure technique — which allowed for greater detail and naturalism than earlier black-figure methods — depicts a scene of symposiasts engaged in philosophical discourse, their graceful forms captured in the moment of intellectual exchange. The vessel\'s elegant proportions and the subtle tension in the painted figures reflect the Greek understanding that beauty and meaning are inseparable, that art should elevate both the eye and the mind.',
        image_url: null,
        status: 'Available',
        stock_status: 'Out of Stock',
        stock_quantity: 0,
        created_at: new Date().toISOString()
      }
    ];
  }

  const { data, error } = await supabase!
    .from('inventory')
    .select('*')
    .eq('status', 'Available')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching inventory:', error.message);
    return [];
  }
  return data ?? [];
}

export default async function CatalogPage() {
  const items = await getAvailableInventory();

  return (
    <>
      {/* ── Header ─────────────────────────────────────── */}
      <header className="
        sticky top-0 z-40
        bg-premium-gradient backdrop-blur-md
        border-b border-bronze/30
        shadow-premium
      ">
        <div className="max-w-6xl mx-auto px-4 sm:px-5 py-3 sm:py-4 flex items-center justify-between">
          <div className="animate-fade-in">
            <p className="font-jost text-[10px] sm:text-xs tracking-[0.3em] uppercase text-agedgold mb-0.5 sm:mb-1">
              Adega Creations
            </p>
            <h1 className="font-cormorant text-2xl sm:text-3xl font-light text-parchment leading-none tracking-wide">
              The Catalog
            </h1>
          </div>
          <div className="flex items-center gap-3 sm:gap-6 animate-fade-in delay-200">
            <p className="hidden sm:block font-jost text-xs text-parchment tracking-wider">
              Select items · Submit inquiry · Receive quote
            </p>
            <InquiryLink />
          </div>
        </div>
      </header>

      {isDemoMode && (
        <div className="bg-terracotta/10 border-b border-terracotta/30 text-center py-3 backdrop-blur-sm">
          <p className="font-jost text-xs text-terracotta tracking-wider uppercase">
            ✨ Demo Mode — Connect Supabase in .env.local for full functionality
          </p>
        </div>
      )}

      {/* ── Hero blurb ─────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-5 pt-16 sm:pt-20 pb-8 sm:pb-12 animate-slide-up relative min-h-[80vh]" style={{
        backgroundColor: '#e8d5b7'
      }}>
        <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-white/65 to-white/70" />
        
        <div className="max-w-4xl relative z-10">
          <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div className="h-px w-12 sm:w-16 bg-bronze" />
            <span className="font-jost text-[10px] sm:text-xs tracking-[0.4em] uppercase text-bronze">
              Where History Lives
            </span>
            <div className="h-px flex-1 bg-bronze/30" />
          </div>
          <h2 className="font-cormorant text-4xl sm:text-6xl lg:text-7xl font-light text-obsidian leading-tight mb-6 sm:mb-8">
            Guardians of <br />
            <span className="text-agedgold italic">Timeless Beauty</span>
          </h2>
          <p className="font-cormorant text-xl sm:text-2xl text-obsidian/80 leading-relaxed max-w-2xl mb-4 sm:mb-6 italic">
            "Every artifact holds within it the whispers of those who came before — 
            the hands that shaped it, the lives it touched, the stories it witnessed."
          </p>
          <p className="font-jost text-sm sm:text-base text-obsidian/60 leading-relaxed max-w-xl mb-6 sm:mb-10">
            We curate not merely objects, but fragments of human history — each piece a bridge 
            across centuries, carrying the patina of time and the silent poetry of vanished worlds. 
            From the sun-baked terracotta of ancient civilizations to the cool elegance of bronze 
            forged in imperial workshops, our collection represents the tangible legacy of human 
            creativity and spiritual devotion.
          </p>
          <div className="flex flex-wrap items-center gap-4 sm:gap-8">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-terracotta animate-pulse" />
              <div>
                <span className="font-jost text-base sm:text-lg font-semibold text-obsidian">
                  {items.length}
                </span>
                <span className="font-jost text-xs sm:text-sm text-obsidian/60 ml-1">
                  {items.length === 1 ? 'Treasure Awaiting' : 'Treasures Awaiting'}
                </span>
              </div>
            </div>
            <div className="h-px w-12 sm:w-20 bg-bronze/30" />
            <div className="flex items-center gap-1.5 sm:gap-2">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-bronze" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-jost text-[10px] sm:text-sm tracking-wider text-obsidian/60 uppercase">
                Global Artistry
              </span>
            </div>
            <div className="h-px w-12 sm:w-20 bg-bronze/30" />
            <div className="flex items-center gap-1.5 sm:gap-2">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-patina" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="font-jost text-[10px] sm:text-sm tracking-wider text-obsidian/60 uppercase">
                Provenance Assured
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Philosophy Section ─────────────────────────── */}
      <section className="max-w-6xl mx-auto px-5 py-16 relative" style={{
        backgroundColor: '#e4d3b5'
      }}>
        <div className="absolute inset-0 bg-gradient-to-r from-white/70 via-white/65 to-white/70" />
        
        <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
          <div className="animate-fade-in delay-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-12 bg-bronze" />
              <span className="font-jost text-xs tracking-[0.3em] uppercase text-bronze">
                Our Philosophy
              </span>
            </div>
            <h3 className="font-cormorant text-4xl text-obsidian mb-6 leading-tight">
              The Art of <span className="italic text-agedgold">Preservation</span>
            </h3>
            <p className="font-jost text-base text-obsidian/70 leading-relaxed mb-6">
              We believe that true connoisseurship lies not merely in possession, but in understanding — 
              in becoming the temporary custodian of objects that have survived wars, revolutions, and the 
              relentless march of time. Each piece in our collection has been carefully vetted, its provenance 
              meticulously researched, its condition thoughtfully assessed.
            </p>
            <p className="font-jost text-base text-obsidian/70 leading-relaxed mb-8">
              When you acquire from Adega Creations, you're not simply purchasing an artifact — you're 
              entering into a sacred trust, becoming part of an unbroken chain that stretches back to the 
              moment of creation, sometimes thousands of years ago.
            </p>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-bronze/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-bronze" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="font-cormorant text-xl text-obsidian">Centuries of Expertise</p>
                <p className="font-jost text-sm text-obsidian/60">Combined knowledge spanning generations</p>
              </div>
            </div>
          </div>
          <div className="relative animate-fade-in delay-300">
            <div className="bg-parchment rounded-2xl p-8 border border-bronze/20 shadow-premium">
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-bronze/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-bronze" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-cormorant text-xl text-obsidian mb-1">Authenticity Guaranteed</h4>
                    <p className="font-jost text-sm text-obsidian/60">Every piece comes with comprehensive documentation and provenance research.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-patina/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-patina" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-cormorant text-xl text-obsidian mb-1">Bespoke Service</h4>
                    <p className="font-jost text-sm text-obsidian/60">Tailored consultation, white-glove delivery, and ongoing support.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-terracotta/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-terracotta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0h0z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-cormorant text-xl text-obsidian mb-1">Passionate Curation</h4>
                    <p className="font-jost text-sm text-obsidian/60">Each artifact is personally selected for its historical significance and beauty.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-bronze/5 rounded-full blur-2xl" />
          </div>
        </div>
      </section>

      {/* ── Masonry Gallery ────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-5 pb-24 relative" style={{
        backgroundColor: '#e0cfb0'
      }}>
        <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-white/65 to-white/70" />
        
        <div className="text-center mb-12 animate-fade-in relative z-10">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px w-24 bg-bronze" />
            <span className="font-jost text-xs tracking-[0.4em] uppercase text-bronze">
              The Collection
            </span>
            <div className="h-px w-24 bg-bronze" />
          </div>
          <h3 className="font-cormorant text-4xl text-obsidian mb-4">
            Artifacts of <span className="italic text-agedgold">Extraordinary Provenance</span>
          </h3>
          <p className="font-jost text-base text-obsidian/60 max-w-2xl mx-auto">
            Each piece in our collection has been carefully selected not merely for its beauty, 
            but for the story it tells — the hands that shaped it, the cultures that treasured it, 
            the journey that brought it through centuries to this moment.
          </p>
        </div>

        <CatalogClient items={items} />
      </main>

      {/* ── Sticky floating cart button (client component) */}
      <CartButton />

      {/* ── Footer ────────────────────────────────────── */}
      <footer className="text-parchment py-16 mt-20 relative" style={{
        backgroundColor: '#5c3d2e'
      }}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/20 to-black/30" />
        
        <div className="max-w-6xl mx-auto px-5 relative z-10">
          <div className="grid md:grid-cols-3 gap-12 mb-12">
            <div>
              <p className="font-cormorant text-3xl text-agedgold mb-3">Adega Creations</p>
              <p className="font-jost text-sm text-parchment/60 tracking-wide leading-relaxed">
                Guardians of timeless beauty, preserving the tangible legacy of human creativity for generations to come.
              </p>
            </div>
            
            <div>
              <h4 className="font-jost text-xs tracking-[0.3em] uppercase text-bronze mb-4">Our Commitment</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-bronze" />
                  <p className="font-jost text-sm text-parchment/70">Absolute authenticity</p>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-patina" />
                  <p className="font-jost text-sm text-parchment/70">Meticulous provenance</p>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-terracotta" />
                  <p className="font-jost text-sm text-parchment/70">Bespoke service</p>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-lapis" />
                  <p className="font-jost text-sm text-parchment/70">Complete discretion</p>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-jost text-xs tracking-[0.3em] uppercase text-bronze mb-4">The Experience</h4>
              <p className="font-jost text-sm text-parchment/60 leading-relaxed mb-4">
                Each acquisition is a journey — from the moment of discovery to the white-glove delivery, we ensure that every aspect of your experience reflects the significance of these extraordinary objects.
              </p>
              <p className="font-cormorant text-lg italic text-parchment/80">
                "History is not just to be remembered — it is to be lived."
              </p>
            </div>
          </div>
          
          <div className="pt-8 border-t border-parchment/10 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="font-jost text-xs text-parchment/40 tracking-wider">
              © {new Date().getFullYear()} Adega Creations. All rights reserved.
            </p>
            <p className="font-jost text-xs text-parchment/40 tracking-wider">
              No prices displayed. All quotes are custom and confidential.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
