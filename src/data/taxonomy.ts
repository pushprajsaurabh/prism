/** Journal taxonomy seed — PRD Appendix B (user-extensible in real app). */
import type { EmotionTag, ExitReason, IdeaSource, MtfReason, TimeHorizon } from '@/types';

export const STRATEGY_TAGS = [
  'Breakout',
  'Pullback to support',
  'Earnings momentum',
  'Post-earnings drift',
  'Sector rotation',
  'Mean reversion',
  '52w-high momentum',
  'IPO base',
  'News/event',
  'Investment averaging',
  'Dip buying',
  'Other',
];

export const EMOTION_TAGS: EmotionTag[] = [
  'Calm',
  'Confident',
  'FOMO',
  'Anxious',
  'Revenge',
  'Bored',
  'Greedy',
  'Fearful',
  'Rushed',
  'Hopeful',
];

export const IDEA_SOURCES: IdeaSource[] = [
  'Own analysis',
  'Screener',
  'News',
  'Social media',
  'Friend/colleague',
  'Paid advisory',
  'Broker app discovery',
];

export const EXIT_REASONS: ExitReason[] = [
  'Target hit',
  'Stop hit',
  'Thesis invalidated',
  'Better opportunity',
  'Needed funds',
  'Fear/discomfort',
  'Time stop',
  'Margin pressure (MTF)',
  'Broker square-off',
];

export const MTF_REASONS: MtfReason[] = [
  'capital efficiency',
  'conviction sizing',
  'short-term leverage',
  'only option',
];

export const HORIZONS: { value: TimeHorizon; label: string }[] = [
  { value: '<1w', label: 'Under 1 week' },
  { value: '1-4w', label: '1–4 weeks' },
  { value: '1-3m', label: '1–3 months' },
  { value: '>3m', label: 'Over 3 months' },
];
