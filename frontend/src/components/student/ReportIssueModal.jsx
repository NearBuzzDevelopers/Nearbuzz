import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Flag, X } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const REPORT_REASONS = [
  'Wrong price listed',
  'Shop closed permanently',
  'Fake availability (rooms/seats full)',
  'Incorrect GPS pin / address',
];

/**
 * Dark Espresso Report Issue Modal wired to POST /api/v1/businesses/{id}/reports.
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
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-[#181513] w-full max-w-md rounded-2xl shadow-2xl border border-white/15 overflow-hidden my-auto text-[#FAF7F5]"
      >
        <div className="px-5 py-4 border-b border-white/10 flex items-start justify-between gap-3 bg-[#14110F]">
          <div className="flex items-center gap-2.5">
            <Flag className="w-4 h-4 text-[#FB923C]" />
            <div>
              <h2 className="text-[17px] font-bold text-[#FAF7F5]">
                Report an Issue
              </h2>
              <p className="text-xs text-[#A8A29E] mt-0.5">{shop.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report modal"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF7F5] flex items-center justify-center cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 bg-[#0F0D0C] space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs font-bold text-rose-200">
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
                  className={`text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border flex items-center justify-between transition cursor-pointer ${
                    active
                      ? 'bg-[#F97316]/15 border-[#F97316] text-[#FB923C]'
                      : 'bg-[#181513] border-white/10 text-[#E7E5E4] hover:border-white/25'
                  }`}
                >
                  <span>{r}</span>
                  {active && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A8A29E] mb-1.5">
              Optional Note
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Tell us what needs updating..."
              className="w-full rounded-xl border border-white/15 bg-[#181513] px-3 py-2.5 text-sm text-[#FAF7F5] placeholder-[#78716C] focus:outline-none focus:border-[#F97316]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] font-extrabold text-sm cursor-pointer disabled:opacity-60 transition"
          >
            {submitting ? 'Submitting…' : 'Submit Report to Admin'}
          </button>
        </form>
      </div>
    </div>
  );
}
