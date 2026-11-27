import { formatTimeAgo } from '../../utils/constants';

const AUDIT_BADGE_CLASSES = {
  suspend: 'bg-red-50 text-red-700 border-red-200',
  verify: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  reinstate: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  resolve: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  restore: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  broadcast: 'bg-amber-50 text-amber-700 border-amber-200',
  dismiss: 'bg-slate-100 text-slate-700 border-slate-200',
  reopen: 'bg-slate-100 text-slate-700 border-slate-200',
  role: 'bg-slate-100 text-slate-700 border-slate-200',
};

/**
 * Slide-over Moderation Audit Log drawer listing persisted chronological admin actions.
 */
export default function AuditLogDrawer({ open, logs, onClose }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-[3px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Moderation Audit Log"
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
      >
        <div className="p-5 border-b border-slate-200 flex items-start justify-between gap-3 bg-white">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">📋 Recent Moderation Log</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live chronological audit trail of all admin actions
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close moderation log"
            className="w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-extrabold hover:bg-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50 p-5 space-y-3">
          {logs.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-slate-500 text-sm">
              No moderation actions recorded yet. Every verification, suspension, role change, or broadcast will appear here.
            </div>
          ) : (
            logs.map((entry) => (
              <div
                key={entry.id}
                className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                      AUDIT_BADGE_CLASSES[entry.actionType] || 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {entry.badge}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {formatTimeAgo(entry.createdAt)}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-800 leading-relaxed">{entry.message}</p>
                {entry.adminEmail && (
                  <p className="text-[11px] text-slate-400">By {entry.adminEmail}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
