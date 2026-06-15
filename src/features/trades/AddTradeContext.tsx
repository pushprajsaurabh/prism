/**
 * App-wide opener for the manual Add-Trade flow.
 * Lets any surface (the ＋ FAB, an empty state, a position's "Log a sell")
 * launch the sheet with an optional preset, without prop-drilling.
 */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type AddTradeIntent =
  | { mode: 'choose' }
  | { mode: 'buy'; symbol?: string }
  | { mode: 'sell'; positionId?: string };

interface AddTradeCtx {
  intent: AddTradeIntent | null;
  open: (intent?: AddTradeIntent) => void;
  close: () => void;
}

const Ctx = createContext<AddTradeCtx | null>(null);

export function AddTradeProvider({ children }: { children: ReactNode }) {
  const [intent, setIntent] = useState<AddTradeIntent | null>(null);
  const value = useMemo<AddTradeCtx>(
    () => ({
      intent,
      open: (i) => setIntent(i ?? { mode: 'choose' }),
      close: () => setIntent(null),
    }),
    [intent]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAddTrade(): AddTradeCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAddTrade must be used within AddTradeProvider');
  return ctx;
}
