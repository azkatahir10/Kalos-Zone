import { Plus, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../lib/firebase';
import { AdminUserRecord } from '../../types/store';

interface TeamTabProps {
  admins: AdminUserRecord[];
  currentUserUid: string;
  onAddAdmin: (uid: string, email: string, note: string) => Promise<void>;
  onRemoveAdmin: (uid: string) => Promise<void>;
  onToast: (text: string) => void;
}

export function TeamTab({
  admins,
  currentUserUid,
  onAddAdmin,
  onRemoveAdmin,
  onToast,
}: TeamTabProps) {
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onAddAdmin(uid, email, note);
      setUid('');
      setEmail('');
      setNote('');
      onToast('Admin collaborator added.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add admin.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="bg-white rounded-2xl border border-[#E8D5DA] p-6 space-y-3">
        <h3 className="font-display text-lg font-semibold text-[#2C181E]">Owner Account</h3>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm pt-2 border-t border-[#F1E4E7]">
          <div>
            <p className="font-medium text-[#2C181E]">{BOOTSTRAPPED_ADMIN_EMAIL}</p>
            <p className="text-xs text-[#6E5159] mt-0.5">
              Verified root owner · Permanently authorized in Firestore rules
            </p>
          </div>
          <span className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
            Root Owner
          </span>
        </div>
        <p className="text-xs text-[#6E5159] pt-1">
          Your current Firebase UID: <code className="text-[#2C181E] select-all">{currentUserUid}</code>
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#E8D5DA] p-6 space-y-4"
      >
        <div>
          <h3 className="font-display text-lg font-semibold text-[#2C181E]">
            Add Team Admin
          </h3>
          <p className="text-xs text-[#6E5159] mt-1">
            Ask a teammate to sign in once on the Admin Portal to view their Firebase UID, then add it here to grant full store management access.
          </p>
        </div>

        {error && (
          <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            required
            type="text"
            value={uid}
            onChange={(e) => setUid(e.target.value)}
            placeholder="Firebase Auth UID"
            className="h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (optional)"
            className="h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Role note (e.g. Orders)"
            className="h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 px-5 h-10 rounded-full bg-[#B83858] hover:bg-[#9B2C48] disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{busy ? 'Adding...' : 'Grant Admin Access'}</span>
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-[#E8D5DA] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8D5DA]">
          <h3 className="text-sm font-semibold text-[#2C181E]">
            Collaborator Admins ({admins.length})
          </h3>
        </div>
        {admins.length === 0 ? (
          <p className="p-6 text-sm text-[#6E5159]">
            No additional collaborators added yet.
          </p>
        ) : (
          <ul className="divide-y divide-[#F1E4E7]">
            {admins.map((admin) => (
              <li
                key={admin.uid}
                className="px-6 py-3.5 flex items-center justify-between gap-4 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[#2C181E] truncate">
                    {admin.email || admin.uid}
                  </p>
                  <p className="text-xs text-[#6E5159] truncate">
                    UID: {admin.uid}
                    {admin.note ? ` · ${admin.note}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await onRemoveAdmin(admin.uid);
                    onToast('Admin access removed.');
                  }}
                  aria-label={`Remove ${admin.uid}`}
                  className="p-2 rounded-lg text-[#6E5159] hover:text-rose-700 hover:bg-rose-50 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
