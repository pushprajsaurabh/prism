/**
 * Persistent broker-connect nudge. Shown whenever no broker is linked
 * (i.e. the user is logging manually). Connecting a broker auto-syncs trades and
 * unlocks the full experience; Dhan is highlighted because its 30-day token means
 * no daily re-login.
 */
import { useNavigate } from 'react-router-dom';
import { Link2 } from 'lucide-react';

export function BrokerNudge() {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate('/connect')}
      className="w-full flex items-center gap-3 bg-brand/8 border-b border-brand/15 px-4 py-2.5 text-left active:bg-brand/12 transition-colors focus-ring"
    >
      <Link2 size={15} className="text-brand-soft shrink-0" strokeWidth={2} />
      <span className="flex-1 leading-tight">
        <span className="text-xs font-semibold text-ink-soft block">
          Logging manually — connect a broker to auto-sync
        </span>
        <span className="text-[11px] text-ink-muted">Dhan needs no daily login · trades capture themselves</span>
      </span>
      <span className="text-xs text-brand-soft font-semibold shrink-0">Connect →</span>
    </button>
  );
}
