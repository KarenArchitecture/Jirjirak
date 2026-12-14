import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from 'react';
import { createStore, useStore, type StoreApi } from 'zustand';
import { ambientAudio } from '../services/ambientAudio';
import { Logo3DStyleId } from '../components/ui/logo-3d/types';

export type LandingLayoutMode = 'classic' | 'zigzag' | 'editorial';

interface GlobalState {
  isWorldLoaded: boolean;
  setWorldLoaded: (loaded: boolean) => void;
  
  // 3D Logo Configuration (Preserved for future Admin Studio Panel)
  logo3dStyle: Logo3DStyleId;
  setLogo3dStyle: (style: Logo3DStyleId) => void;

  // Landing Page Architectural Layout Mode ('classic' | 'zigzag' | 'editorial')
  landingLayoutMode: LandingLayoutMode;
  setLandingLayoutMode: (mode: LandingLayoutMode) => void;

  // Filter Design Model (20 Creative Variations)
  filterModelId: string;
  setFilterModelId: (modelId: string) => void;

  // Theme State
  isNight: boolean;
  setIsNight: (night: boolean) => void;
  toggleNight: () => void;
  
  // Icon animation preview state (allows button animations to complete visually BEFORE page theme changes)
  iconNightPreview: boolean;

  // Language State
  currentLang: 'EN' | 'FA';
  setLang: (lang: 'EN' | 'FA') => void;
  toggleLang: () => void;
  
  // Language animation preview state (allows keycap flip animation to finish visually BEFORE layout changes)
  iconLangPreview: 'EN' | 'FA';

  // Audio State (Original Gramophone)
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  togglePlay: () => void;

  // Story / Library Architectural Icon Model ('ancient-codex' | 'library-rotunda' | 'mechanical-quill' | 'archival-lantern' | 'cinema-projector')
  storyIconModel: string;
  setStoryIconModel: (id: string) => void;

  // Screen Transition State
  transitionPhase: 'idle' | 'covering' | 'paused' | 'uncovering';
  transitionLang?: 'EN' | 'FA';
  triggerTransition: (action: () => void, targetLang?: 'EN' | 'FA') => void;
}

const makeStore = (lang: 'EN' | 'FA', navigateLocale: (lang: 'EN' | 'FA') => void) => {
  // Timers belong to this locale provider, not to the lifetime of the tab.
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const schedule = (callback: () => void, delay: number) => {
    const timer = setTimeout(() => {
      timers.delete(timer);
      callback();
    }, delay);
    timers.add(timer);
  };
  const cancelTimers = () => {
    timers.forEach(timer => clearTimeout(timer));
    timers.clear();
  };
  const store = createStore<GlobalState>()((set, get) => ({
  isWorldLoaded: false,
  setWorldLoaded: (loaded) => set({ isWorldLoaded: loaded }),

  // =========================================================================
  // ⚠️ اخطار بسیار مهم سیستمی (CRITICAL PRESERVATION NOTICE)
  // به هیچ‌عنوان هیچ دستیار هوش مصنوعی (AI) یا برنامه‌نویسی حق ندارد استایل‌های
  // سه‌بعدی و شیشه‌ای لوگوی جیرجیرک را پاک کند، تا زمانی که تایید صریح و مستقیم
  // از کارفرما گرفته نشده باشد. این استایل‌ها برای فعال‌سازی مجدد و سوییچ در
  // پنل ادمین که در آینده ساخته خواهد شد کاملاً رزرو و ذخیره شده‌اند.
  // =========================================================================
  logo3dStyle: 'glass-crystal-prism',
  setLogo3dStyle: (style: Logo3DStyleId) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jirjirak_logo_3d_style', style);
    }
    set({ logo3dStyle: style });
  },

  // Story / Library Icon Model (Default to rolling-ladder)
  storyIconModel: 'rolling-ladder',
  setStoryIconModel: (id: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jirjirak_story_icon', id);
    }
    set({ storyIconModel: id });
  },

  // Landing Page Architectural Layout Mode
  landingLayoutMode: 'classic',
  setLandingLayoutMode: (mode) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jirjirak_layout_mode', mode);
    }
    set({ landingLayoutMode: mode });
  },

  // Curated Filter Models State (Model 05 - Floating Island)
  filterModelId: 'model-05',
  setFilterModelId: (modelId: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jirjirak_filter_model', modelId);
    }
    set({ filterModelId: modelId });
  },

  // Theme - Locked to Permanent Night / Dark Mode (Light mode commented out for maximum performance)
  isNight: true,
  iconNightPreview: true,
  setIsNight: (_night) => {
    // Light mode is disabled - permanent dark mode
    set({ isNight: true, iconNightPreview: true });
    ambientAudio.setNightMode(true);
  },
  toggleNight: () => {
    // Light mode commented out:
    /*
    if (get().transitionPhase !== 'idle') return;
    const nextNight = !get().isNight;
    set({ iconNightPreview: nextNight });
    schedule(() => {
      get().triggerTransition(() => {
        set({ isNight: nextNight });
        ambientAudio.setNightMode(nextNight);
      }, get().currentLang);
    }, 550);
    */
  },

  // Language (Default English)
  currentLang: lang,
  iconLangPreview: lang,
  setLang: (lang) => navigateLocale(lang),
  toggleLang: () => {
    if (get().transitionPhase !== 'idle') return;
    const nextLang = get().currentLang === 'FA' ? 'EN' : 'FA';

    // 1. Immediately toggle the button icon preview state!
    // The typewriter keycap flips 180 degrees with spring physics and the outer gear rotates
    set({ iconLangPreview: nextLang });

    // 2. Wait 550ms for the keycap flip animation to finish cleanly
    schedule(() => {
      // 3. Now trigger the transition curtain.
      // Layout, direction (RTL/LTR) and texts will ONLY apply when curtain is fully covering the screen!
      get().triggerTransition(() => {
        navigateLocale(nextLang);
      }, nextLang);
    }, 550);
  },

  // Audio Playback
  isPlaying: false,
  setIsPlaying: (playing: boolean) => {
    if (playing) {
      ambientAudio.play(get().isNight);
    } else {
      ambientAudio.stop();
    }
    set({ isPlaying: playing });
  },
  togglePlay: () => {
    const nextPlaying = !get().isPlaying;
    if (nextPlaying) {
      ambientAudio.play(get().isNight);
    } else {
      ambientAudio.stop();
    }
    set({ isPlaying: nextPlaying });
  },

  // Transition State Lifecycle:
  // Step 1: Curtain covers the screen (800ms)
  // Step 2: Screen is 100% covered -> apply the actual state changes (theme colors / RTL-LTR / text)!
  // Step 3: Exact 4-SECOND PAUSE/HOLD: 4000ms with official logo, slogan and progress bar
  // Step 4: Uncovering (800ms) revealing the newly transformed page
  transitionPhase: 'idle',
  transitionLang: undefined,
  triggerTransition: (action: () => void, targetLang?: 'EN' | 'FA') => {
    if (get().transitionPhase !== 'idle') return;

    // 1. Start Covering the screen with the target language recognized on the curtain
    set({ 
      transitionPhase: 'covering',
      transitionLang: targetLang || get().currentLang 
    });

    // 2. Screen is completely covered (at 800ms).
    // Now execute state changes (theme colors, RTL layout, texts) safely and silently behind the curtain!
    schedule(() => {
      action();
      set({ transitionPhase: 'paused' });
    }, 800);

    // 3. Exactly after 4 FULL SECONDS of coverage (800ms + 4000ms = 4800ms), begin Uncovering!
    schedule(() => {
      set({ transitionPhase: 'uncovering' });
    }, 4800);

    // 4. Return to idle after uncovering finishes (4800ms + 800ms = 5600ms)
    schedule(() => {
      set({ 
        transitionPhase: 'idle',
        transitionLang: undefined 
      });
    }, 5600);
  },
  }));
  return { store, cancelTimers };
};

const StoreContext = createContext<StoreApi<GlobalState> | null>(null);
export function GlobalStoreProvider({lang, navigateLocale, children}: {lang: 'EN' | 'FA'; navigateLocale: (lang: 'EN' | 'FA') => void; children: ReactNode}) {
  const [{store, cancelTimers}] = useState(() => makeStore(lang, navigateLocale));
  useEffect(() => cancelTimers, [cancelTimers]);
  return createElement(StoreContext.Provider, {value: store}, children);
}
export function useGlobalStore(): GlobalState;
export function useGlobalStore<T>(selector: (state: GlobalState) => T): T;
export function useGlobalStore<T>(selector?: (state: GlobalState) => T): T | GlobalState {
  const store = useContext(StoreContext);
  if (!store) throw new Error('Missing GlobalStoreProvider');
  return useStore(store, selector ?? ((state: GlobalState) => state as T));
}
