import { supabase, isDemoMode } from '@/lib/supabase';
import type { InventoryItem } from '@/lib/supabase';
import InquiryLink from '@/components/InquiryLink';
import CatalogClient from '@/components/CatalogClient';
import CartButton from '@/components/CartButton';

export const revalidate = 60;

async function getAvailableInventory(): Promise<InventoryItem[]> {
  if (isDemoMode) {
    return [
      {
        id: '1',
        title: '12th Century Bronze Ritual Vessel',
        description: 'Forged in the imperial workshops of the Song Dynasty, this magnificent bronze vessel bears the elegant geometric patterns that characterized the aesthetic refinement of an era renowned for its artistic sophistication.',
        image_url: null,
        status: 'Available',
        stock_status: 'In Stock',
        stock_quantity: 1,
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
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-bronze/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <p className="font-jost text-[10px] sm:text-xs tracking-[0.3em] uppercase text-obsidian/60 mb-1">
              Adega Creations
            </p>
            <h1 className="font-cormorant text-xl sm:text-2xl font-light text-obsidian leading-none tracking-wide">
              African Craftsmanship
            </h1>
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <p className="hidden sm:block font-jost text-xs text-obsidian/70 tracking-wider">
              Delivered Globally
            </p>
            <InquiryLink />
          </div>
        </div>
      </header>

      {isDemoMode && (
        <div className="bg-terracotta/10 border-b border-terracotta/30 text-center py-3 backdrop-blur-sm">
          <p className="font-jost text-xs text-terracotta tracking-wider uppercase">
            Demo Mode — Connect Supabase in .env.local for full functionality
          </p>
        </div>
      )}

      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#f5e6d3] via-[#e8d5b7] to-[#d4c4a8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-20">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="font-cormorant text-5xl sm:text-6xl lg:text-8xl font-light text-obsidian leading-tight mb-6">
              Authentic African <br />
              <span className="text-agedgold italic">Craftsmanship</span>
            </h1>
            
            <p className="font-cormorant text-xl sm:text-2xl lg:text-3xl text-obsidian/80 leading-relaxed max-w-3xl mx-auto mb-8">
              Discover authentic African art, African home décor, handcrafted beaded stools and more
            </p>
            
            <p className="font-jost text-base sm:text-lg text-obsidian/60 leading-relaxed max-w-2xl mx-auto mb-12">
              Each piece tells a story of African artistry and cultural heritage. Browse inventory, check stock availability, and place orders online.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <InquiryLink />
              <a href="#collection" className="font-jost text-sm tracking-wider text-obsidian/70 hover:text-obsidian transition-colors uppercase">
                View Collection ↓
              </a>
            </div>
            
            <div className="grid grid-cols-3 gap-8 mt-16 pt-16 border-t border-bronze/20">
              <div>
                <div className="font-cormorant text-3xl sm:text-4xl text-obsidian mb-2">
                  {items.length}+
                </div>
                <div className="font-jost text-xs tracking-wider text-obsidian/60 uppercase">
                  Unique Pieces
                </div>
              </div>
              <div>
                <div className="font-cormorant text-3xl sm:text-4xl text-obsidian mb-2">
                  Global
                </div>
                <div className="font-jost text-xs tracking-wider text-obsidian/60 uppercase">
                  Delivery
                </div>
              </div>
              <div>
                <div className="font-cormorant text-3xl sm:text-4xl text-obsidian mb-2">
                  100%
                </div>
                <div className="font-jost text-xs tracking-wider text-obsidian/60 uppercase">
                  Authentic
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-gradient-to-b from-[#f5e6d3] to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-cormorant text-4xl sm:text-5xl lg:text-6xl font-light text-obsidian leading-tight mb-6">
                Cultural Preservation & <span className="text-agedgold italic">Artisanal Quality</span>
              </h2>
              <p className="font-jost text-base text-obsidian/70 leading-relaxed mb-6">
                We serve international tourists and diaspora Africans ages 25–55 seeking authentic cultural souvenirs and home décor, as well as interior designers and boutique retailers sourcing wholesale pieces.
              </p>
              <p className="font-jost text-base text-obsidian/70 leading-relaxed">
                Supporting local African artisans — providing detailed product specs, bulk pricing, and reliable stock information for those motivated by cultural preservation and unique artisanal quality.
              </p>
            </div>
            <div>
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-bronze/10 hover:shadow-xl transition-shadow">
                  <h3 className="font-cormorant text-xl font-semibold text-obsidian mb-2">Global Reach</h3>
                  <p className="font-jost text-sm text-obsidian/60">Delivered worldwide from Africa</p>
                </div>
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-bronze/10 hover:shadow-xl transition-shadow">
                  <h3 className="font-cormorant text-xl font-semibold text-obsidian mb-2">Authentic Quality</h3>
                  <p className="font-jost text-sm text-obsidian/60">Handcrafted by skilled artisans</p>
                </div>
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-bronze/10 hover:shadow-xl transition-shadow">
                  <h3 className="font-cormorant text-xl font-semibold text-obsidian mb-2">Cultural Heritage</h3>
                  <p className="font-jost text-sm text-obsidian/60">Each piece tells a story</p>
                </div>
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-bronze/10 hover:shadow-xl transition-shadow">
                  <h3 className="font-cormorant text-xl font-semibold text-obsidian mb-2">Easy Inquiries</h3>
                  <p className="font-jost text-sm text-obsidian/60">Simple RFQ process</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main id="collection" className="py-24 bg-gradient-to-b from-white to-[#f5e6d3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-cormorant text-4xl sm:text-5xl lg:text-6xl font-light text-obsidian mb-6">
              Authentic African <span className="italic text-agedgold">Handicrafts</span>
            </h2>
            <p className="font-jost text-base text-obsidian/60 max-w-2xl mx-auto">
              Browse inventory, check stock availability, and place orders online for unique artisanal pieces
            </p>
          </div>

          <CatalogClient items={items} />
        </div>
      </main>

      <CartButton />

      <footer className="py-16 border-t border-bronze/10 bg-gradient-to-b from-[#f5e6d3] to-[#e8d5b7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12 mb-12">
            <div>
              <p className="font-cormorant text-3xl text-obsidian mb-3">Adega Creations</p>
              <p className="font-jost text-sm text-obsidian/60 tracking-wide leading-relaxed">
                Authentic African handicrafts and beaded traditional pieces, serving international collectors and cultural enthusiasts.
              </p>
            </div>
            
            <div>
              <h4 className="font-jost text-xs tracking-[0.3em] uppercase text-obsidian/70 mb-4">Our Commitment</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-bronze" />
                  <p className="font-jost text-sm text-obsidian/70">Absolute authenticity</p>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-patina" />
                  <p className="font-jost text-sm text-obsidian/70">Meticulous provenance</p>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-terracotta" />
                  <p className="font-jost text-sm text-obsidian/70">Bespoke service</p>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-lapis" />
                  <p className="font-jost text-sm text-obsidian/70">Complete discretion</p>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-jost text-xs tracking-[0.3em] uppercase text-obsidian/70 mb-4">The Experience</h4>
              <p className="font-jost text-sm text-obsidian/60 leading-relaxed mb-4">
                Each acquisition is a journey — from the moment of discovery to the white-glove delivery, we ensure that every aspect of your experience reflects the significance of these extraordinary objects.
              </p>
              <p className="font-cormorant text-lg italic text-obsidian/80">
                "History is not just to be remembered — it is to be lived."
              </p>
            </div>
          </div>
          
          <div className="pt-8 border-t border-obsidian/10 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="font-jost text-xs text-obsidian/40 tracking-wider">
              © {new Date().getFullYear()} Adega Creations. All rights reserved.
            </p>
            <p className="font-jost text-xs text-obsidian/40 tracking-wider">
              No prices displayed. All quotes are custom and confidential.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}