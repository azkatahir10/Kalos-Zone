import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  bagCount: number;
  announcementText: string;
  onOpenBag: () => void;
  onNavigateCategory: (category: 'all' | 'makeup' | 'skincare') => void;
  onOpenOrders: () => void;
  onOpenWishlist: () => void;
  onOpenAdmin: () => void;
}

export function Header({
  bagCount,
  announcementText,
  onOpenBag,
  onNavigateCategory,
  onOpenOrders,
  onOpenWishlist,
  onOpenAdmin,
}: HeaderProps) {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (category?: 'all' | 'makeup' | 'skincare') => {
    setMobileMenuOpen(false);
    if (category) {
      onNavigateCategory(category);
      document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="sticky top-0 z-40">
      {!bannerDismissed && announcementText.trim() && (
        <div className="bg-[#2C181E] text-[#FCF8F8] text-xs h-9 px-4 flex items-center justify-center relative">
          <p className="truncate pr-6 text-center tracking-wide">
            {announcementText}
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#E8D5DA] hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <header className="bg-[#FCF8F8]/95 backdrop-blur-md border-b border-[#E8D5DA]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-display text-2xl font-semibold tracking-tight text-[#2C181E] hover:text-[#B83858] transition-colors whitespace-nowrap shrink-0"
          >
            Kalos_Zone
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6E5159]"
          >
            <button
              type="button"
              onClick={() => handleLinkClick('all')}
              className="hover:text-[#2C181E] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#B83858] cursor-pointer"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('makeup')}
              className="hover:text-[#2C181E] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#B83858] cursor-pointer"
            >
              Makeup
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('skincare')}
              className="hover:text-[#2C181E] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#B83858] cursor-pointer"
            >
              Skincare
            </button>
            <a
              href="#story"
              className="hover:text-[#2C181E] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#B83858]"
            >
              Our Story
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#B83858] hover:text-[#9B2C48] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#B83858] cursor-pointer"
            >
              Admin
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenBag}
              aria-label={`Open shopping bag with ${bagCount} items`}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full bg-[#B83858] hover:bg-[#9B2C48] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83858] focus-visible:ring-offset-2"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">Bag ({bagCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#2C181E] hover:bg-[#F5E9EC] transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden bg-[#FCF8F8] border-t border-[#E8D5DA] px-5 py-4 space-y-1 animate-modal-in"
          >
            <button
              type="button"
              onClick={() => handleLinkClick('all')}
              className="block w-full text-left py-3 text-base font-medium text-[#2C181E] border-b border-[#E8D5DA]/70"
            >
              Shop All
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('makeup')}
              className="block w-full text-left py-3 text-base font-medium text-[#2C181E] border-b border-[#E8D5DA]/70"
            >
              Makeup
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('skincare')}
              className="block w-full text-left py-3 text-base font-medium text-[#2C181E] border-b border-[#E8D5DA]/70"
            >
              Skincare
            </button>
            <a
              href="#story"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-left py-3 text-base font-medium text-[#2C181E] border-b border-[#E8D5DA]/70"
            >
              Our Story
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenWishlist();
              }}
              className="block w-full text-left py-3 text-base font-medium text-[#6E5159] border-b border-[#E8D5DA]/70"
            >
              Saved Shades
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenOrders();
              }}
              className="block w-full text-left py-3 text-base font-medium text-[#6E5159] border-b border-[#E8D5DA]/70"
            >
              My Orders
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="block w-full text-left py-3 text-base font-medium text-[#B83858]"
            >
              Admin Portal
            </button>
          </nav>
        )}
      </header>
    </div>
  );
}
