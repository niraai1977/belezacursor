import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { RefreshCw, X } from 'lucide-react';

const DISMISS_KEY = 'content-update-dismissed-session';
const POLL_INTERVAL_MS = 30_000;

function getBrandingVersion(data: unknown): string {
  const payload = data as {
    tenant?: { updated_at?: string | null } | null;
    branding?: unknown;
    simple_home_editor?: unknown;
  };

  const tenantUpdatedAt = payload?.tenant?.updated_at ?? '';
  const brandingHash = JSON.stringify(payload?.branding ?? {});
  const simpleHash = JSON.stringify(payload?.simple_home_editor ?? {});

  return `${tenantUpdatedAt}|${brandingHash}|${simpleHash}`;
}

export function ContentUpdateBanner() {
  const queryClient = useQueryClient();
  const [hasUpdate, setHasUpdate] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch { return false; }
  });
  const currentVersionRef = useRef<string | null>(null);

  const openBanner = useCallback(() => {
    setHasUpdate(true);
    setDismissed(false);
    try { sessionStorage.removeItem(DISMISS_KEY); } catch {}
  }, []);

  const checkForContentUpdate = useCallback(async () => {
    const { data, error } = await supabase.functions.invoke('public-tenant-branding', { body: {} });
    if (error || !data) return;

    const nextVersion = getBrandingVersion(data);

    if (!currentVersionRef.current) {
      currentVersionRef.current = nextVersion;
      return;
    }

    if (nextVersion !== currentVersionRef.current) {
      currentVersionRef.current = nextVersion;
      openBanner();
    }
  }, [openBanner]);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      const { data, error } = await supabase.functions.invoke('public-tenant-branding', { body: {} });
      if (!mounted || error || !data) return;
      currentVersionRef.current = getBrandingVersion(data);
    };

    void bootstrap();

    const channel = supabase
      .channel('content-update-banner')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'tenants' },
        () => {
          void checkForContentUpdate();
        }
      )
      .subscribe();

    const intervalId = window.setInterval(() => {
      void checkForContentUpdate();
    }, POLL_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void checkForContentUpdate();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      mounted = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      void supabase.removeChannel(channel);
    };
  }, [checkForContentUpdate, openBanner]);

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries();
    setHasUpdate(false);
  }, [queryClient]);

  const handleDismiss = useCallback(() => {
    setDismissed(true);
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch {}
  }, []);

  if (!hasUpdate || dismissed) return null;

  return (
    <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[9999] bg-primary text-primary-foreground rounded-lg shadow-lg px-4 py-2.5 flex items-center gap-3 max-w-md w-[calc(100%-2rem)] animate-in slide-in-from-top-2">
      <RefreshCw className="h-4 w-4 flex-shrink-0" />
      <p className="text-sm font-medium flex-1">Conteúdo atualizado disponível</p>
      <Button
        size="sm"
        variant="secondary"
        className="flex-shrink-0 h-7 text-xs"
        onClick={handleRefresh}
      >
        Atualizar
      </Button>
      <button
        onClick={handleDismiss}
        className="text-primary-foreground/70 hover:text-primary-foreground p-0.5"
        aria-label="Fechar"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

