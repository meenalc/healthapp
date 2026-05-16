import { create } from 'zustand';

export interface PreferenceProfile {
  dietary_style: string;
  allergies: string[];
  disliked_ingredients: string[];
  favorite_cuisines: string[];
  household_size: number;
  max_cook_time_minutes: number;
  weekly_budget_usd: number;
  implicit_signals: Array<{ signal: string; confidence: number }>;
}

const defaultProfile: PreferenceProfile = {
  dietary_style: 'omnivore',
  allergies: [],
  disliked_ingredients: [],
  favorite_cuisines: [],
  household_size: 1,
  max_cook_time_minutes: 60,
  weekly_budget_usd: 100,
  implicit_signals: [],
};

interface UserState {
  isOnboarded: boolean;
  preferences: PreferenceProfile;
  setPreferences: (prefs: Partial<PreferenceProfile>) => void;
  setOnboarded: (status: boolean) => void;
  loadPreferences: (prefs: PreferenceProfile | null) => void;
}

export const useUserStore = create<UserState>((set) => ({
  isOnboarded: false,
  preferences: defaultProfile,
  setPreferences: (prefs) => set((state) => ({ preferences: { ...state.preferences, ...prefs } })),
  setOnboarded: (status) => set({ isOnboarded: status }),
  loadPreferences: (prefs) => set({ preferences: prefs || defaultProfile, isOnboarded: !!prefs }),
}));
