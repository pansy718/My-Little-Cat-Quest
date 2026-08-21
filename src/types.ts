export type CatPersonalityType = 'tsundere' | 'gentle' | 'curious' | 'fluffy';

export type CatActionType = 'idle' | 'petting' | 'eating' | 'playing' | 'sleeping' | 'curious' | 'happy_purr';

export interface CatProfile {
  id: string;
  name: string;
  breed: string; // e.g. "삼색이", "치즈태비", "턱시도 코숏", "크림 페르시안"
  personality: CatPersonalityType;
  personalityLabel: string;
  catchphrase: string;
  intro: string;
  endingPhrase: string[]; // e.g. ["~냥!", "~냐앙", "~골골"]
  themeColor: {
    primary: string;
    secondary: string;
    accent: string;
    lightBg: string;
    badgeBg: string;
  };
  visual: {
    baseCoat: string;
    furPattern: 'calico' | 'tabby' | 'tuxedo' | 'cream';
    patchColor1?: string;
    patchColor2?: string;
    eyeColor: string;
    earColor: string;
    bellyColor: string;
    noseColor: string;
  };
  favoriteTreat: string;
  favoriteToy: string;
  comfortQuote: string;
}

export interface CatMoodState {
  happiness: number; // 0 - 100
  affection: number; // 0 - 100
  energy: number; // 0 - 100
  purrGauge: number; // 0 - 100
  currentAction: CatActionType;
  level: number;
  exp: number;
  streakDays: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'cat' | 'system';
  text: string;
  timestamp: number;
  reaction?: 'heart' | 'purr' | 'snack' | 'star' | 'sparkle' | 'paw';
}

export interface HealingQuest {
  id: string;
  title: string;
  category: 'hydration' | 'mindfulness' | 'nature' | 'movement' | 'comfort' | 'gratitude';
  categoryLabel: string;
  categoryIcon: string;
  description: string;
  actionTip: string;
  rewardExp: number;
  rewardSnacks: number;
  completed: boolean;
  completedAt?: string;
  catCheer: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  icon: string;
  category: 'snack' | 'toy' | 'deco';
  count: number;
  description: string;
  happinessBonus: number;
  affectionBonus: number;
  action: CatActionType;
}

export interface CatDiaryEntry {
  id: string;
  date: string;
  catId: string;
  catName: string;
  userTopic: string;
  catSummary: string;
  moodStamp: 'happy' | 'peaceful' | 'loved' | 'relaxed' | 'proud';
  questsDone: number;
}

export type AmbienceSoundType = 'none' | 'purr' | 'rain' | 'fireplace' | 'cozy_room' | 'musicbox';
