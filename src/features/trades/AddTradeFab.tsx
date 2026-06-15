/** Floating ＋ to log a manual trade — present on every in-app tab. */
import { useAddTrade } from './AddTradeContext';

export function AddTradeFab() {
  const { open } = useAddTrade();
  return (
    <button
      onClick={() => open({ mode: 'choose' })}
      aria-label="Log a trade"
      className="fixed bottom-24 right-5 z-40 h-14 w-14 rounded-full bg-brand text-white text-2xl font-light shadow-lg shadow-brand/30 grid place-items-center active:scale-95 transition"
    >
      ＋
    </button>
  );
}
