/**
 * Persistent broker-connect nudge (ask #2). Shown whenever no broker is linked
 * (i.e. the user is logging manually). Connecting a broker auto-syncs trades and
 * unlocks the full experience; Dhan is highlighted because its 30-day token means
 * no daily re-login.
 */
import { useNavigate } from 'react-router-dom';

export function BrokerNudge() {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate('/connect')}
      className="w-full flex items-center gap-3 bg-brand/10 border-b border-brand/20 px-4 py-2 text-left active:bg-brand/15 transition"
    >
      <span className="text-base shrink-0">🔗</span>
      <span className="flex-1 leading-tight">
        <span className="text-xs font-semibold block">Logging manually — connect a broker to auto-sync</span>
        <span className="text-[11px] text-ink-muted">Dhan needs no daily login · trades capture themselves</span>
      </span>
      <span className="text-xs text-brand-soft font-semibold shrink-0">Connect →</span>
    </button>
  );
}
