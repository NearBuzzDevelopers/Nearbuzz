import { useState } from 'react';
import { SUSPEND_REASONS } from './adminConstants';

/**
 * Confirmation modal to suspend a business listing with a quick-select moderation reason
 * and optional internal note.
 */
export default function SuspendShopModal({ target, submitting, onClose, onConfirm }) {
  const [selectedReason, setSelectedReason] = useState(SUSPEND_REASONS[0]);
  const [customNote, setCustomNote] = useState('');

  if (!target) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = customNote.trim();
    const fullReason = trimmed ? `${selectedReason} — ${trimmed}` : selectedReason;
    onConfirm(target, fullReason);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[3px]"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Suspend Shop"
        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div className="p-5 border-b border-slate-200 flex items-start justify-between gap-3 bg-white">
          <div>
            <span className="inline-flex items-center text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-red-600 text-white mb-1.5">
              Moderation Action
            </span>
            <h2 className="text-lg font-extrabold text-slate-900">
              Suspend &ldquo;{target.shopName}&rdquo;?
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              This hides the listing from students immediately until reinstated.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close suspend modal"
            className="w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-extrabold hover:bg-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-5 bg-slate-50 space-y-4 overflow-y-auto">
          <div>
            <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wide mb-2">
              Select Suspension Reason
            </label>
            <div className="flex flex-wrap gap-2">
              {SUSPEND_REASONS.map((reason) => {
                const active = selectedReason === reason;
                return (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setSelectedReason(reason)}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-red-600 border-red-600 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {reason}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="suspendNoteInput"
              className="block text-xs font-extrabold text-slate-700 uppercase tracking-wide mb-1.5"
            >
              Custom Note (Optional)
            </label>
            <textarea
              id="suspendNoteInput"
              rows={3}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="Add internal moderation note or owner instructions..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-slate-900"
            />
          </div>
        </div>

        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-bold hover:bg-slate-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Suspending...' : 'Confirm Suspend Shop'}
          </button>
        </div>
      </form>
    </div>
  );
}
