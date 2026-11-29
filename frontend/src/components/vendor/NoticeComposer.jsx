import { useState, useEffect, useCallback } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Megaphone,
  Trash2,
  Zap,
} from 'lucide-react';
import api from '../../api/axios';
import VoiceMicButton from './VoiceMicButton';
import { UPDATE_TYPE_LABELS, formatTimeAgo } from '../../utils/constants';

const DEFAULT_NOTICE_TEMPLATES = [
  'Open today — walk in anytime or WhatsApp us!',
  'Special discount for college students this week',
  'Updated today’s availability — check prices now',
];

const EXPIRY_OPTIONS = [
  { value: '12', label: 'Show for 12 hours' },
  { value: '24', label: 'Show for 24 hours (Today)' },
  { value: '72', label: 'Show for 3 days' },
  { value: '168', label: 'Show for 1 week' },
  { value: '0', label: 'Keep until I delete it' },
];

/**
 * NoticeComposer — Shared Burnished Copper & Dark Espresso announcement publisher.
 */
export default function NoticeComposer({
  businessId,
  templates = DEFAULT_NOTICE_TEMPLATES,
  offerings = [],
  onUpdatesChanged,
}) {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updateType, setUpdateType] = useState('ANNOUNCEMENT');
  const [linkedOfferingId, setLinkedOfferingId] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [expiresHours, setExpiresHours] = useState('24');
  const [publishing, setPublishing] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadNotices = useCallback(async () => {
    if (!businessId) return;
    setLoading(true);
    try {
      const res = await api.get(`/businesses/${businessId}/updates`);
      setNotices(res.data);
      if (onUpdatesChanged) onUpdatesChanged(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load posted notices.');
    } finally {
      setLoading(false);
    }
  }, [businessId, onUpdatesChanged]);

  useEffect(() => {
    loadNotices();
  }, [loadNotices]);

  function applyTemplate(tplText) {
    setError('');
    setTitle(tplText);
    if (!content.trim()) {
      setContent(tplText);
    }
    setFeedback('Template filled! Edit if needed or tap "Post Notice".');
  }

  async function handlePublishNotice(e) {
    e.preventDefault();
    const finalContent = content.trim();
    const finalTitle = (title.trim() || finalContent.slice(0, 90)).trim();
    if (!finalContent) {
      setError('Please tap a template, speak, or type a message first.');
      return;
    }

    setPublishing(true);
    setError('');
    setFeedback('');
    try {
      const hrs = Number(expiresHours);
      const expiresAt = hrs > 0 ? new Date(Date.now() + hrs * 3600 * 1000).toISOString() : null;
      await api.post(`/businesses/${businessId}/updates`, {
        offeringId: linkedOfferingId || null,
        updateType,
        title: finalTitle,
        content: finalContent,
        expiresAt,
      });
      setTitle('');
      setContent('');
      setFeedback('Notice posted to nearby students!');
      await loadNotices();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not post notice.');
    } finally {
      setPublishing(false);
    }
  }

  async function handleDeleteNotice(updateId) {
    setError('');
    try {
      await api.delete(`/updates/${updateId}`);
      setFeedback('Notice deleted.');
      await loadNotices();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete notice.');
    }
  }

  return (
    <div className="bg-[#181513] rounded-2xl border border-white/10 shadow-lg p-5 sm:p-6 space-y-5 text-[#FAF7F5]">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-[#FAF7F5] inline-flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-[#FB923C]" />
          <span>Post a Notice for Students</span>
        </h2>
        <p className="text-sm text-[#A8A29E] mt-0.5">
          Tap a quick template below or speak using the microphone button.
        </p>
      </div>

      {/* 1-Tap Ready Templates */}
      <div className="space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#FB923C] inline-flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5" />
          <span>1-Tap Ready Messages</span>
        </p>
        <div className="grid grid-cols-1 gap-2.5">
          {templates.map((tpl) => (
            <button
              key={tpl}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className="text-left p-3.5 rounded-xl bg-[#14110F] hover:bg-[#1C1815] border border-white/10 hover:border-[#F97316]/50 text-sm font-semibold text-[#FAF7F5] flex items-center justify-between gap-3 cursor-pointer transition"
            >
              <span>&ldquo;{tpl}&rdquo;</span>
              <span className="px-2.5 py-1 rounded-lg bg-[#F97316]/15 text-[#FB923C] text-xs font-bold border border-[#F97316]/30 shrink-0">
                Use
              </span>
            </button>
          ))}
        </div>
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

      {/* Composer Form */}
      <form onSubmit={handlePublishNotice} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={updateType}
            onChange={(e) => setUpdateType(e.target.value)}
            className="min-h-[44px] px-3 py-2 border border-white/15 rounded-xl text-sm font-semibold bg-[#14110F] text-[#FAF7F5] focus:outline-none focus:border-[#F97316]"
          >
            {Object.entries(UPDATE_TYPE_LABELS).map(([k, lbl]) => (
              <option key={k} value={k}>{lbl}</option>
            ))}
          </select>

          <select
            value={linkedOfferingId}
            onChange={(e) => setLinkedOfferingId(e.target.value)}
            className="min-h-[44px] px-3 py-2 border border-white/15 rounded-xl text-sm font-semibold bg-[#14110F] text-[#FAF7F5] focus:outline-none focus:border-[#F97316]"
          >
            <option value="">General shop notice</option>
            {offerings.map((o) => (
              <option key={o.id} value={o.id}>About: {o.title}</option>
            ))}
          </select>

          <select
            value={expiresHours}
            onChange={(e) => setExpiresHours(e.target.value)}
            className="min-h-[44px] px-3 py-2 border border-white/15 rounded-xl text-sm font-semibold bg-[#14110F] text-[#FAF7F5] focus:outline-none focus:border-[#F97316]"
          >
            {EXPIRY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Short Headline (optional — auto-filled from your message)"
          className="w-full min-h-[46px] px-4 py-2.5 border border-white/15 rounded-xl text-sm font-bold text-[#FAF7F5] placeholder-[#78716C] bg-[#14110F] focus:outline-none focus:border-[#F97316]"
        />

        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#A8A29E]">
            Notice Message
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Type or speak your announcement..."
              className="flex-1 p-4 rounded-xl bg-[#14110F] border border-white/15 text-sm sm:text-base text-[#FAF7F5] placeholder-[#78716C] focus:outline-none focus:border-[#F97316]"
            />
            <VoiceMicButton
              ariaLabel="Speak to type notice"
              className="sm:w-32"
              onTranscript={(spoken) => {
                setError('');
                setContent((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken));
                if (!title.trim()) setTitle(spoken.slice(0, 120));
                setFeedback('Voice text added!');
              }}
              onError={(msg) => setError(msg)}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={publishing}
          className="w-full sm:w-auto min-h-[48px] px-7 py-2.5 rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition"
        >
          <Megaphone className="w-4 h-4" />
          <span>{publishing ? 'Posting...' : 'Post Notice'}</span>
        </button>
      </form>

      {/* Live Notices List */}
      <div className="pt-4 border-t border-white/10 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#A8A29E]">
          Live Notices ({notices.length})
        </h3>

        {loading ? (
          <div className="h-16 rounded-xl bg-white/[0.05] animate-pulse" />
        ) : notices.length === 0 ? (
          <p className="text-sm text-[#A8A29E]">No active notices posted yet.</p>
        ) : (
          notices.map((n) => (
            <div
              key={n.id}
              className="p-4 rounded-2xl bg-[#14110F] border border-white/10 flex items-start justify-between gap-3"
            >
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wide text-[#FB923C]">
                  {UPDATE_TYPE_LABELS[n.updateType] || n.updateType}
                </span>
                <p className="text-sm sm:text-base font-bold text-[#FAF7F5] mt-0.5">{n.title}</p>
                {n.content && n.content !== n.title && (
                  <p className="text-xs sm:text-sm text-[#D6D3D1] mt-1">{n.content}</p>
                )}
                <p className="text-xs text-[#A8A29E] mt-1.5 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{formatTimeAgo(n.createdAt)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteNotice(n.id)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 hover:text-rose-300 border border-white/10 text-xs font-bold text-[#A8A29E] inline-flex items-center gap-1 cursor-pointer shrink-0 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
