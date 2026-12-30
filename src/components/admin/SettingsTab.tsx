import { FormEvent, useEffect, useState } from 'react';
import { StoreSettings } from '../../types/store';

interface SettingsTabProps {
  settings: StoreSettings;
  onSaveSettings: (next: StoreSettings) => Promise<void>;
  onToast: (text: string) => void;
}

export function SettingsTab({ settings, onSaveSettings, onToast }: SettingsTabProps) {
  const [draft, setDraft] = useState<StoreSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings(draft);
      onToast('Store settings saved and published live.');
    } catch {
      onToast('Could not save settings. Check your inputs.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-[#E8D5DA] p-6 md:p-8 max-w-3xl space-y-6"
    >
      <div>
        <h3 className="font-display text-lg font-semibold text-[#2C181E]">
          Store Contact &amp; Checkout Configuration
        </h3>
        <p className="text-sm text-[#6E5159] mt-1">
          Changes save directly to Firestore and immediately update the storefront banner, checkout Easypaisa box, and WhatsApp links.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#2C181E] mb-1">
            Brand Name
          </label>
          <input
            required
            type="text"
            value={draft.brandName}
            onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
            className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#2C181E] mb-1">
            Tagline
          </label>
          <input
            required
            type="text"
            value={draft.tagline}
            onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
            className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#2C181E] mb-1">
            WhatsApp Number (digits only with country code)
          </label>
          <input
            required
            type="text"
            value={draft.whatsappNumber}
            onChange={(e) =>
              setDraft({ ...draft, whatsappNumber: e.target.value.replace(/\D/g, '') })
            }
            placeholder="923001234567"
            className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm tabular-nums"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#2C181E] mb-1">
            Easypaisa Account Title
          </label>
          <input
            required
            type="text"
            value={draft.easypaisaTitle}
            onChange={(e) => setDraft({ ...draft, easypaisaTitle: e.target.value })}
            className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#2C181E] mb-1">
            Easypaisa Account Number
          </label>
          <input
            required
            type="text"
            value={draft.easypaisaNumber}
            onChange={(e) => setDraft({ ...draft, easypaisaNumber: e.target.value })}
            placeholder="0300-1234567"
            className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm tabular-nums"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#2C181E] mb-1">
            Standard Delivery Fee (PKR)
          </label>
          <input
            required
            type="number"
            min={0}
            value={draft.standardShippingFee}
            onChange={(e) =>
              setDraft({ ...draft, standardShippingFee: Number(e.target.value) || 0 })
            }
            className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm tabular-nums"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#2C181E] mb-1">
            Free Delivery Threshold (PKR)
          </label>
          <input
            required
            type="number"
            min={0}
            value={draft.freeDeliveryThreshold}
            onChange={(e) =>
              setDraft({ ...draft, freeDeliveryThreshold: Number(e.target.value) || 0 })
            }
            className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm tabular-nums"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#2C181E] mb-1">
            Instagram Handle
          </label>
          <input
            required
            type="text"
            value={draft.instagramHandle}
            onChange={(e) => setDraft({ ...draft, instagramHandle: e.target.value })}
            className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#2C181E] mb-1">
            Instagram Profile URL
          </label>
          <input
            required
            type="url"
            value={draft.instagramUrl}
            onChange={(e) => setDraft({ ...draft, instagramUrl: e.target.value })}
            className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#2C181E] mb-1">
            TikTok Profile URL
          </label>
          <input
            required
            type="url"
            value={draft.tiktokUrl}
            onChange={(e) => setDraft({ ...draft, tiktokUrl: e.target.value })}
            className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#2C181E] mb-1">
          Top Announcement Banner Text
        </label>
        <input
          type="text"
          maxLength={200}
          value={draft.announcementText}
          onChange={(e) => setDraft({ ...draft, announcementText: e.target.value })}
          className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm"
        />
      </div>

      <div className="pt-4 border-t border-[#E8D5DA] flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 h-11 rounded-full bg-[#B83858] hover:bg-[#9B2C48] disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Store Settings'}
        </button>
      </div>
    </form>
  );
}
