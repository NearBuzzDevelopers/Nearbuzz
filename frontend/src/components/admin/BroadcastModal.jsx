import { useState } from 'react';
import { BROADCAST_TEMPLATES } from './adminConstants';

/**
 * Campus Broadcast Notice modal with 1-tap quick templates, audience & area selection,
 * priority toggle, and submission wired to /api/v1/admin/broadcasts.
 */
export default function BroadcastModal({ open, submitting, onClose, onSubmit, onValidationError }) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState('Students & Shop Owners');
  const [campus, setCampus] = useState('Bholaram Ustad Marg, Indore');
  const [priority, setPriority] = useState('Info');

  if (!open) return null;

  function applyTemplate(tpl) {
    setTitle(tpl.title);
    setMessage(tpl.message);
    setAudience(tpl.audience);
    setPriority(tpl.priority);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      onValidationError?.('Please enter both a title and a message');
      return;
    }
    onSubmit({
      title: title.trim(),
      message: message.trim(),
      audience,
      campus,
      priority,
    });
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
        aria-label="Campus Broadcast"
        className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div className="p-5 border-b border-slate-200 flex items-start justify-between gap-3 bg-white">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              📢 Send Campus Broadcast Notice
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Push an official NearBuzz announcement to students or shop owners
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close broadcast modal"
            className="w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-extrabold hover:bg-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-5 bg-slate-50 space-y-4 overflow-y-auto">
          {/* 1-Tap Quick Templates */}
          <div>
            <span className="block text-xs font-extrabold text-slate-700 uppercase tracking-wide mb-2">
              ⚡ 1-Tap Quick Templates
            </span>
            <div className="space-y-1.5">
              {BROADCAST_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.title}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-bold flex items-center justify-between gap-2 hover:border-slate-900 hover:bg-slate-100 transition cursor-pointer"
                >
                  <span>{tpl.title}</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-100 text-slate-700 border border-slate-200">
                    Use
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="bcAudience"
                className="block text-xs font-extrabold text-slate-700 uppercase tracking-wide mb-1.5"
              >
                Audience
              </label>
              <select
                id="bcAudience"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:outline-none focus:border-slate-900"
              >
                <option value="Students & Shop Owners">Both (Students &amp; Owners)</option>
                <option value="Students Only">Students Only</option>
                <option value="Shop Owners Only">Shop Owners Only</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="bcCampus"
                className="block text-xs font-extrabold text-slate-700 uppercase tracking-wide mb-1.5"
              >
                Campus Area
              </label>
              <select
                id="bcCampus"
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:outline-none focus:border-slate-900"
              >
                <option value="Bholaram Ustad Marg, Indore">Bholaram Ustad Marg, Indore</option>
                <option value="All Campuses">All Campuses</option>
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-extrabold text-slate-700 uppercase tracking-wide mb-1.5">
              Priority
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPriority('Info')}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
                  priority === 'Info'
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                }`}
              >
                ℹ️ Info
              </button>
              <button
                type="button"
                onClick={() => setPriority('Urgent')}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
                  priority === 'Urgent'
                    ? 'bg-red-600 border-red-600 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                }`}
              >
                🚨 Urgent Alert
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="bcTitle"
              className="block text-xs font-extrabold text-slate-700 uppercase tracking-wide mb-1.5"
            >
              Announcement Title
            </label>
            <input
              id="bcTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Exam Week: 24x7 Study Libraries Updated"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="bcMessage"
              className="block text-xs font-extrabold text-slate-700 uppercase tracking-wide mb-1.5"
            >
              Message
            </label>
            <textarea
              id="bcMessage"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write clear, short announcement text..."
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
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Sending...' : '📢 Send Broadcast Now'}
          </button>
        </div>
      </form>
    </div>
  );
}
