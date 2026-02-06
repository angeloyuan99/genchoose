
export enum AppState {
  WELCOME = 'WELCOME',
  PLAYING = 'PLAYING',
  LOADING = 'LOADING',
  RESULTS = 'RESULTS'
}

export interface TraitWeights {
  vibrancy: number;    // -1 (Muted) to 1 (Vibrant)
  complexity: number;  // -1 (Minimal) to 1 (Maximal)
  organic: number;     // -1 (Synthetic) to 1 (Natural)
  energy: number;      // -1 (Calm) to 1 (Dynamic)
  mood: number;        // -1 (Somber) to 1 (Cheerful)
}

export interface ImageOption {
  id: string;
  url: string;
  prompt: string;
  weights: TraitWeights;
}

export interface ImagePair {
  left: ImageOption;
  right: ImageOption;
}

export interface UserProfile {
  scores: TraitWeights;
  totalChoices: number;
  history: string[];
}

export interface PersonalityAnalysis {
  title: string;
  description: string;
  archetype: string;
  keyTraits: string[];
}
