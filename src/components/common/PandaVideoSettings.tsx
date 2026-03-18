import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Video, CheckCircle, XCircle, Loader2, ExternalLink, FolderOpen, Settings2 } from 'lucide-react';
import { toast } from 'sonner';
import { usePandaVideos } from '@/hooks/usePandaVideos';

interface PandaVideoSettingsProps {
  tenantId?: string;
}

export function PandaVideoSettings({ tenantId }: PandaVideoSettingsProps) {
  const panda = usePandaVideos();
  const [isEnabled, setIsEnabled] = useState(false);
  const [defaultFolder, setDefaultFolder] = useState('');
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'connected' | 'disconnected'>('unknown');
  const [checking, setChecking] = useState(false);
  const [loadingSettings, setLoadingSettings] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await panda.getSettings();
      if (data) {
        setIsEnabled(data.is_enabled || false);
        setDefaultFolder(data.config?.default_folder || '');
      }
    } catch {
      // No settings yet
    } finally {
      setLoadingSettings(false);
    }
  };

  const handleCheckConnection = async () => {
    setChecking(true);
    try {
      const result = await panda.checkConnection();
      setConnectionStatus(result.connected ? 'connected' : 'disconnected');
      toast[result.connected ? 'success' : 'error'](
        result.connected ? 'Conexão com Panda Videos ativa!' : 'Falha na conexão. Verifique a API key.'
      );
    } catch (err: any) {
      setConnectionStatus('disconnected');
      toast.error(err.message || 'Erro ao verificar conexão.');
    } finally {
      setChecking(false);
    }
  };

  const handleSave = async () => {
    try {
      await panda.saveSettings(isEnabled, { default_folder: defaultFolder }, tenantId);
      toast.success('Configurações de vídeo salvas!');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao salvar.');
    }
  };

  if (loadingSettings) {
    return (
      <Card className="bg-card border-border/50">
        <CardContent className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border/50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Video className="h-4 w-4 text-primary" />
              Panda Videos
            </CardTitle>
            <CardDescription>Configure a integração com o Panda Videos para hospedagem de videoaulas.</CardDescription>
          </div>
          <Badge
            variant="outline"
            className={
              connectionStatus === 'connected'
                ? 'bg-green-500/10 text-green-500 border-green-500/30'
                : connectionStatus === 'disconnected'
                ? 'bg-red-500/10 text-red-500 border-red-500/30'
                : 'bg-muted text-muted-foreground'
            }
          >
            {connectionStatus === 'connected' && <><CheckCircle className="h-3 w-3 mr-1" />Conectado</>}
            {connectionStatus === 'disconnected' && <><XCircle className="h-3 w-3 mr-1" />Desconectado</>}
            {connectionStatus === 'unknown' && 'Não verificado'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/50">
          <div>
            <p className="text-sm font-medium">Ativar Panda Videos</p>
            <p className="text-xs text-muted-foreground">Permitir upload de vídeos via Panda Videos API</p>
          </div>
          <Switch checked={isEnabled} onCheckedChange={setIsEnabled} />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <FolderOpen className="h-3 w-3" /> Pasta padrão (opcional)
          </Label>
          <Input
            placeholder="ID da pasta padrão no Panda Videos"
            value={defaultFolder}
            onChange={(e) => setDefaultFolder(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">Deixe em branco para usar a raiz.</p>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={handleCheckConnection} disabled={checking} className="gap-2">
            {checking ? <Loader2 className="h-3 w-3 animate-spin" /> : <Settings2 className="h-3 w-3" />}
            Testar Conexão
          </Button>
          <Button size="sm" onClick={handleSave} disabled={panda.loading} className="gap-2">
            {panda.loading && <Loader2 className="h-3 w-3 animate-spin" />}
            Salvar
          </Button>
          <a
            href="https://dashboard.pandavideo.com.br"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto"
          >
            <Button variant="ghost" size="sm" className="gap-1 text-xs text-muted-foreground">
              <ExternalLink className="h-3 w-3" /> Painel Panda
            </Button>
          </a>
        </div>

        <div className="rounded-lg border border-border/50 bg-muted/20 p-3 space-y-2">
          <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
            <Settings2 className="h-3 w-3" /> Configuração da API Key
          </p>
          <p className="text-xs text-muted-foreground">
            A API key do Panda Videos deve ser configurada como secret <code className="bg-muted px-1 rounded">PANDA_VIDEOS_API_KEY</code> nas configurações do backend. 
            Solicite ao administrador do sistema para adicionar esta chave.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
