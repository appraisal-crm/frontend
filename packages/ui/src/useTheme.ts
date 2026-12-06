import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'appraisal-theme';
const systemTheme = '(prefers-color-scheme: dark)';
const listeners = new Set<() => void>();
let sessionPreference: Theme | undefined;

function readPreference(): Theme | undefined {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // The theme can still be switched for the current page.
  }
  return sessionPreference;
}

function readTheme(): Theme {
  return readPreference() ?? (matchMedia(systemTheme).matches ? 'dark' : 'light');
}

function syncTheme() {
  const theme = readTheme();
  document.documentElement.dataset.theme = theme;
  document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')?.setAttribute('content', theme);
  listeners.forEach((listener) => listener());
}

let stopObserving: (() => void) | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (!stopObserving) {
    const media = matchMedia(systemTheme);
    function handleStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) {
        sessionPreference = undefined;
        syncTheme();
      }
    }

    media.addEventListener('change', syncTheme);
    window.addEventListener('storage', handleStorage);
    stopObserving = () => {
      media.removeEventListener('change', syncTheme);
      window.removeEventListener('storage', handleStorage);
    };
  }
  syncTheme();

  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      stopObserving?.();
      stopObserving = undefined;
    }
  };
}

function setTheme(theme: Theme) {
  const apply = () => {
    sessionPreference = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Keep using the session preference if storage is unavailable.
    }
    syncTheme();
  };

  if (
    typeof document.startViewTransition !== 'function' ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    apply();
  } else {
    document.startViewTransition(apply);
  }
}

function toggle() {
  setTheme(readTheme() === 'dark' ? 'light' : 'dark');
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme);
  return { theme, setTheme, toggle };
}
