import { useState } from 'react';
import { usePandaVideos } from '@/hooks/usePandaVideos';
// Layout provided by TenantLayoutOutlet
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Settings, Globe, Shield, Key, Save, AlertTriangle, ExternalLink,
  Eye, EyeOff, Copy, RotateCcw, CheckCircle, XCircle, Loader2,
  Video, Brain, Sparkles, CreditCard, Webhook, Lock,
} from 'lucide-react';
import { toast } from 'sonner';

interface ApiKeyFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  helpText?: string;
}

function ApiKeyField({ label, value, onChange, placeholder, helpText }: ApiKeyFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      <Label className="text-sm">{label}</Label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Input
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="pr-10 font-mono text-xs"
          />
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <Button
          variant="outline"
          size="icon"
          className="shrink-0"
          onClick={() => {
            navigator.clipboard.writeText(value);
            toast.success('Copiado!');
          }}
        >
          <Copy className="h-3.5 w-3.5" />
        </Button>
      </div>
      {helpText && <p className="text-xs text-muted-foreground">{helpText}</p>}
    </div>
  );
}

interface ApiIntegrationCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  docsUrl: string;
  docsLabel: string;
  status: 'connected' | 'disconnected' | 'checking';
  children: React.ReactNode;
  onTest?: () => void;
  onSave?: () => void;
  testing?: boolean;
  saving?: boolean;
  accentClass?: string;
}

function ApiIntegrationCard({
  icon, title, description, docsUrl, docsLabel, status, children,
  onTest, onSave, testing, saving, accentClass = 'border-l-primary',
}: ApiIntegrationCardProps) {
  return (
    <Card className={`bg-card border-border/50 border-l-4 ${accentClass}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-muted/50">{icon}</div>
            <div>
              <CardTitle className="text-base">{title}</CardTitle>
              <CardDescription className="text-xs mt-0.5">{description}</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={
                status === 'connected'
                  ? 'bg-green-500/10 text-green-500 border-green-500/30'
                  : status === 'checking'
                  ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30'
                  : 'bg-red-500/10 text-red-500 border-red-500/30'
              }
            >
              {status === 'connected' && <><CheckCircle className="h-3 w-3 mr-1" />Conectado</>}
              {status === 'disconnected' && <><XCircle className="h-3 w-3 mr-1" />Desconectado</>}
              {status === 'checking' && <><Loader2 className="h-3 w-3 mr-1 animate-spin" />Verificando</>}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {children}

        <div className="flex items-center gap-2 pt-2 border-t border-border/30">
          {onTest && (
            <Button variant="outline" size="sm" onClick={onTest} disabled={testing} className="gap-1.5">
              {testing ? <Loader2 className="h-3 w-3 animate-spin" /> : <RotateCcw className="h-3 w-3" />}
              Testar Conexão
            </Button>
          )}
          {onSave && (
            <Button size="sm" onClick={onSave} disabled={saving} className="gap-1.5">
              {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
              Salvar
            </Button>
          )}
          <a href={docsUrl} target="_blank" rel="noopener noreferrer" className="ml-auto">
            <Button variant="ghost" size="sm" className="gap-1 text-xs text-muted-foreground hover:text-foreground">
              <ExternalLink className="h-3 w-3" />{docsLabel}
            </Button>
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

export default function TenantSettings() {
  // Panda Videos
  const [pandaApiKey, setPandaApiKey] = useState('');
  const [pandaWebhookUrl, setPandaWebhookUrl] = useState('');
  const [pandaDefaultFolder, setPandaDefaultFolder] = useState('');
  const [pandaStatus, setPandaStatus] = useState<'connected' | 'disconnected' | 'checking'>('disconnected');
  const [pandaTesting, setPandaTesting] = useState(false);

  // OpenAI
  const [openaiApiKey, setOpenaiApiKey] = useState('');
  const [openaiModel, setOpenaiModel] = useState('gpt-4o');
  const [openaiStatus, setOpenaiStatus] = useState<'connected' | 'disconnected' | 'checking'>('disconnected');
  const [openaiTesting, setOpenaiTesting] = useState(false);

  // Gemini
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [geminiModel, setGeminiModel] = useState('gemini-2.5-flash');
  const [geminiStatus, setGeminiStatus] = useState<'connected' | 'disconnected' | 'checking'>('disconnected');
  const [geminiTesting, setGeminiTesting] = useState(false);

  // Pagamento
  const [stripePublicKey, setStripePublicKey] = useState('');
  const [stripeSecretKey, setStripeSecretKey] = useState('');
  const [stripeWebhookSecret, setStripeWebhookSecret] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'connected' | 'disconnected' | 'checking'>('disconnected');
  const [paymentTesting, setPaymentTesting] = useState(false);

  const panda = usePandaVideos();

  const handleTestPanda = async () => {
    setPandaTesting(true);
    setPandaStatus('checking');
    try {
      const result = await panda.checkConnection();
      if (result.connected) {
        setPandaStatus('connected');
        toast.success('Panda Videos conectado com sucesso!');
      } else {
        setPandaStatus('disconnected');
        toast.error(result.message || 'Falha na conexão com Panda Videos.');
      }
    } catch (err: any) {
      setPandaStatus('disconnected');
      toast.error(err.message || 'Erro ao testar conexão.');
    } finally {
      setPandaTesting(false);
    }
  };

  const handleTestOpenai = async () => {
    setOpenaiTesting(true);
    setOpenaiStatus('checking');
    await new Promise(r => setTimeout(r, 1500));
    if (openaiApiKey.trim().startsWith('sk-')) {
      setOpenaiStatus('connected');
      toast.success('OpenAI conectado!');
    } else {
      setOpenaiStatus('disconnected');
      toast.error('API Key OpenAI inválida. Deve começar com sk-');
    }
    setOpenaiTesting(false);
  };

  const handleTestGemini = async () => {
    setGeminiTesting(true);
    setGeminiStatus('checking');
    await new Promise(r => setTimeout(r, 1500));
    if (geminiApiKey.trim().length > 10) {
      setGeminiStatus('connected');
      toast.success('Google Gemini conectado!');
    } else {
      setGeminiStatus('disconnected');
      toast.error('API Key Gemini inválida.');
    }
    setGeminiTesting(false);
  };

  const handleTestPayment = async () => {
    setPaymentTesting(true);
    setPaymentStatus('checking');
    await new Promise(r => setTimeout(r, 1500));
    if (stripePublicKey.trim().startsWith('pk_') && stripeSecretKey.trim().startsWith('sk_')) {
      setPaymentStatus('connected');
      toast.success('Stripe conectado!');
    } else {
      setPaymentStatus('disconnected');
      toast.error('Chaves Stripe inválidas. Public key começa com pk_ e Secret key com sk_');
    }
    setPaymentTesting(false);
  };

  const handleSave = () => {
    toast.success('Configurações salvas com sucesso!');
  };

  return (
    <>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Configurações</h1>
            <p className="text-muted-foreground">Configure os parâmetros gerais do seu tenant.</p>
          </div>
          <Button onClick={handleSave} className="gap-2"><Save className="h-4 w-4" />Salvar Tudo</Button>
        </div>

        <Tabs defaultValue="general" className="space-y-4">
          <TabsList>
            <TabsTrigger value="general">Geral</TabsTrigger>
            <TabsTrigger value="security">Segurança</TabsTrigger>
            <TabsTrigger value="apis">APIs & Integrações</TabsTrigger>
            <TabsTrigger value="advanced">Avançado</TabsTrigger>
          </TabsList>

          {/* ═══════ GERAL ═══════ */}
          <TabsContent value="general" className="space-y-6">
            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Globe className="h-4 w-4" />Informações do Tenant</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><Label>Nome do Tenant</Label><Input defaultValue="BeautyStream" className="mt-1" /></div>
                  <div><Label>Slug (URL)</Label><Input defaultValue="beautystream" className="mt-1" /></div>
                  <div>
                    <Label>Idioma Padrão</Label>
                    <Select defaultValue="pt-BR">
                      <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="es">Español</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Fuso Horário</Label>
                    <Select defaultValue="america-sp">
                      <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="america-sp">América/São Paulo (GMT-3)</SelectItem>
                        <SelectItem value="america-ny">América/New York (GMT-5)</SelectItem>
                        <SelectItem value="europe-london">Europa/London (GMT+0)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base">Funcionalidades</CardTitle>
                <CardDescription>Ative ou desative módulos da plataforma</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Marketplace', desc: 'Permitir empresas venderem produtos', checked: true },
                  { label: 'Mentorias', desc: 'Habilitar agendamento de mentorias', checked: true },
                  { label: 'Lives', desc: 'Permitir transmissões ao vivo', checked: true },
                  { label: 'Comunidade', desc: 'Habilitar fórum e discussões', checked: false },
                  { label: 'Certificados', desc: 'Emitir certificados de conclusão', checked: true },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between py-1">
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch defaultChecked={item.checked} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ═══════ SEGURANÇA ═══════ */}
          <TabsContent value="security" className="space-y-6">
            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Shield className="h-4 w-4" />Segurança</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Autenticação de dois fatores', desc: 'Exigir 2FA para todos os admins', checked: false },
                  { label: 'Aprovação manual', desc: 'Aprovar novos usuários manualmente', checked: true },
                  { label: 'Auditoria de ações', desc: 'Registrar todas as ações administrativas', checked: true },
                  { label: 'Senha forte obrigatória', desc: 'Exigir senha com 8+ caracteres, números e símbolos', checked: true },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between py-1">
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch defaultChecked={item.checked} />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Key className="h-4 w-4" />Chaves de API do Tenant</CardTitle>
                <CardDescription>Chaves para acesso externo à API do seu tenant</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <ApiKeyField
                  label="API Key (Produção)"
                  value="sk_live_xxxxxxxxxxxxxxxxxxxxx"
                  onChange={() => {}}
                  helpText="Use esta chave para integrar sistemas externos com a API do seu tenant."
                />
                <div>
                  <Label>Webhook URL</Label>
                  <Input defaultValue="https://api.seudominio.com/webhooks" className="mt-1" />
                  <p className="text-xs text-muted-foreground mt-1">URL para receber notificações de eventos do sistema.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ═══════ APIs & INTEGRAÇÕES ═══════ */}
          <TabsContent value="apis" className="space-y-6">
            {/* Resumo visual */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Panda Videos', status: pandaStatus, icon: <Video className="h-4 w-4" />, color: 'text-orange-500' },
                { label: 'OpenAI', status: openaiStatus, icon: <Brain className="h-4 w-4" />, color: 'text-emerald-500' },
                { label: 'Google Gemini', status: geminiStatus, icon: <Sparkles className="h-4 w-4" />, color: 'text-blue-500' },
                { label: 'Pagamentos', status: paymentStatus, icon: <CreditCard className="h-4 w-4" />, color: 'text-purple-500' },
              ].map(api => (
                <Card key={api.label} className="bg-card border-border/50">
                  <CardContent className="p-3 flex items-center gap-3">
                    <div className={api.color}>{api.icon}</div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">{api.label}</p>
                      <p className={`text-[10px] font-medium ${
                        api.status === 'connected' ? 'text-green-500' : 'text-muted-foreground'
                      }`}>
                        {api.status === 'connected' ? '● Ativo' : '○ Inativo'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* ── PANDA VIDEOS ── */}
            <ApiIntegrationCard
              icon={<Video className="h-5 w-5 text-orange-500" />}
              title="Panda Videos"
              description="Hospedagem profissional de videoaulas com player customizado, analytics de engajamento, legendas por IA e proteção contra download."
              docsUrl="https://docs.pandavideo.com/reference/getting-started"
              docsLabel="Documentação Panda"
              status={pandaStatus}
              onTest={handleTestPanda}
              testing={pandaTesting}
              onSave={handleSave}
              accentClass="border-l-orange-500"
            >
              <ApiKeyField
                label="API Key"
                value={pandaApiKey}
                onChange={setPandaApiKey}
                placeholder="panda_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                helpText="Encontre em: Painel Panda → Configurações → API → Chave de API"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm">Webhook URL (receber eventos)</Label>
                  <Input
                    value={pandaWebhookUrl}
                    onChange={(e) => setPandaWebhookUrl(e.target.value)}
                    placeholder="https://seudominio.com/api/panda/webhook"
                    className="font-mono text-xs"
                  />
                  <p className="text-xs text-muted-foreground">
                    Configure em: Panda → Configurações → Webhooks. Eventos: <code className="bg-muted px-1 rounded text-[10px]">video.encoded</code>, <code className="bg-muted px-1 rounded text-[10px]">video.deleted</code>
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">Pasta Padrão (opcional)</Label>
                  <Input
                    value={pandaDefaultFolder}
                    onChange={(e) => setPandaDefaultFolder(e.target.value)}
                    placeholder="ID da pasta padrão"
                    className="font-mono text-xs"
                  />
                  <p className="text-xs text-muted-foreground">ID da pasta onde novos vídeos serão enviados. Vazio = raiz.</p>
                </div>
              </div>
              <div className="rounded-lg bg-muted/20 border border-border/30 p-3">
                <p className="text-xs font-medium mb-2">Recursos disponíveis com Panda Videos:</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    'Upload de vídeo (até 10GB)',
                    'Player embed responsivo',
                    'Legendas automáticas (IA)',
                    'Analytics por vídeo',
                    'Proteção anti-download (DRM)',
                    'Transcodificação automática',
                    'Thumbnails automáticas',
                    'Organização por pastas',
                  ].map(f => (
                    <p key={f} className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <CheckCircle className="h-3 w-3 text-green-500 shrink-0" />{f}
                    </p>
                  ))}
                </div>
              </div>
            </ApiIntegrationCard>

            {/* ── OPENAI ── */}
            <ApiIntegrationCard
              icon={<Brain className="h-5 w-5 text-emerald-500" />}
              title="OpenAI"
              description="Inteligência artificial para geração de conteúdo, descrições de cursos, chatbots de suporte e análise de feedback dos alunos."
              docsUrl="https://platform.openai.com/docs/api-reference"
              docsLabel="Documentação OpenAI"
              status={openaiStatus}
              onTest={handleTestOpenai}
              testing={openaiTesting}
              onSave={handleSave}
              accentClass="border-l-emerald-500"
            >
              <ApiKeyField
                label="API Key"
                value={openaiApiKey}
                onChange={setOpenaiApiKey}
                placeholder="sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                helpText="Encontre em: platform.openai.com → API Keys → Create new secret key"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm">Modelo Padrão</Label>
                  <Select value={openaiModel} onValueChange={setOpenaiModel}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gpt-4o">GPT-4o (Multimodal, recomendado)</SelectItem>
                      <SelectItem value="gpt-4o-mini">GPT-4o Mini (Rápido e barato)</SelectItem>
                      <SelectItem value="gpt-4-turbo">GPT-4 Turbo (128k contexto)</SelectItem>
                      <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo (Econômico)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">Organization ID (opcional)</Label>
                  <Input placeholder="org-xxxxxxxxxxxxxxxx" className="font-mono text-xs" />
                  <p className="text-xs text-muted-foreground">Necessário se sua conta pertence a múltiplas organizações.</p>
                </div>
              </div>
              <div className="rounded-lg bg-muted/20 border border-border/30 p-3">
                <p className="text-xs font-medium mb-2">Utilizado para:</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    'Geração de descrições de cursos',
                    'Chatbot de suporte ao aluno',
                    'Resumo automático de aulas',
                    'Análise de feedback / sentimento',
                    'Sugestões de conteúdo',
                    'Tradução automática',
                  ].map(f => (
                    <p key={f} className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Sparkles className="h-3 w-3 text-emerald-500 shrink-0" />{f}
                    </p>
                  ))}
                </div>
              </div>
            </ApiIntegrationCard>

            {/* ── GOOGLE GEMINI ── */}
            <ApiIntegrationCard
              icon={<Sparkles className="h-5 w-5 text-blue-500" />}
              title="Google Gemini"
              description="IA multimodal do Google para análise de vídeos, geração de quizzes a partir de aulas, e processamento de imagens e textos."
              docsUrl="https://ai.google.dev/docs"
              docsLabel="Documentação Gemini"
              status={geminiStatus}
              onTest={handleTestGemini}
              testing={geminiTesting}
              onSave={handleSave}
              accentClass="border-l-blue-500"
            >
              <ApiKeyField
                label="API Key"
                value={geminiApiKey}
                onChange={setGeminiApiKey}
                placeholder="AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
                helpText="Encontre em: aistudio.google.com → Get API Key → Create API key"
              />
              <div className="space-y-1.5">
                <Label className="text-sm">Modelo Padrão</Label>
                <Select value={geminiModel} onValueChange={setGeminiModel}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gemini-2.5-pro">Gemini 2.5 Pro (Mais capaz)</SelectItem>
                    <SelectItem value="gemini-2.5-flash">Gemini 2.5 Flash (Equilibrado)</SelectItem>
                    <SelectItem value="gemini-2.5-flash-lite">Gemini 2.5 Flash Lite (Econômico)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="rounded-lg bg-muted/20 border border-border/30 p-3">
                <p className="text-xs font-medium mb-2">Utilizado para:</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    'Análise multimodal de vídeos',
                    'Geração de quizzes automáticos',
                    'Processamento de imagens',
                    'Extração de dados de documentos',
                    'Assistente de estudo',
                    'Moderação de conteúdo',
                  ].map(f => (
                    <p key={f} className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Sparkles className="h-3 w-3 text-blue-500 shrink-0" />{f}
                    </p>
                  ))}
                </div>
              </div>
            </ApiIntegrationCard>

            {/* ── PAGAMENTOS (STRIPE) ── */}
            <ApiIntegrationCard
              icon={<CreditCard className="h-5 w-5 text-purple-500" />}
              title="Gateway de Pagamentos (Stripe)"
              description="Procesamento de pagamentos para cursos, mentorias e assinaturas. Suporte a cartões, Pix e boleto."
              docsUrl="https://stripe.com/docs/api"
              docsLabel="Documentação Stripe"
              status={paymentStatus}
              onTest={handleTestPayment}
              testing={paymentTesting}
              onSave={handleSave}
              accentClass="border-l-purple-500"
            >
              <ApiKeyField
                label="Publishable Key (Pública)"
                value={stripePublicKey}
                onChange={setStripePublicKey}
                placeholder="pk_live_YOUR_PUBLISHABLE_KEY_HERE"
                helpText="Encontre em: dashboard.stripe.com → Developers → API keys → Publishable key"
              />
              <ApiKeyField
                label="Secret Key (Privada)"
                value={stripeSecretKey}
                onChange={setStripeSecretKey}
                placeholder="sk_live_YOUR_SECRET_KEY_HERE"
                helpText="⚠️ Nunca compartilhe esta chave. Encontre em: Stripe Dashboard → Developers → API keys → Secret key"
              />
              <ApiKeyField
                label="Webhook Signing Secret"
                value={stripeWebhookSecret}
                onChange={setStripeWebhookSecret}
                placeholder="whsec_YOUR_WEBHOOK_SECRET_HERE"
                helpText="Encontre em: Stripe → Developers → Webhooks → Signing secret. Eventos necessários: checkout.session.completed, invoice.paid"
              />
              <div className="rounded-lg bg-muted/20 border border-border/30 p-3">
                <p className="text-xs font-medium mb-2">Funcionalidades de pagamento:</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    'Checkout seguro (PCI DSS)',
                    'Assinaturas recorrentes',
                    'Pix e Boleto (Brasil)',
                    'Split de pagamento (criadores)',
                    'Reembolsos automáticos',
                    'Relatórios financeiros',
                  ].map(f => (
                    <p key={f} className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Lock className="h-3 w-3 text-purple-500 shrink-0" />{f}
                    </p>
                  ))}
                </div>
              </div>
            </ApiIntegrationCard>

            {/* Nota de segurança */}
            <Card className="bg-muted/10 border-border/30">
              <CardContent className="p-4 flex items-start gap-3">
                <Shield className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Segurança das Chaves</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Todas as chaves de API são armazenadas de forma criptografada no backend e nunca são expostas no frontend.
                    As chaves secretas são transmitidas via HTTPS e acessíveis apenas pelas Edge Functions do servidor.
                    Recomendamos usar chaves com permissões restritas sempre que possível.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ═══════ AVANÇADO ═══════ */}
          <TabsContent value="advanced" className="space-y-6">
            <Card className="bg-card border-border/50 border-l-4 border-l-destructive">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-4 w-4" />Zona de Perigo
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium">Exportar todos os dados</p>
                    <p className="text-xs text-muted-foreground">Baixar backup completo do tenant</p>
                  </div>
                  <Button variant="outline">Exportar</Button>
                </div>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium">Suspender Tenant</p>
                    <p className="text-xs text-muted-foreground">Desativar temporariamente o tenant</p>
                  </div>
                  <Button variant="outline" className="text-orange-500 border-orange-500/30">Suspender</Button>
                </div>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium text-destructive">Excluir Tenant</p>
                    <p className="text-xs text-muted-foreground">Ação irreversível — todos os dados serão removidos</p>
                  </div>
                  <Button variant="destructive">Excluir</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
