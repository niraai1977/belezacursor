import { useNavigationPersistence } from '@/hooks/useNavigationPersistence';

/**
 * Renders nothing — just activates navigation/scroll persistence.
 * Must be placed inside <BrowserRouter>.
 */
export function NavigationPersistenceProvider() {
  useNavigationPersistence();
  return null;
}
