import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const NAV_STATE_KEY = 'nav-persisted-state';
const SCROLL_KEY_PREFIX = 'scroll-pos-';

interface PersistedNavState {
  pathname: string;
  search: string;
  timestamp: number;
}

/**
 * Persists the current route and scroll position to localStorage.
 * Restores scroll position when navigating back to a route.
 * Does NOT force any navigation — just records state for recovery after app eviction.
 */
export function useNavigationPersistence() {
  const location = useLocation();
  const prevPathname = useRef(location.pathname);

  // Save route on every navigation
  useEffect(() => {
    const state: PersistedNavState = {
      pathname: location.pathname,
      search: location.search,
      timestamp: Date.now(),
    };
    try {
      localStorage.setItem(NAV_STATE_KEY, JSON.stringify(state));
    } catch {}
  }, [location.pathname, location.search]);

  // Save scroll position for previous route, restore for current
  useEffect(() => {
    // Save scroll of previous route
    if (prevPathname.current !== location.pathname) {
      try {
        localStorage.setItem(
          SCROLL_KEY_PREFIX + prevPathname.current,
          String(window.scrollY)
        );
      } catch {}
    }

    // Restore scroll for current route
    const savedScroll = localStorage.getItem(SCROLL_KEY_PREFIX + location.pathname);
    if (savedScroll) {
      requestAnimationFrame(() => {
        window.scrollTo(0, parseInt(savedScroll, 10) || 0);
      });
    } else {
      window.scrollTo(0, 0);
    }

    prevPathname.current = location.pathname;
  }, [location.pathname]);
}

/**
 * Get the last persisted route (useful for recovery after full app eviction by OS).
 */
export function getPersistedRoute(): PersistedNavState | null {
  try {
    const raw = localStorage.getItem(NAV_STATE_KEY);
    if (!raw) return null;
    const state = JSON.parse(raw) as PersistedNavState;
    // Only valid for 1 hour
    if (Date.now() - state.timestamp > 60 * 60 * 1000) return null;
    return state;
  } catch {
    return null;
  }
}
