import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, Check, Clock, Copy } from 'lucide-react';
import api from '../../api/axios';
import { DAY_NAMES } from '../../utils/constants';

const ORDERED_DAY_INDICES = [1, 2, 3, 4, 5, 6, 0];

function buildDefaultSchedule() {
  return DAY_NAMES.map((_, dayOfWeek) => ({
    dayOfWeek,
    opensAt: '08:00',
    closesAt: '21:00',
    isClosed: dayOfWeek === 0,
  }));
}

/**
 * WeeklyOpeningHoursEditor — Burnished Copper & Dark Espresso weekly schedule editor.
 */
export default function WeeklyOpeningHoursEditor({
  businessId,
  initialSchedule = null,
  onSaved,
}) {
  const [schedule, setSchedule] = useState(() => initialSchedule || buildDefaultSchedule());
  const [loading, setLoading] = useState(!initialSchedule);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadHours = useCallback(async () => {
    if (!businessId) return;
    setLoading(true);
    try {
      const res = await api.get(`/businesses/${businessId}/hours`);
      if (res.data?.schedule?.length > 0) {
        const byDay = Object.fromEntries(res.data.schedule.map((d) => [d.dayOfWeek, d]));
        setSchedule(
          DAY_NAMES.map((_, idx) => {
            const found = byDay[idx];
            if (!found) {
              return { dayOfWeek: idx, opensAt: '08:00', closesAt: '21:00', isClosed: true };
            }
            return {
              dayOfWeek: idx,
              opensAt: found.opensAt ? found.opensAt.slice(0, 5) : '08:00',
              closesAt: found.closesAt ? found.closesAt.slice(0, 5) : '21:00',
              isClosed: found.isClosed,
            };
          })
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load opening hours.');
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    if (!initialSchedule && businessId) {
      loadHours();
    }
  }, [initialSchedule, businessId, loadHours]);

  function toggleDayOpen(dayIndex) {
    setFeedback('');
    setSchedule((prev) =>
      prev.map((entry) =>
        entry.dayOfWeek === dayIndex ? { ...entry, isClosed: !entry.isClosed } : entry
      )
    );
  }

  function updateDayTime(dayIndex, field, value) {
    setFeedback('');
    setSchedule((prev) =>
      prev.map((entry) =>
        entry.dayOfWeek === dayIndex ? { ...entry, [field]: value } : entry
      )
    );
  }

  function handleCopyMondayToAll() {
    const monday = schedule.find((d) => d.dayOfWeek === 1) || {
      opensAt: '08:00',
      closesAt: '21:00',
      isClosed: false,
    };
    setSchedule((prev) =>
      prev.map((entry) => ({
        ...entry,
        opensAt: monday.opensAt,
        closesAt: monday.closesAt,
        isClosed: monday.isClosed,
      }))
    );
    setError('');
    setFeedback('Copied Monday hours to all 7 days! Tap "Save Weekly Hours" below to publish.');
  }

  async function handleSaveHours(e) {
    e.preventDefault();
    if (!businessId) return;
    setSaving(true);
    setError('');
    setFeedback('');
    try {
      const payload = schedule.map((d) => ({
        dayOfWeek: d.dayOfWeek,
        opensAt: d.isClosed ? null : `${d.opensAt}:00`,
        closesAt: d.isClosed ? null : `${d.closesAt}:00`,
        isClosed: d.isClosed,
      }));
      const res = await api.put(`/businesses/${businessId}/hours`, { schedule: payload });
      setFeedback('Weekly opening hours saved!');
      if (onSaved) onSaved(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save opening hours.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="h-64 rounded-2xl bg-[#181513] border border-white/10 animate-pulse" />;
  }

  return (
    <form
      onSubmit={handleSaveHours}
      className="bg-[#181513] rounded-2xl border border-white/10 shadow-lg p-5 sm:p-6 space-y-5 text-[#FAF7F5]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#FAF7F5] inline-flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#FB923C]" />
            <span>Weekly Opening Hours</span>
          </h2>
          <p className="text-sm text-[#A8A29E] mt-0.5">
            Set when your shop is open so students know before walking over.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyMondayToAll}
          className="min-h-[44px] px-4 py-2 rounded-full bg-[#F97316]/15 hover:bg-[#F97316]/25 text-[#FB923C] border border-[#F97316]/35 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer transition shrink-0"
        >
          <Copy className="w-3.5 h-3.5" />
          <span>Copy Monday to All Days</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-sm font-bold text-emerald-300 inline-flex items-center gap-2 w-full">
          <Check className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/35 text-sm font-semibold text-rose-200 inline-flex items-center gap-2 w-full">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-2.5">
        {ORDERED_DAY_INDICES.map((dayIdx) => {
          const entry = schedule.find((d) => d.dayOfWeek === dayIdx);
          if (!entry) return null;
          const isOpen = !entry.isClosed;

          return (
            <div
              key={dayIdx}
              className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                isOpen
                  ? 'border-white/12 bg-[#14110F]'
                  : 'border-white/[0.06] bg-[#110F0E] opacity-70'
              }`}
            >
              <div className="flex items-center justify-between sm:justify-start gap-4 min-w-[200px]">
                <span className="font-bold text-base text-[#FAF7F5] w-28">
                  {DAY_NAMES[dayIdx]}
                </span>
                <button
                  type="button"
                  onClick={() => toggleDayOpen(dayIdx)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full font-bold text-xs cursor-pointer transition ${
                    isOpen
                      ? 'bg-[#F97316] text-[#110F0E]'
                      : 'bg-white/10 text-[#A8A29E] hover:bg-white/20'
                  }`}
                >
                  {isOpen ? 'Open' : 'Closed'}
                </button>
              </div>

              {isOpen ? (
                <div className="flex items-center gap-2.5 flex-wrap">
                  <input
                    type="time"
                    value={entry.opensAt}
                    onChange={(e) => updateDayTime(dayIdx, 'opensAt', e.target.value)}
                    aria-label={`${DAY_NAMES[dayIdx]} opening time`}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-[#181513] border border-white/15 font-bold text-sm text-[#FAF7F5] focus:outline-none focus:border-[#F97316]"
                  />
                  <span className="text-sm font-bold text-[#78716C]">to</span>
                  <input
                    type="time"
                    value={entry.closesAt}
                    onChange={(e) => updateDayTime(dayIdx, 'closesAt', e.target.value)}
                    aria-label={`${DAY_NAMES[dayIdx]} closing time`}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-[#181513] border border-white/15 font-bold text-sm text-[#FAF7F5] focus:outline-none focus:border-[#F97316]"
                  />
                </div>
              ) : (
                <span className="text-sm font-medium text-[#78716C]">
                  Shop closed on {DAY_NAMES[dayIdx]}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full sm:w-auto min-h-[48px] px-7 py-2.5 rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition"
      >
        <Check className="w-4 h-4" />
        <span>{saving ? 'Saving Hours...' : 'Save Weekly Opening Hours'}</span>
      </button>
    </form>
  );
}
