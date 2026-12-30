import { StoreSettings } from '../types/store';

interface FooterProps {
  settings: StoreSettings;
  onSelectCategory: (category: 'all' | 'makeup' | 'skincare' | 'tools' | 'sets') => void;
  onOpenWishlist: () => void;
  onOpenOrders: () => void;
  onOpenAdmin: () => void;
}

export function Footer({
  settings,
  onSelectCategory,
  onOpenWishlist,
  onOpenOrders,
  onOpenAdmin,
}: FooterProps) {
  const jumpToShop = (category: 'all' | 'makeup' | 'skincare' | 'tools' | 'sets') => {
    onSelectCategory(category);
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#2C181E] text-[#F5E9EC]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-semibold text-white">{settings.brandName}</p>
            <p className="mt-2 text-sm text-[#DEC7CE] max-w-[38ch] leading-relaxed">
              {settings.tagline}. 100% authentic makeup and skincare delivered all over Pakistan via Easypaisa and Cash on Delivery.
            </p>
            <p className="mt-4 text-xs text-[#C9A6B0]">
              Trusted Since 2024 · Instagram &amp; TikTok: {settings.instagramHandle}
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-sm font-semibold text-white mb-3">Shop</p>
            <ul className="space-y-2 text-sm text-[#DEC7CE]">
              <li>
                <button
                  type="button"
                  onClick={() => jumpToShop('all')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  All Essentials
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToShop('makeup')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Makeup
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToShop('skincare')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Skincare
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToShop('tools')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Brushes &amp; Tools
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToShop('sets')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Gift Sets
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-sm font-semibold text-white mb-3">Orders &amp; Community</p>
            <ul className="space-y-2 text-sm text-[#DEC7CE]">
              <li>
                <button
                  type="button"
                  onClick={onOpenWishlist}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Saved Shades
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenOrders}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  My Order History
                </button>
              </li>
              <li>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Instagram ({settings.instagramHandle})
                </a>
              </li>
              <li>
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  TikTok ({settings.tiktokHandle})
                </a>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="text-[#F3A9BC] hover:text-white transition-colors font-medium cursor-pointer"
                >
                  Admin Portal
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 text-xs text-[#C9A6B0]">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <p>Easypaisa · Cash on Delivery · Nationwide Pakistan</p>
        </div>
      </div>
    </footer>
  );
}
