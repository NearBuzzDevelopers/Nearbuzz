import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const REPORT_REASONS = [
  'Wrong price listed',
  'Shop closed permanently',
  'Fake availability (rooms/seats full)',
  'Incorrect GPS pin / address',
];

/**
 * Report Issue Modal wired to POST /api/v1/businesses/{id}/reports.
 */
export default function ReportIssueModal({ shop, open, onClose, onReported }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!open || !shop) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: '/' } });
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post(`/businesses/${shop.id}/reports`, {
        reason,
        description: note.trim() || undefined,
      });
      setNote('');
      if (onReported) onReported('Report sent to NearBuzz Admin for review');
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not submit report. You may already have an open report for this shop.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-extrabold text-[#0F172A]">
              Report an Issue
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{shop.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report modal"
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 bg-slate-50 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-2">
            {REPORT_REASONS.map((r) => {
              const active = reason === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReason(r)}
                  className={`text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                    active
                      ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4338CA]'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-indigo-300'
                  }`}
                >
                  {active ? `✓ ${r}` : r}
                </button>
              );
            })}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              Optional Note
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Tell us what needs updating..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Submitting…' : 'Submit Report to Admin'}
          </button>
        </form>
      </div>
    </div>
  );
}
