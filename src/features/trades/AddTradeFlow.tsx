/**
 * Manual Add-Trade flow (ask #3). A single sheet that walks:
 *   choose → buy|sell form → inline journal (skippable, ask #4) → truth/done.
 * Manual fills become real TradeEvents + Positions via the store, so they run
 * through the exact same journal forms and charges engine as broker-synced trades.
 * Each buy/sell is journaled in its own step, so multi-part adds/exits are asked
 * every time (ask #5).
 */
import { useMemo, useState } from 'react';
import { useStore, type ManualBuyInput, type ManualSellInput } from '@/state/store';
import { Badge, Button, PillGroup, Sheet, cx } from '@/components/ui';
import { NumberInput } from '@/features/journal/JournalField';
import { EntryJournalForm } from '@/features/journal/EntryJournalForm';
import { ExitJournalForm } from '@/features/journal/ExitJournalForm';
import { computeCharges, computeTruePnl } from '@/lib/charges';
import { inr, pnlColor } from '@/lib/format';
import type { Exchange, JournalEntry, Position, ProductType } from '@/types';
import { useAddTrade, type AddTradeIntent } from './AddTradeContext';

const SUGGESTIONS: { symbol: string; name: string }[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries' },
  { symbol: 'INFY', name: 'Infosys Ltd' },
  { symbol: 'TCS', name: 'Tata Consultancy Services' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank' },
  { symbol: 'TATAMOTORS', name: 'Tata Motors' },
  { symbol: 'SBIN', name: 'State Bank of India' },
  { symbol: 'ITC', name: 'ITC Ltd' },
  { symbol: 'ZOMATO', name: 'Zomato Ltd' },
  { symbol: 'TATAPOWER', name: 'Tata Power' },
  { symbol: 'IDEA', name: 'Vodafone Idea' },
];

const PRODUCTS: { value: ProductType; label: string }[] = [
  { value: 'CNC', label: 'CNC · Delivery' },
  { value: 'MTF', label: 'MTF · Leverage' },
];

const today = () => new Date().toISOString().slice(0, 10);

export function AddTradeFlow() {
  const { intent, close } = useAddTrade();
  return (
    <Sheet open={!!intent} onClose={close}>
      {intent && <FlowInner key={JSON.stringify(intent)} intent={intent} onClose={close} />}
    </Sheet>
  );
}

type Step = 'choose' | 'buy' | 'sell' | 'journal' | 'done';

function FlowInner({ intent, onClose }: { intent: AddTradeIntent; onClose: () => void }) {
  const { openPositions, allPositions, pendingEvents, addManualBuy, addManualSell, completeJournal, skipEvent } =
    useStore();

  const [step, setStep] = useState<Step>(intent.mode === 'choose' ? 'choose' : intent.mode);
  const [eventId, setEventId] = useState<string | null>(null);
  const [skipped, setSkipped] = useState(false);

  const event = useMemo(() => pendingEvents.find((e) => e.id === eventId) ?? null, [pendingEvents, eventId]);
  const position = useMemo(
    () => allPositions.find((p) => p.id === event?.positionId),
    [allPositions, event]
  );

  function handleBuy(input: ManualBuyInput) {
    setEventId(addManualBuy(input));
    setStep('journal');
  }
  function handleSell(input: ManualSellInput) {
    setEventId(addManualSell(input));
    setStep('journal');
  }
  function handleJournalSubmit(data: Partial<JournalEntry>) {
    if (eventId) completeJournal(eventId, data);
    setStep('done');
  }
  function handleSkip() {
    if (eventId) skipEvent(eventId);
    setSkipped(true);
    setStep('done');
  }

  if (step === 'choose') {
    return (
      <div>
        <Header title="Log a trade" sub="Add it yourself — Prism does the rest." />
        <div className="grid grid-cols-2 gap-3 mt-3">
          <ChooseCard
            tone="pos"
            label="Buy"
            sub="New position or add to one you hold"
            onClick={() => setStep('buy')}
          />
          <ChooseCard
            tone="neg"
            label="Sell"
            sub={openPositions.length ? 'Trim or close a holding' : 'Nothing open to sell'}
            disabled={openPositions.length === 0}
            onClick={() => setStep('sell')}
          />
        </div>
      </div>
    );
  }

  if (step === 'buy') {
    return (
      <div>
        <Header title="Log a buy" sub="A buy on your broker you want Prism to track." />
        <BuyForm
          openPositions={openPositions}
          initialSymbol={intent.mode === 'buy' ? intent.symbol : undefined}
          onSubmit={handleBuy}
        />
      </div>
    );
  }

  if (step === 'sell') {
    return (
      <div>
        <Header title="Log a sell" sub="Trim part of a holding, or close it out." />
        <SellForm
          positions={openPositions}
          presetId={intent.mode === 'sell' ? intent.positionId : undefined}
          onSubmit={handleSell}
        />
      </div>
    );
  }

  if (step === 'journal' && event) {
    const isExit = event.type === 'EXIT_FULL' || event.type === 'EXIT_PARTIAL';
    return (
      <div>
        <Header
          title={isExit ? 'Reflect on this exit' : event.type === 'ENTRY_ADD' ? 'You added to a position' : 'Why this trade?'}
          sub="20 seconds now keeps your coaching sharp. You can skip and add it later."
        />
        {isExit ? (
          <ExitJournalForm event={event} position={position} onSubmit={handleJournalSubmit} />
        ) : (
          <EntryJournalForm
            event={event}
            existingPosition={event.type === 'ENTRY_ADD' ? position : undefined}
            onSubmit={handleJournalSubmit}
          />
        )}
        <button onClick={handleSkip} className="mt-4 w-full text-center text-xs text-ink-muted hover:text-ink-soft">
          Skip for now — I'll add the thesis later →
        </button>
      </div>
    );
  }

  // done
  const isExit = event && (event.type === 'EXIT_FULL' || event.type === 'EXIT_PARTIAL');
  return (
    <DoneStep
      symbol={event?.symbol ?? ''}
      isExit={!!isExit}
      skipped={skipped}
      position={isExit ? position : undefined}
      onClose={onClose}
    />
  );
}

// ---------- shared bits ----------

function Header({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-xl font-bold">{title}</h2>
      {sub && <p className="text-sm text-ink-muted mt-1">{sub}</p>}
    </div>
  );
}

function ChooseCard({
  label,
  sub,
  tone,
  disabled,
  onClick,
}: {
  label: string;
  sub: string;
  tone: 'pos' | 'neg';
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={cx(
        'rounded-2xl border p-5 text-left transition-all duration-150 active:scale-[0.97] focus-ring',
        disabled
          ? 'border-line bg-canvas-elevated opacity-40 cursor-not-allowed'
          : tone === 'pos'
            ? 'border-pos/30 bg-pos-muted hover:border-pos/50 hover:bg-pos/15'
            : 'border-neg/30 bg-neg-muted hover:border-neg/50 hover:bg-neg/15'
      )}
    >
      <span className={cx('text-xl font-bold block mb-1', tone === 'pos' ? 'text-pos' : 'text-neg')}>{label}</span>
      <p className="text-xs text-ink-muted leading-snug">{sub}</p>
    </button>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="text-sm font-semibold block mb-2">{children}</label>;
}

function DateInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="date"
      value={value}
      max={today()}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-xl bg-canvas-raised border border-line px-3 py-3 text-sm tabular outline-none focus:border-brand-soft"
    />
  );
}

// ---------- buy form ----------

function BuyForm({
  openPositions,
  initialSymbol,
  onSubmit,
}: {
  openPositions: Position[];
  initialSymbol?: string;
  onSubmit: (input: ManualBuyInput) => void;
}) {
  const preset = openPositions.find((p) => p.symbol === initialSymbol);
  const [symbol, setSymbol] = useState(initialSymbol ?? '');
  const [name, setName] = useState(preset?.name ?? '');
  const [product, setProduct] = useState<ProductType>(preset?.product ?? 'CNC');
  const [qty, setQty] = useState<number | null>(null);
  const [price, setPrice] = useState<number | null>(null);
  const [date, setDate] = useState(today());

  const sym = symbol.trim().toUpperCase();
  const existing = openPositions.find((p) => p.symbol === sym && p.product === product);
  const valid = sym.length > 0 && (qty ?? 0) > 0 && (price ?? 0) > 0;

  const filtered = sym
    ? SUGGESTIONS.filter((s) => s.symbol.includes(sym) && s.symbol !== sym).slice(0, 4)
    : SUGGESTIONS.slice(0, 6);

  return (
    <div className="space-y-5">
      <div>
        <FieldLabel>Stock</FieldLabel>
        <input
          value={symbol}
          onChange={(e) => setSymbol(e.target.value.toUpperCase())}
          placeholder="Search symbol, e.g. RELIANCE"
          className="w-full rounded-xl bg-canvas-raised border border-line px-3 py-3 text-sm outline-none focus:border-brand-soft"
        />
        <div className="flex flex-wrap gap-2 mt-2">
          {filtered.map((s) => (
            <button
              key={s.symbol}
              onClick={() => {
                setSymbol(s.symbol);
                setName(s.name);
              }}
              className="rounded-full px-3 py-1 text-xs bg-canvas-raised border border-line text-ink-muted hover:border-brand-soft"
            >
              {s.symbol}
            </button>
          ))}
        </div>
      </div>

      <div>
        <FieldLabel>Product</FieldLabel>
        <PillGroup options={PRODUCTS} value={product} onChange={(v) => setProduct(v)} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel>Quantity</FieldLabel>
          <NumberInput value={qty} onChange={setQty} placeholder="0" prefix="#" />
        </div>
        <div>
          <FieldLabel>Buy price</FieldLabel>
          <NumberInput value={price} onChange={setPrice} placeholder="0" />
        </div>
      </div>

      <div>
        <FieldLabel>Trade date</FieldLabel>
        <DateInput value={date} onChange={setDate} />
      </div>

      {existing && (
        <div className="rounded-xl bg-brand/10 border border-brand/30 p-3 text-xs">
          You already hold <strong>{existing.qty}</strong> {existing.symbol} ({existing.product}). This adds to it —
          your average re-prices and we'll ask if this add is plan or hope.
        </div>
      )}
      {product === 'MTF' && (
        <p className="text-[11px] text-ink-muted">
          MTF interest starts accruing from T+1 — Prism tracks it per day.
        </p>
      )}

      <Button
        full
        disabled={!valid}
        onClick={() =>
          onSubmit({
            symbol: sym,
            name: name || sym,
            exchange: 'NSE' as Exchange,
            product,
            qty: qty as number,
            price: price as number,
            date,
          })
        }
      >
        {valid ? 'Save buy → journal it' : 'Enter stock, qty & price'}
      </Button>
    </div>
  );
}

// ---------- sell form ----------

function SellForm({
  positions,
  presetId,
  onSubmit,
}: {
  positions: Position[];
  presetId?: string;
  onSubmit: (input: ManualSellInput) => void;
}) {
  const [positionId, setPositionId] = useState<string>(presetId ?? positions[0]?.id ?? '');
  const pos = positions.find((p) => p.id === positionId);
  const [qty, setQty] = useState<number | null>(pos ? pos.qty : null);
  const [price, setPrice] = useState<number | null>(pos ? pos.ltp : null);
  const [date, setDate] = useState(today());

  if (!pos) {
    return <p className="text-sm text-ink-muted">No open positions to sell.</p>;
  }

  const sellQty = Math.min(qty ?? 0, pos.qty);
  const full = sellQty >= pos.qty;
  const valid = sellQty > 0 && (price ?? 0) > 0;

  return (
    <div className="space-y-5">
      {!presetId && positions.length > 1 && (
        <div>
          <FieldLabel>Which holding?</FieldLabel>
          <div className="space-y-2">
            {positions.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setPositionId(p.id);
                  setQty(p.qty);
                  setPrice(p.ltp);
                }}
                className={cx(
                  'w-full flex items-center justify-between rounded-xl border px-3 py-2.5 text-left transition',
                  p.id === positionId ? 'border-brand bg-brand/10' : 'border-line bg-canvas-raised'
                )}
              >
                <span className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{p.symbol}</span>
                  <Badge tone={p.product === 'MTF' ? 'mtf' : 'neutral'}>{p.product}</Badge>
                </span>
                <span className="text-xs text-ink-muted tabular">{p.qty} held</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl bg-canvas-raised border border-line p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-bold">{pos.symbol}</span>
          <Badge tone={pos.product === 'MTF' ? 'mtf' : 'neutral'}>{pos.product}</Badge>
        </div>
        <span className="text-xs text-ink-muted tabular">
          {pos.qty} @ {inr(pos.avgPrice, { decimals: 1 })}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex items-baseline justify-between mb-2">
            <label className="text-sm font-semibold">Quantity to sell</label>
            <button onClick={() => setQty(pos.qty)} className="text-[11px] text-brand-soft font-semibold">
              Sell all
            </button>
          </div>
          <NumberInput value={qty} onChange={setQty} placeholder="0" prefix="#" />
        </div>
        <div>
          <FieldLabel>Sell price</FieldLabel>
          <NumberInput value={price} onChange={setPrice} placeholder="0" />
        </div>
      </div>

      <div>
        <FieldLabel>Trade date</FieldLabel>
        <DateInput value={date} onChange={setDate} />
      </div>

      <div className="rounded-xl bg-canvas-card border border-line p-3 text-xs text-ink-muted">
        {full ? (
          <>This closes <strong className="text-ink-soft">{pos.symbol}</strong> fully — we'll show your true net P&L.</>
        ) : (
          <>Partial sell of <strong className="text-ink-soft">{sellQty}</strong>, leaving {pos.qty - sellQty} open.</>
        )}
      </div>

      <Button
        full
        disabled={!valid}
        onClick={() => onSubmit({ positionId, qty: sellQty, price: price as number, date })}
      >
        {valid ? 'Save sell → reflect on it' : 'Enter quantity & price'}
      </Button>
    </div>
  );
}

// ---------- done ----------

function DoneStep({
  symbol,
  isExit,
  skipped,
  position,
  onClose,
}: {
  symbol: string;
  isExit: boolean;
  skipped: boolean;
  position?: Position;
  onClose: () => void;
}) {
  const truth = useMemo(() => {
    if (!isExit || !position) return null;
    const b = computeCharges(position);
    return computeTruePnl(position, b);
  }, [isExit, position]);

  return (
    <div className="text-center py-2">
      <div className="mx-auto h-14 w-14 rounded-full bg-pos-muted border border-pos/20 grid place-items-center mb-3">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <h2 className="text-xl font-bold text-ink">
        {symbol} {isExit ? 'closed & logged' : 'logged'}
      </h2>

      {truth && position ? (
        <div className="mt-4 rounded-2xl bg-canvas-card border border-line p-4 text-left space-y-2">
          <Row label="Gross realized" value={inr(truth.gross, { sign: true })} cls={pnlColor(truth.gross)} />
          <Row label="Total charges" value={inr(-truth.charges)} cls="text-neg" />
          <div className="border-t border-line pt-2 flex items-center justify-between">
            <span className="font-semibold text-sm">True net P&L</span>
            <span className={cx('tabular text-xl font-bold', pnlColor(truth.truePnl))}>
              {inr(truth.truePnl, { sign: true })}
            </span>
          </div>
          {truth.chargesPctOfGross !== undefined && (
            <p className="text-[11px] text-ink-muted">
              Charges ate {truth.chargesPctOfGross}% of gross · held {position.daysHeld}d
            </p>
          )}
        </div>
      ) : (
        <p className="text-sm text-ink-muted mt-2">
          {skipped
            ? "Saved. Add the 'why' anytime from your dashboard — it sharpens your coaching."
            : 'Thesis saved. Prism is now tracking its true cost.'}
        </p>
      )}

      <Button full className="mt-5" onClick={onClose}>
        Done
      </Button>
    </div>
  );
}

function Row({ label, value, cls }: { label: string; value: string; cls?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-ink-muted">{label}</span>
      <span className={cx('tabular text-sm', cls)}>{value}</span>
    </div>
  );
}
