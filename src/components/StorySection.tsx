import { ArrowUpRight, ClipboardList, MessageCircle } from 'lucide-react';
import { STORE_INFO } from '../data/products';
import { buildWhatsAppUrl } from '../hooks/useStoreState';
import { StoreSettings } from '../types/store';
import { BrandImage } from './BrandImage';

interface StorySectionProps {
  settings: StoreSettings;
  orderCount: number;
  onOpenOrders: () => void;
}

export function StorySection({ settings, orderCount, onOpenOrders }: StorySectionProps) {
  const quickChatUrl = buildWhatsAppUrl(
    `Hello ${settings.brandName}! I have a question about authentic products and shade recommendations.`,
    settings.whatsappNumber
  );

  return (
    <section id="story" className="bg-[#F5E9EC]/70 border-t border-[#E8D5DA]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Brand emblem card using user's actual attached logo */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#C84364] p-7 md:p-9 text-white shadow-sm">
              <div className="aspect-square max-w-[300px] mx-auto rounded-2xl overflow-hidden bg-[#C84364]">
                <BrandImage
                  src={STORE_INFO.brandEmblemPath}
                  alt="Kalos_Zone official brand emblem showing heart compact, lipstick, serum bottle, cherries, and wordmark"
                  className="w-full h-full object-contain"
                  fallbackLabel="Kalos_Zone"
                />
              </div>

              <div className="mt-6 pt-5 border-t border-white/25 flex flex-wrap items-center justify-between gap-3 text-sm">
                <span className="text-white/95 font-medium">
                  273 posts · Trusted Since 2024
                </span>
                <div className="flex items-center gap-4">
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-white hover:underline whitespace-nowrap"
                  >
                    <span>Instagram</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={settings.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-white hover:underline whitespace-nowrap"
                  >
                    <span>TikTok</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Story & 3-step ordering workflow */}
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-[#B83858]">
              Our Story · Beauty and Glow
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-[#2C181E] text-balance">
              Curated authenticity, packed with care for every vanity.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#6E5159] max-w-[60ch]">
              Born on Instagram and TikTok as <strong className="font-semibold text-[#2C181E]">@kalos_zone</strong>, we hand-pick 100% authentic makeup and skincare that actually suit our climate and undertones — from sheer berry lip oils to gentle daily serums. No guesswork, no replicas, just honest glow shipped nationwide.
            </p>

            {/* Clean editorial numbered steps */}
            <div className="mt-9 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-[#DEC7CE]">
              <div>
                <p className="font-display text-lg font-semibold text-[#B83858] tabular-nums">01.</p>
                <p className="mt-1.5 text-sm font-semibold text-[#2C181E]">Pick your shades</p>
                <p className="mt-1 text-sm text-[#6E5159] leading-relaxed">
                  Browse authentic makeup, skincare &amp; brushes and add your favorites to the bag.
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-[#B83858] tabular-nums">02.</p>
                <p className="mt-1.5 text-sm font-semibold text-[#2C181E]">Easypaisa or COD</p>
                <p className="mt-1 text-sm text-[#6E5159] leading-relaxed">
                  Checkout in seconds and confirm directly on WhatsApp or Instagram DM if preferred.
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-[#B83858] tabular-nums">03.</p>
                <p className="mt-1.5 text-sm font-semibold text-[#2C181E]">Nationwide delivery</p>
                <p className="mt-1 text-sm text-[#6E5159] leading-relaxed">
                  Safely bubble-wrapped dispatch arriving across Pakistan in 2 to 6 working days.
                </p>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href={quickChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-full bg-[#2C181E] hover:bg-[#4A2830] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={onOpenOrders}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-full bg-white hover:bg-[#FCF8F8] text-[#2C181E] border border-[#DEC7CE] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ClipboardList className="w-4 h-4 text-[#B83858]" aria-hidden="true" />
                <span className="tabular-nums">
                  {orderCount > 0 ? `My Orders (${orderCount})` : 'My Orders'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
