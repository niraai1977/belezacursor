import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from '@/components/ui/button';
import { RefreshCw, X } from 'lucide-react';
import { useState, useCallback, useEffect, useRef } from 'react';

const DISMISS_SESSION_KEY = 'pwa-update-dismissed-session';

function isStandaloneMode() {
  try {
    return window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true;
  } catch {
    return false;
  }
}

export function PWAUpdatePrompt() {
  const intervalRef = useRef<number | null>(null);
  const autoUpdatedRef = useRef(false);

  // Dismiss only for current session (never block a new deploy across sessions)
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onNeedRefresh() {
      // Always reopen when a new update is detected
      setDismissed(false);
      autoUpdatedRef.current = false;
      try {
        sessionStorage.removeItem(DISMISS_SESSION_KEY);
      } catch {}
    },
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        // Immediate check + periodic background checks
        void registration.update();

        if (intervalRef.current) {
          window.clearInterval(intervalRef.current);
        }

        intervalRef.current = window.setInterval(() => {
          void registration.update();
        }, 5 * 60 * 1000);
      }
    },
    onRegisterError(error) {
      console.error('SW registration error:', error);
    },
  });

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, []);

  // On desktop browser tabs, auto-apply updates to avoid stale published app cache.
  useEffect(() => {
    if (!needRefresh || autoUpdatedRef.current) return;
    if (isStandaloneMode()) return;

    autoUpdatedRef.current = true;
    void updateServiceWorker(true).catch((error) => {
      autoUpdatedRef.current = false;
      console.error('SW auto-update error:', error);
    });
  }, [needRefresh, updateServiceWorker]);

  const handleDismiss = useCallback(() => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_SESSION_KEY, '1');
    } catch {}
  }, []);

  if (!needRefresh) return null;

  if (dismissed) {
    return (
      <Button
        size="sm"
        onClick={() => setDismissed(false)}
        className="fixed bottom-4 right-4 z-[9999] rounded-full shadow-lg"
      >
        <RefreshCw className="h-4 w-4 mr-2" />
        Atualização disponível
      </Button>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-[9999] bg-card border border-border rounded-lg shadow-lg p-4 flex items-center gap-3">
      <RefreshCw className="h-5 w-5 text-primary flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground">Atualização disponível</p>
        <p className="text-xs text-muted-foreground">Uma nova versão está pronta.</p>
      </div>
      <Button
        size="sm"
        onClick={async () => {
          try {
            await updateServiceWorker(true);
          } catch (error) {
            console.error('SW update error:', error);
          }
        }}
        className="flex-shrink-0"
      >
        Atualizar
      </Button>
      <button
        onClick={handleDismiss}
        className="text-muted-foreground hover:text-foreground p-1"
        aria-label="Fechar aviso de atualização"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
