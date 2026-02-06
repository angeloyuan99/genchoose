
import { TraitWeights } from './types';

export const INITIAL_SCORES: TraitWeights = {
  vibrancy: 0,
  complexity: 0,
  organic: 0,
  energy: 0,
  mood: 0
};

export const MAX_ROUNDS = 10;

export const TRAIT_LABELS: Record<keyof TraitWeights, { low: string; high: string }> = {
  vibrancy: { low: 'Subtle & Soft', high: 'Bold & Bright' },
  complexity: { low: 'Clean & Simple', high: 'Detailed & Full' },
  organic: { low: 'Modern & Urban', high: 'Natural & Wild' },
  energy: { low: 'Quiet & Still', high: 'Active & Lively' },
  mood: { low: 'Deep & Moody', high: 'Light & Cheerful' }
};
