/** Floating + to log a manual trade — present on every in-app tab. */
import { Plus } from 'lucide-react';
import { useAddTrade } from './AddTradeContext';

export function AddTradeFab() {
  const { open } = useAddTrade();
  return (
    <button
      onClick={() => open({ mode: 'choose' })}
      aria-label="Log a trade"
      className="fixed bottom-24 right-4 z-40 h-13 w-13 rounded-full bg-brand text-white shadow-glow grid place-items-center active:scale-95 transition-transform duration-100 focus-ring"
      style={{ height: 52, width: 52 }}
    >
      <Plus size={24} strokeWidth={2.5} />
    </button>
  );
}
