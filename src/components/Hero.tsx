import { ArrowRight } from 'lucide-react';
import { BrandImage } from './BrandImage';

interface HeroProps {
  onShopNow: () => void;
  onHowToOrder: () => void;
}

export function Hero({ onShopNow, onHowToOrder }: HeroProps) {
  return (
    <section id="top" className="bg-[#FCF8F8] border-b border-[#E8D5DA]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 pt-10 pb-10 md:pt-14 md:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Editorial copy column */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-[#B83858] mb-5">
                Trusted Since 2024
                <span className="mx-2 text-[#C99CA8]" aria-hidden="true">·</span>
                <span className="text-[#6E5159] font-normal">Beauty and Glow</span>
              </p>

              <h1 className="font-display text-[clamp(2.5rem,4.5vw,3.9rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-[#2C181E] text-balance">
                Where You Meet Beauté
              </h1>

              <p className="mt-5 text-base md:text-[17px] leading-relaxed text-[#6E5159] max-w-[44ch]">
                Curated, 100% authentic makeup and skincare essentials delivered right to your doorstep across Pakistan. Order easily via Easypaisa, Cash on Delivery, or WhatsApp.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onShopNow}
                  className="inline-flex items-center gap-2.5 px-6 py-3 min-h-[44px] rounded-full bg-[#B83858] hover:bg-[#9B2C48] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83858] focus-visible:ring-offset-2"
                >
                  <span>Shop Collection</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onHowToOrder}
                  className="inline-flex items-center px-2 py-3 min-h-[44px] text-sm font-medium text-[#2C181E] hover:text-[#B83858] border-b border-[#2C181E]/30 hover:border-[#B83858] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  How to Order
                </button>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#E8D5DA] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#6E5159]">
              <span>100% Authentic</span>
              <span aria-hidden="true">·</span>
              <span>Sealed Retail Batches</span>
              <span aria-hidden="true">·</span>
              <span>DM or WhatsApp Support</span>
            </div>
          </div>

          {/* Dominant editorial flat-lay visual */}
          <div className="lg:col-span-7 relative min-h-[300px] md:min-h-[420px] lg:min-h-[460px] rounded-2xl overflow-hidden bg-[#F5E9EC]">
            <BrandImage
              src="/src/assets/images/hero_kalos_editorial_1798626586103.jpg"
              alt="Kalos_Zone beauty flat-lay featuring dusty-pink makeup brushes in satin pouch, velvet compact, rose glass serum, berry lipstick, and cherries"
              className="w-full h-full object-cover object-center"
              fallbackLabel="Kalos_Zone Signature Beauty Edit"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2C181E]/75 via-[#2C181E]/15 to-transparent pointer-events-none" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
              <div>
                <p className="text-xs text-[#F5D6DF]">Featured Bundle</p>
                <p className="font-display text-xl md:text-2xl font-medium leading-tight">
                  The Kalos Beauté Vanity Edit
                </p>
              </div>
              <button
                type="button"
                onClick={onShopNow}
                className="text-sm font-medium text-white border-b border-white/70 hover:border-white pb-0.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Set
              </button>
            </div>
          </div>
        </div>

        {/* Full-width 3-column promise strip */}
        <div className="mt-10 pt-8 border-t border-[#E8D5DA] grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          <div>
            <p className="text-sm font-semibold text-[#2C181E]">100% Authentic Guaranteed</p>
            <p className="mt-1 text-sm text-[#6E5159]">
              Verified sealed makeup &amp; skincare sourced with care before every dispatch.
            </p>
          </div>
          <div className="md:border-l md:border-[#E8D5DA] md:pl-8">
            <p className="text-sm font-semibold text-[#2C181E]">Easypaisa &amp; Cash on Delivery</p>
            <p className="mt-1 text-sm text-[#6E5159]">
              Pay comfortably via Easypaisa transfer or cash at your door with zero fuss.
            </p>
          </div>
          <div className="md:border-l md:border-[#E8D5DA] md:pl-8">
            <p className="text-sm font-semibold text-[#2C181E]">All Over Pakistan</p>
            <p className="mt-1 text-sm text-[#6E5159]">
              Karachi, Lahore, Islamabad &amp; nationwide. Free shipping over Rs. 5,000.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
