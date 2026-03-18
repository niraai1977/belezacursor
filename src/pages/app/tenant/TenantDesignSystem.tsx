import { useState, useEffect, useRef, useCallback } from 'react';
import { TenantLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Palette, Upload, Type, Save, Eye, Loader2, Paintbrush,
  LayoutGrid, Square, Circle, Monitor, Smartphone, Tablet,
  Sun, Moon, Minus, Plus, Search, RotateCcw, Image, Layers,
  AlignLeft, AlignCenter, AlignRight, Bold, Italic,
  ChevronDown, PanelTop, PanelBottom, Navigation, Sparkles,
  HelpCircle, Wand2, Check, Copy, Zap, Info, MousePointerClick,
} from 'lucide-react';
import { useTenant } from '@/contexts/TenantContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { useGoogleFonts, loadGoogleFont } from '@/hooks/useGoogleFonts';
import { motion, AnimatePresence } from 'framer-motion';

// Types for all design system settings
interface DesignSystemConfig {
  heading_font: string;
  body_font: string;
  mono_font: string;
  base_font_size: number;
  heading_weight: string;
  body_weight: string;
  line_height: number;
  letter_spacing: number;
  background_color: string;
  surface_color: string;
  text_color: string;
  text_secondary_color: string;
  border_color: string;
  success_color: string;
  warning_color: string;
  error_color: string;
  info_color: string;
  gradient_start: string;
  gradient_end: string;
  gradient_angle: number;
  border_radius: number;
  button_radius: number;
  card_radius: number;
  input_radius: number;
  shadow_intensity: string;
  button_style: string;
  card_style: string;
  container_width: number;
  section_padding: number;
  grid_gap: number;
  navbar_style: string;
  navbar_position: string;
  footer_style: string;
  hero_title: string;
  hero_subtitle: string;
  hero_cta_text: string;
  hero_cta_secondary_text: string;
  hero_bg_type: string;
  hero_overlay_opacity: number;
  hero_alignment: string;
  hero_height: string;
  footer_text: string;
  footer_copyright: string;
  show_social_links: boolean;
  social_instagram: string;
  social_youtube: string;
  social_tiktok: string;
  social_whatsapp: string;
  custom_css: string;
  enable_animations: boolean;
  enable_dark_mode: boolean;
  enable_glassmorphism: boolean;
}

const DEFAULT_CONFIG: DesignSystemConfig = {
  heading_font: 'Inter',
  body_font: 'Inter',
  mono_font: 'JetBrains Mono',
  base_font_size: 16,
  heading_weight: '700',
  body_weight: '400',
  line_height: 1.6,
  letter_spacing: 0,
  background_color: '#0A0A0A',
  surface_color: '#141414',
  text_color: '#FFFFFF',
  text_secondary_color: '#A1A1AA',
  border_color: '#27272A',
  success_color: '#10B981',
  warning_color: '#F59E0B',
  error_color: '#EF4444',
  info_color: '#3B82F6',
  gradient_start: '#D4A853',
  gradient_end: '#B8860B',
  gradient_angle: 135,
  border_radius: 12,
  button_radius: 8,
  card_radius: 16,
  input_radius: 8,
  shadow_intensity: 'medium',
  button_style: 'solid',
  card_style: 'elevated',
  container_width: 1280,
  section_padding: 80,
  grid_gap: 24,
  navbar_style: 'transparent',
  navbar_position: 'fixed',
  footer_style: 'minimal',
  hero_title: 'A maior plataforma de educação em beleza',
  hero_subtitle: 'Aprenda com os melhores profissionais do Brasil',
  hero_cta_text: 'Comece Agora',
  hero_cta_secondary_text: 'Saiba Mais',
  hero_bg_type: 'gradient',
  hero_overlay_opacity: 60,
  hero_alignment: 'center',
  hero_height: 'full',
  footer_text: 'Transformando a educação em beleza',
  footer_copyright: '© 2026 BeautyStream. Todos os direitos reservados.',
  show_social_links: true,
  social_instagram: '',
  social_youtube: '',
  social_tiktok: '',
  social_whatsapp: '',
  custom_css: '',
  enable_animations: true,
  enable_dark_mode: true,
  enable_glassmorphism: false,
};

// Presets for quick theming
const PRESETS = [
  {
    name: 'Elegante Dourado',
    emoji: '✨',
    desc: 'Tons dourados com fundo escuro — sofisticado e premium',
    config: { gradient_start: '#D4A853', gradient_end: '#B8860B', background_color: '#0A0A0A', surface_color: '#141414', text_color: '#FFFFFF', text_secondary_color: '#A1A1AA', border_color: '#27272A', heading_font: 'Playfair Display', body_font: 'Inter' },
  },
  {
    name: 'Rosa Moderno',
    emoji: '🌸',
    desc: 'Pink vibrante com visual clean e contemporâneo',
    config: { gradient_start: '#EC4899', gradient_end: '#DB2777', background_color: '#0F0F0F', surface_color: '#1A1A1A', text_color: '#FFFFFF', text_secondary_color: '#9CA3AF', border_color: '#2D2D2D', heading_font: 'Poppins', body_font: 'DM Sans' },
  },
  {
    name: 'Natureza Zen',
    emoji: '🌿',
    desc: 'Verdes suaves com sensação natural e orgânica',
    config: { gradient_start: '#10B981', gradient_end: '#059669', background_color: '#0D1117', surface_color: '#161B22', text_color: '#F0FDF4', text_secondary_color: '#86EFAC', border_color: '#1E3A2F', heading_font: 'Nunito', body_font: 'Source Sans 3' },
  },
  {
    name: 'Luxo Escuro',
    emoji: '🖤',
    desc: 'Preto total com acentos sutis — ultra minimal',
    config: { gradient_start: '#A855F7', gradient_end: '#7C3AED', background_color: '#000000', surface_color: '#0A0A0A', text_color: '#FAFAFA', text_secondary_color: '#71717A', border_color: '#1C1C1C', heading_font: 'Montserrat', body_font: 'Inter' },
  },
  {
    name: 'Profissional Azul',
    emoji: '💎',
    desc: 'Azul corporativo com visual confiante e sério',
    config: { gradient_start: '#3B82F6', gradient_end: '#1D4ED8', background_color: '#0B1120', surface_color: '#111827', text_color: '#F9FAFB', text_secondary_color: '#9CA3AF', border_color: '#1F2937', heading_font: 'Raleway', body_font: 'Open Sans' },
  },
];

export default function TenantDesignSystem() {
  const { currentTenant, refreshTenants } = useTenant();
  const { fonts, searchQuery, setSearchQuery, categoryFilter, setCategoryFilter, previewFont } = useGoogleFonts();

  const [config, setConfig] = useState<DesignSystemConfig>(DEFAULT_CONFIG);
  const [isSaving, setIsSaving] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewMode, setPreviewMode] = useState<'light' | 'dark'>('dark');
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [faviconUrl, setFaviconUrl] = useState<string | null>(null);
  const [heroBgUrl, setHeroBgUrl] = useState<string | null>(null);
  const [loginBgUrl, setLoginBgUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<string | null>(null);

  const logoRef = useRef<HTMLInputElement>(null);
  const faviconRef = useRef<HTMLInputElement>(null);
  const heroBgRef = useRef<HTMLInputElement>(null);
  const loginBgRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!currentTenant) return;
    const s = currentTenant.settings as unknown as Record<string, unknown>;
    const ds = (s?.design_system || {}) as Partial<DesignSystemConfig>;
    setConfig(prev => ({ ...DEFAULT_CONFIG, ...ds }));
    setLogoUrl(currentTenant.logo_url || null);
    setFaviconUrl((s?.favicon_url as string) || null);
    setHeroBgUrl((s?.hero_bg_url as string) || null);
    setLoginBgUrl((s?.login_bg_url as string) || null);
  }, [currentTenant]);

  useEffect(() => {
    if (config.heading_font) loadGoogleFont(config.heading_font);
    if (config.body_font) loadGoogleFont(config.body_font);
    if (config.mono_font) loadGoogleFont(config.mono_font);
  }, [config.heading_font, config.body_font, config.mono_font]);

  const updateConfig = useCallback(<K extends keyof DesignSystemConfig>(key: K, value: DesignSystemConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
    setActivePreset(null);
  }, []);

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setConfig(prev => ({ ...prev, ...preset.config }));
    setActivePreset(preset.name);
    setHasChanges(true);
    toast({ title: `🎨 Tema "${preset.name}" aplicado!`, description: 'As alterações são apenas uma prévia. Clique em Salvar para aplicar.' });
  };

  const handleUpload = async (file: File, prefix: string, setter: (url: string) => void, field: string) => {
    if (!currentTenant) return;
    setIsUploading(prefix);
    try {
      const ext = file.name.split('.').pop();
      const path = `tenant-assets/${currentTenant.id}/${prefix}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('course-assets')
        .upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from('course-assets').getPublicUrl(path);
      setter(data.publicUrl);

      if (field === 'logo_url') {
        await supabase.from('tenants').update({ logo_url: data.publicUrl }).eq('id', currentTenant.id);
      } else {
        const existingSettings = (currentTenant.settings || {}) as Record<string, unknown>;
        await supabase.from('tenants').update({
          settings: { ...existingSettings, [field]: data.publicUrl } as unknown as import('@/integrations/supabase/types').Json
        }).eq('id', currentTenant.id);
      }
      toast({ title: '✅ Upload concluído!' });
      await refreshTenants();
    } catch (err: any) {
      toast({ title: 'Erro no upload', description: err.message, variant: 'destructive' });
    } finally {
      setIsUploading(null);
    }
  };

  const handleSave = async () => {
    if (!currentTenant) return;
    setIsSaving(true);
    try {
      const existingSettings = (currentTenant.settings || {}) as Record<string, unknown>;
      const { error } = await supabase.from('tenants').update({
        primary_color: config.gradient_start,
        secondary_color: config.gradient_end,
        accent_color: config.info_color,
        settings: {
          ...existingSettings,
          design_system: config as unknown as import('@/integrations/supabase/types').Json,
        } as unknown as import('@/integrations/supabase/types').Json,
      }).eq('id', currentTenant.id);
      if (error) throw error;
      setHasChanges(false);
      toast({ title: '✅ Design System salvo!', description: 'Suas personalizações já estão ativas na plataforma.' });
      await refreshTenants();
    } catch (err: any) {
      toast({ title: 'Erro ao salvar', description: err.message, variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const resetToDefaults = () => {
    setConfig(DEFAULT_CONFIG);
    setActivePreset(null);
    setHasChanges(true);
    toast({ title: 'Restaurado para padrões' });
  };

  // ─── Reusable Sub-Components ───────────────────────────────────

  const HelpTip = ({ text }: { text: string }) => (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <HelpCircle className="h-3.5 w-3.5 text-muted-foreground/50 cursor-help inline-block ml-1" />
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[240px] text-xs">
          <p>{text}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  const SectionHeader = ({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) => (
    <div className="flex items-start gap-3 pb-2">
      <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <h3 className="font-semibold text-base">{title}</h3>
        <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
      </div>
    </div>
  );

  const FontPicker = ({ label, value, onChange, help }: { label: string; value: string; onChange: (v: string) => void; help?: string }) => (
    <div className="space-y-2">
      <Label className="text-sm font-medium flex items-center">
        {label}
        {help && <HelpTip text={help} />}
      </Label>
      <Select value={value} onValueChange={(v) => { onChange(v); previewFont(v); }}>
        <SelectTrigger className="bg-background h-11">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <div className="p-2 border-b border-border">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Buscar fonte..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="h-8 pl-8"
              />
            </div>
          </div>
          <ScrollArea className="h-[200px]">
            {fonts.map(f => (
              <SelectItem key={f.family} value={f.family}>
                <div className="flex items-center gap-2">
                  <span style={{ fontFamily: `"${f.family}", ${f.category}` }}>{f.family}</span>
                  <Badge variant="outline" className="text-[10px] px-1 py-0 opacity-60">{f.category}</Badge>
                </div>
              </SelectItem>
            ))}
          </ScrollArea>
        </SelectContent>
      </Select>
      <div className="rounded-lg bg-muted/30 border border-border/30 px-3 py-2">
        <p className="text-sm text-muted-foreground" style={{ fontFamily: `"${value}", sans-serif` }}>
          Aa Bb Cc Dd Ee — O rato roeu a roupa do rei de Roma
        </p>
      </div>
    </div>
  );

  const ColorPicker = ({ label, value, onChange, desc }: { label: string; value: string; onChange: (v: string) => void; desc?: string }) => (
    <div className="group flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/30 transition-colors">
      <div className="relative">
        <div className="h-10 w-10 rounded-lg border-2 border-border/50 shadow-sm overflow-hidden cursor-pointer" style={{ background: value }}>
          <input type="color" value={value} onChange={e => onChange(e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{label}</p>
        {desc && <p className="text-[11px] text-muted-foreground">{desc}</p>}
      </div>
      <code className="text-[11px] font-mono text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded">{value}</code>
    </div>
  );

  const UploadCard = ({ title, desc, url, inputRef, prefix, setter, field, recommended }: {
    title: string; desc: string; url: string | null;
    inputRef: React.RefObject<HTMLInputElement>; prefix: string; setter: (url: string) => void; field: string;
    recommended?: string;
  }) => (
    <div className="group relative border-2 border-dashed border-border/50 hover:border-primary/30 rounded-xl p-5 text-center transition-all hover:bg-muted/10">
      {url ? (
        <img src={url} alt={title} className="h-16 mx-auto mb-3 object-contain rounded-lg" />
      ) : (
        <div className="h-16 w-16 mx-auto mb-3 rounded-xl bg-muted/30 flex items-center justify-center">
          <Upload className="h-6 w-6 text-muted-foreground/50" />
        </div>
      )}
      <p className="font-semibold text-sm">{title}</p>
      <p className="text-[11px] text-muted-foreground mt-0.5">{desc}</p>
      {recommended && (
        <p className="text-[10px] text-primary/70 mt-1">📐 Recomendado: {recommended}</p>
      )}
      <input ref={inputRef} type="file" accept="image/*" className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f, prefix, setter, field); }} />
      <Button variant="outline" size="sm" className="mt-3 gap-1.5"
        onClick={() => inputRef.current?.click()} disabled={isUploading === prefix}>
        {isUploading === prefix ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
        {url ? 'Substituir' : 'Fazer Upload'}
      </Button>
    </div>
  );

  const SliderField = ({ label, value, min, max, step, onChange, suffix, help }: {
    label: string; value: number; min: number; max: number; step: number;
    onChange: (v: number) => void; suffix?: string; help?: string;
  }) => (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <Label className="text-sm flex items-center">
          {label}
          {help && <HelpTip text={help} />}
        </Label>
        <span className="text-xs font-mono bg-muted/50 px-2 py-0.5 rounded text-muted-foreground">
          {value}{suffix || 'px'}
        </span>
      </div>
      <Slider value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} className="py-1" />
    </div>
  );

  // ─── Live Preview ──────────────────────────────────────────────
  const LivePreview = () => {
    const isDark = previewMode === 'dark';
    const bg = isDark ? config.background_color : '#FFFFFF';
    const surface = isDark ? config.surface_color : '#F9FAFB';
    const text = isDark ? config.text_color : '#111827';
    const textSec = isDark ? config.text_secondary_color : '#6B7280';
    const border = isDark ? config.border_color : '#E5E7EB';
    const gradient = `linear-gradient(${config.gradient_angle}deg, ${config.gradient_start}, ${config.gradient_end})`;
    const deviceW = previewDevice === 'desktop' ? '100%' : previewDevice === 'tablet' ? '768px' : '375px';

    return (
      <div className="rounded-xl overflow-hidden border border-border/50 shadow-lg" style={{ maxWidth: deviceW, margin: '0 auto' }}>
        {/* Navbar */}
        <div className="px-4 py-3 flex items-center justify-between" style={{ background: config.navbar_style === 'transparent' ? 'transparent' : surface, borderBottom: `1px solid ${border}`, backdropFilter: config.enable_glassmorphism ? 'blur(12px)' : undefined }}>
          <div className="flex items-center gap-2">
            {logoUrl ? <img src={logoUrl} className="h-6 object-contain" alt="Logo" /> : <div className="h-6 w-6 rounded" style={{ background: gradient }} />}
            <span className="font-semibold text-sm" style={{ fontFamily: `"${config.heading_font}", sans-serif`, color: text }}>
              {currentTenant?.name || 'Sua Marca'}
            </span>
          </div>
          <div className="flex gap-3">
            {['Cursos', 'Mentorias', 'Comunidade'].map(item => (
              <span key={item} className="text-xs cursor-default" style={{ fontFamily: `"${config.body_font}", sans-serif`, color: textSec }}>{item}</span>
            ))}
          </div>
        </div>

        {/* Hero */}
        <div className="relative" style={{
          background: config.hero_bg_type === 'gradient' ? gradient : (heroBgUrl ? `url(${heroBgUrl}) center/cover` : gradient),
          minHeight: config.hero_height === 'full' ? '200px' : '130px',
          display: 'flex', alignItems: 'center', justifyContent: config.hero_alignment === 'center' ? 'center' : 'flex-start',
          textAlign: config.hero_alignment as any,
          padding: '24px',
        }}>
          {config.hero_bg_type === 'image' && <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${config.hero_overlay_opacity / 100})` }} />}
          <div className="relative z-10 space-y-2" style={{ maxWidth: '400px' }}>
            <h1 className="font-bold text-base leading-tight" style={{ fontFamily: `"${config.heading_font}", sans-serif`, fontWeight: config.heading_weight, color: '#FFF' }}>
              {config.hero_title}
            </h1>
            <p className="text-[11px] opacity-80" style={{ fontFamily: `"${config.body_font}", sans-serif`, color: '#FFF' }}>
              {config.hero_subtitle}
            </p>
            <div className="flex gap-2 pt-1" style={{ justifyContent: config.hero_alignment === 'center' ? 'center' : 'flex-start' }}>
              <button className="px-3 py-1.5 text-[10px] font-semibold text-white" style={{
                background: gradient, borderRadius: `${config.button_radius}px`,
                fontFamily: `"${config.body_font}", sans-serif`,
              }}>
                {config.hero_cta_text}
              </button>
              <button className="px-3 py-1.5 text-[10px] font-semibold border" style={{
                borderRadius: `${config.button_radius}px`, borderColor: 'rgba(255,255,255,0.3)',
                color: '#FFF', fontFamily: `"${config.body_font}", sans-serif`,
              }}>
                {config.hero_cta_secondary_text}
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3" style={{ background: bg }}>
          <h2 className="text-xs font-bold" style={{ fontFamily: `"${config.heading_font}", sans-serif`, fontWeight: config.heading_weight, color: text }}>
            Cursos em Destaque
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="overflow-hidden" style={{ background: surface, borderRadius: `${config.card_radius}px`, border: config.card_style === 'outlined' ? `1px solid ${border}` : 'none', boxShadow: config.card_style === 'elevated' ? `0 4px 12px rgba(0,0,0,0.12)` : 'none' }}>
                <div className="h-10" style={{ background: `${config.gradient_start}${20 + i * 10}` }} />
                <div className="p-2 space-y-1">
                  <div className="h-1.5 rounded" style={{ background: text, width: '70%', opacity: 0.7 }} />
                  <div className="h-1 rounded" style={{ background: textSec, width: '90%', opacity: 0.4 }} />
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[7px] font-bold" style={{ color: config.gradient_start }}>R$ 197</span>
                    <div className="px-1.5 py-0.5 text-[6px] font-medium text-white" style={{ background: gradient, borderRadius: `${config.button_radius}px` }}>Inscrever</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 text-center" style={{ background: surface, borderTop: `1px solid ${border}` }}>
          <p className="text-[8px]" style={{ color: textSec, fontFamily: `"${config.body_font}", sans-serif` }}>
            {config.footer_copyright}
          </p>
        </div>
      </div>
    );
  };

  // ─── Render ────────────────────────────────────────────────────
  return (
    <>
      <div className="p-4 md:p-6 space-y-6 max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <Paintbrush className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Design System</h1>
              <p className="text-muted-foreground text-sm">Personalize a aparência da sua plataforma — sem código.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5" onClick={resetToDefaults}>
              <RotateCcw className="h-3.5 w-3.5" />
              Restaurar Padrão
            </Button>
            <Button className="gap-1.5 relative" onClick={handleSave} disabled={isSaving}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Salvar Alterações
              {hasChanges && (
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full border-2 border-background animate-pulse" />
              )}
            </Button>
          </div>
        </div>

        {/* Quick Presets */}
        <Card className="bg-card border-border/50 overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-primary" />
              Temas Prontos — Comece Rápido
              <HelpTip text="Escolha um tema pronto como ponto de partida. Você pode personalizar cada detalhe depois." />
            </CardTitle>
            <CardDescription className="text-xs">Escolha um visual base e ajuste depois conforme sua marca.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {PRESETS.map(preset => (
                <button
                  key={preset.name}
                  onClick={() => applyPreset(preset)}
                  className={`group relative p-3 rounded-xl border-2 text-left transition-all hover:scale-[1.02] ${
                    activePreset === preset.name
                      ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                      : 'border-border/50 hover:border-primary/30 bg-muted/10'
                  }`}
                >
                  {activePreset === preset.name && (
                    <div className="absolute top-2 right-2">
                      <Check className="h-4 w-4 text-primary" />
                    </div>
                  )}
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-8 w-8 rounded-lg flex items-center justify-center text-lg"
                      style={{ background: `linear-gradient(135deg, ${preset.config.gradient_start}, ${preset.config.gradient_end})` }}>
                      {preset.emoji}
                    </div>
                    <div className="h-3 w-3 rounded-full" style={{ background: preset.config.gradient_start }} />
                    <div className="h-3 w-3 rounded-full" style={{ background: preset.config.gradient_end }} />
                  </div>
                  <p className="text-xs font-semibold">{preset.name}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{preset.desc}</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">
          {/* Settings Panel */}
          <Tabs defaultValue="typography" className="space-y-4">
            <TabsList className="flex flex-wrap h-auto gap-1 bg-muted/30 p-1.5 rounded-xl">
              <TabsTrigger value="typography" className="gap-1.5 text-xs data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg"><Type className="h-3.5 w-3.5" />Tipografia</TabsTrigger>
              <TabsTrigger value="colors" className="gap-1.5 text-xs data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg"><Palette className="h-3.5 w-3.5" />Cores</TabsTrigger>
              <TabsTrigger value="components" className="gap-1.5 text-xs data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg"><Square className="h-3.5 w-3.5" />Componentes</TabsTrigger>
              <TabsTrigger value="layout" className="gap-1.5 text-xs data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg"><LayoutGrid className="h-3.5 w-3.5" />Layout</TabsTrigger>
              <TabsTrigger value="hero" className="gap-1.5 text-xs data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg"><PanelTop className="h-3.5 w-3.5" />Hero</TabsTrigger>
              <TabsTrigger value="assets" className="gap-1.5 text-xs data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg"><Image className="h-3.5 w-3.5" />Imagens</TabsTrigger>
              <TabsTrigger value="footer" className="gap-1.5 text-xs data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg"><PanelBottom className="h-3.5 w-3.5" />Rodapé</TabsTrigger>
              <TabsTrigger value="advanced" className="gap-1.5 text-xs data-[state=active]:bg-background data-[state=active]:shadow-sm rounded-lg"><Layers className="h-3.5 w-3.5" />Avançado</TabsTrigger>
            </TabsList>

            {/* TYPOGRAPHY */}
            <TabsContent value="typography" className="space-y-5">
              <Card className="bg-card border-border/40">
                <CardContent className="p-6 space-y-6">
                  <SectionHeader icon={Type} title="Tipografia" desc="Escolha as fontes que representam sua marca. Temos 1.500+ fontes do Google Fonts." />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FontPicker label="Fonte dos Títulos" value={config.heading_font} onChange={v => updateConfig('heading_font', v)} help="Usada nos títulos, nomes de cursos e destaques." />
                    <FontPicker label="Fonte do Corpo" value={config.body_font} onChange={v => updateConfig('body_font', v)} help="Usada em parágrafos, descrições e textos em geral." />
                  </div>

                  <Separator className="opacity-30" />

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium flex items-center">
                        Peso dos Títulos
                        <HelpTip text="Quão grosso/fino fica o texto dos títulos. 700 = negrito normal." />
                      </Label>
                      <Select value={config.heading_weight} onValueChange={v => updateConfig('heading_weight', v)}>
                        <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {[['300', 'Fino'], ['400', 'Normal'], ['500', 'Médio'], ['600', 'Seminegrito'], ['700', 'Negrito'], ['800', 'Extra Negrito'], ['900', 'Ultra Negrito']].map(([w, name]) => (
                            <SelectItem key={w} value={w}>{name} ({w})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium flex items-center">
                        Peso do Corpo
                        <HelpTip text="Quão grosso/fino fica o texto normal. 400 = o padrão." />
                      </Label>
                      <Select value={config.body_weight} onValueChange={v => updateConfig('body_weight', v)}>
                        <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {[['300', 'Fino'], ['400', 'Normal'], ['500', 'Médio'], ['600', 'Seminegrito'], ['700', 'Negrito']].map(([w, name]) => (
                            <SelectItem key={w} value={w}>{name} ({w})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <SliderField label="Tamanho Base" value={config.base_font_size} min={12} max={22} step={1} onChange={v => updateConfig('base_font_size', v)} help="Tamanho padrão do texto em pixels." />
                    <SliderField label="Altura Linha" value={config.line_height} min={1.2} max={2.2} step={0.1} onChange={v => updateConfig('line_height', v)} suffix="" help="Espaço entre as linhas. 1.6 é um bom padrão." />
                  </div>

                  <Separator className="opacity-30" />

                  {/* Live Typography Preview */}
                  <div>
                    <Label className="text-xs text-muted-foreground mb-2 block">✨ Como vai ficar na prática:</Label>
                    <div className="rounded-xl p-5 space-y-3 border border-border/30" style={{ background: config.surface_color }}>
                      <h1 style={{ fontFamily: `"${config.heading_font}"`, fontWeight: config.heading_weight, fontSize: `${config.base_font_size * 1.75}px`, color: config.text_color, lineHeight: config.line_height, letterSpacing: `${config.letter_spacing}em` }}>
                        Título Principal da Página
                      </h1>
                      <h2 style={{ fontFamily: `"${config.heading_font}"`, fontWeight: config.heading_weight, fontSize: `${config.base_font_size * 1.25}px`, color: config.text_color, opacity: 0.8 }}>
                        Subtítulo de uma seção
                      </h2>
                      <p style={{ fontFamily: `"${config.body_font}"`, fontWeight: config.body_weight, fontSize: `${config.base_font_size}px`, color: config.text_secondary_color, lineHeight: config.line_height }}>
                        Este é um exemplo de texto de corpo. Ele aparece em descrições de cursos, artigos e informações gerais da sua plataforma de educação em beleza.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* COLORS */}
            <TabsContent value="colors" className="space-y-5">
              <Card className="bg-card border-border/40">
                <CardContent className="p-6 space-y-6">
                  <SectionHeader icon={Palette} title="Paleta de Cores" desc="Defina as cores da sua marca. Todas as mudanças são refletidas no preview ao lado." />

                  {/* Gradient - most important */}
                  <div className="rounded-xl border border-border/30 p-4 space-y-4 bg-muted/10">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <Label className="text-sm font-semibold">Cor Principal da Marca (Gradiente)</Label>
                      <HelpTip text="Essa é a cor mais importante! Aparece em botões, destaques e no visual geral." />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <ColorPicker label="Cor Inicial" value={config.gradient_start} onChange={v => updateConfig('gradient_start', v)} desc="Lado esquerdo do gradiente" />
                      <ColorPicker label="Cor Final" value={config.gradient_end} onChange={v => updateConfig('gradient_end', v)} desc="Lado direito do gradiente" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs">Ângulo do Gradiente</Label>
                        <span className="text-xs font-mono text-muted-foreground">{config.gradient_angle}°</span>
                      </div>
                      <Slider value={[config.gradient_angle]} min={0} max={360} step={15} onValueChange={([v]) => updateConfig('gradient_angle', v)} />
                    </div>
                    <div className="h-12 rounded-xl shadow-inner" style={{ background: `linear-gradient(${config.gradient_angle}deg, ${config.gradient_start}, ${config.gradient_end})` }} />
                  </div>

                  <Separator className="opacity-30" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">🎨 Superfícies</Label>
                      <ColorPicker label="Fundo" value={config.background_color} onChange={v => updateConfig('background_color', v)} desc="Cor de fundo principal" />
                      <ColorPicker label="Superfície" value={config.surface_color} onChange={v => updateConfig('surface_color', v)} desc="Cards, modais e painéis" />
                      <ColorPicker label="Bordas" value={config.border_color} onChange={v => updateConfig('border_color', v)} desc="Linhas e separadores" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">📝 Textos</Label>
                      <ColorPicker label="Texto Principal" value={config.text_color} onChange={v => updateConfig('text_color', v)} desc="Títulos e textos importantes" />
                      <ColorPicker label="Texto Secundário" value={config.text_secondary_color} onChange={v => updateConfig('text_secondary_color', v)} desc="Descrições e textos de apoio" />
                    </div>
                  </div>

                  <Separator className="opacity-30" />

                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">🚦 Cores de Status</Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <ColorPicker label="Sucesso" value={config.success_color} onChange={v => updateConfig('success_color', v)} />
                      <ColorPicker label="Aviso" value={config.warning_color} onChange={v => updateConfig('warning_color', v)} />
                      <ColorPicker label="Erro" value={config.error_color} onChange={v => updateConfig('error_color', v)} />
                      <ColorPicker label="Informação" value={config.info_color} onChange={v => updateConfig('info_color', v)} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* COMPONENTS */}
            <TabsContent value="components" className="space-y-5">
              <Card className="bg-card border-border/40">
                <CardContent className="p-6 space-y-6">
                  <SectionHeader icon={Square} title="Estilo dos Componentes" desc="Configure a aparência dos botões, cards e campos. O preview mostra em tempo real." />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-5">
                      <SliderField label="Arredondamento dos Botões" value={config.button_radius} min={0} max={24} step={2} onChange={v => updateConfig('button_radius', v)} help="0 = reto, 24 = muito arredondado" />
                      <div className="flex gap-2">
                        <button className="px-4 py-2 text-xs text-white font-medium transition-all" style={{ background: `linear-gradient(135deg, ${config.gradient_start}, ${config.gradient_end})`, borderRadius: `${config.button_radius}px` }}>Botão Primário</button>
                        <button className="px-4 py-2 text-xs font-medium border transition-all" style={{ borderRadius: `${config.button_radius}px`, borderColor: config.border_color, color: config.text_color }}>Botão Secundário</button>
                      </div>
                    </div>
                    <div className="space-y-5">
                      <SliderField label="Arredondamento dos Cards" value={config.card_radius} min={0} max={32} step={2} onChange={v => updateConfig('card_radius', v)} />
                      <SliderField label="Arredondamento dos Campos" value={config.input_radius} min={0} max={16} step={2} onChange={v => updateConfig('input_radius', v)} />
                    </div>
                  </div>

                  <Separator className="opacity-30" />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Estilo do Botão</Label>
                      <Select value={config.button_style} onValueChange={v => updateConfig('button_style', v)}>
                        <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="solid">Sólido (cor chapada)</SelectItem>
                          <SelectItem value="gradient">Gradiente (degradê)</SelectItem>
                          <SelectItem value="outlined">Contorno (vazado)</SelectItem>
                          <SelectItem value="ghost">Transparente</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Estilo do Card</Label>
                      <Select value={config.card_style} onValueChange={v => updateConfig('card_style', v)}>
                        <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="elevated">Com sombra</SelectItem>
                          <SelectItem value="outlined">Com borda</SelectItem>
                          <SelectItem value="filled">Preenchido</SelectItem>
                          <SelectItem value="glass">Vidro (transparente)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Intensidade da Sombra</Label>
                      <Select value={config.shadow_intensity} onValueChange={v => updateConfig('shadow_intensity', v)}>
                        <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Nenhuma</SelectItem>
                          <SelectItem value="light">Sutil</SelectItem>
                          <SelectItem value="medium">Normal</SelectItem>
                          <SelectItem value="heavy">Pronunciada</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* LAYOUT */}
            <TabsContent value="layout" className="space-y-5">
              <Card className="bg-card border-border/40">
                <CardContent className="p-6 space-y-6">
                  <SectionHeader icon={LayoutGrid} title="Layout & Navegação" desc="Controle o espaçamento, largura e estilo da barra de navegação." />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <SliderField label="Largura Máxima" value={config.container_width} min={960} max={1920} step={40} onChange={v => updateConfig('container_width', v)} help="Largura máxima do conteúdo na tela." />
                    <SliderField label="Espaço entre Seções" value={config.section_padding} min={20} max={160} step={10} onChange={v => updateConfig('section_padding', v)} help="Distância vertical entre as seções da página." />
                    <SliderField label="Espaço no Grid" value={config.grid_gap} min={8} max={48} step={4} onChange={v => updateConfig('grid_gap', v)} help="Espaçamento entre cards e itens lado a lado." />
                  </div>

                  <Separator className="opacity-30" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium flex items-center">
                        Estilo da Barra de Navegação
                        <HelpTip text="A barra no topo da página com o logo e menus." />
                      </Label>
                      <Select value={config.navbar_style} onValueChange={v => updateConfig('navbar_style', v)}>
                        <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="transparent">Transparente</SelectItem>
                          <SelectItem value="solid">Sólida (opaca)</SelectItem>
                          <SelectItem value="blur">Efeito Blur (moderno)</SelectItem>
                          <SelectItem value="gradient">Gradiente</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium flex items-center">
                        Posição da Navbar
                        <HelpTip text="Fixa = sempre visível ao rolar. Sticky = aparece quando voltar ao topo." />
                      </Label>
                      <Select value={config.navbar_position} onValueChange={v => updateConfig('navbar_position', v)}>
                        <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fixed">Fixa (sempre visível)</SelectItem>
                          <SelectItem value="sticky">Sticky (aparece ao subir)</SelectItem>
                          <SelectItem value="static">Estática (desaparece ao rolar)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* HERO */}
            <TabsContent value="hero" className="space-y-5">
              <Card className="bg-card border-border/40">
                <CardContent className="p-6 space-y-6">
                  <SectionHeader icon={PanelTop} title="Seção Hero (Banner Principal)" desc="A primeira coisa que os visitantes veem. Capriche no título e no visual!" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Título Principal</Label>
                      <Input value={config.hero_title} onChange={e => updateConfig('hero_title', e.target.value)} className="h-11" placeholder="Ex: Aprenda beleza com os melhores" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Subtítulo</Label>
                      <Input value={config.hero_subtitle} onChange={e => updateConfig('hero_subtitle', e.target.value)} className="h-11" placeholder="Ex: Cursos online com certificado" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium flex items-center">
                        Botão Principal
                        <HelpTip text="O botão de ação principal do hero. Ex: 'Comece Agora', 'Assinar'" />
                      </Label>
                      <Input value={config.hero_cta_text} onChange={e => updateConfig('hero_cta_text', e.target.value)} className="h-10" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Botão Secundário</Label>
                      <Input value={config.hero_cta_secondary_text} onChange={e => updateConfig('hero_cta_secondary_text', e.target.value)} className="h-10" />
                    </div>
                  </div>

                  <Separator className="opacity-30" />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-medium flex items-center">
                        Tipo de Fundo
                        <HelpTip text="Escolha entre gradiente (cores), imagem ou cor sólida." />
                      </Label>
                      <Select value={config.hero_bg_type} onValueChange={v => updateConfig('hero_bg_type', v)}>
                        <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="gradient">🎨 Gradiente (degradê)</SelectItem>
                          <SelectItem value="image">📷 Imagem</SelectItem>
                          <SelectItem value="solid">⬛ Cor Sólida</SelectItem>
                          <SelectItem value="video">🎬 Vídeo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Alinhamento do Texto</Label>
                      <Select value={config.hero_alignment} onValueChange={v => updateConfig('hero_alignment', v)}>
                        <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="left">⬅️ Esquerda</SelectItem>
                          <SelectItem value="center">↔️ Centro</SelectItem>
                          <SelectItem value="right">➡️ Direita</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium flex items-center">
                        Altura do Banner
                        <HelpTip text="100vh = tela inteira. Use 60vh ou 40vh para um hero mais compacto." />
                      </Label>
                      <Select value={config.hero_height} onValueChange={v => updateConfig('hero_height', v)}>
                        <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="full">Tela Inteira</SelectItem>
                          <SelectItem value="large">Grande (80%)</SelectItem>
                          <SelectItem value="medium">Médio (60%)</SelectItem>
                          <SelectItem value="small">Compacto (40%)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {config.hero_bg_type === 'image' && (
                    <SliderField label="Escurecimento da Imagem" value={config.hero_overlay_opacity} min={0} max={100} step={5} onChange={v => updateConfig('hero_overlay_opacity', v)} suffix="%" help="Adiciona um véu escuro sobre a imagem para o texto ficar mais legível." />
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* ASSETS */}
            <TabsContent value="assets" className="space-y-5">
              <Card className="bg-card border-border/40">
                <CardContent className="p-6 space-y-6">
                  <SectionHeader icon={Image} title="Imagens da Marca" desc="Envie o logo, favicon e imagens de fundo da sua plataforma." />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <UploadCard title="Logo Principal" desc="A marca que aparece na navbar" url={logoUrl} inputRef={logoRef} prefix="logo" setter={setLogoUrl} field="logo_url" recommended="200×60px, PNG ou SVG" />
                    <UploadCard title="Favicon" desc="Ícone na aba do navegador" url={faviconUrl} inputRef={faviconRef} prefix="favicon" setter={setFaviconUrl} field="favicon_url" recommended="32×32px, ICO ou PNG" />
                    <UploadCard title="Fundo do Hero" desc="Imagem de fundo do banner principal" url={heroBgUrl} inputRef={heroBgRef} prefix="hero-bg" setter={setHeroBgUrl} field="hero_bg_url" recommended="1920×1080px, JPG" />
                    <UploadCard title="Fundo do Login" desc="Imagem na tela de login/cadastro" url={loginBgUrl} inputRef={loginBgRef} prefix="login-bg" setter={setLoginBgUrl} field="login_bg_url" recommended="1920×1080px, JPG" />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* FOOTER */}
            <TabsContent value="footer" className="space-y-5">
              <Card className="bg-card border-border/40">
                <CardContent className="p-6 space-y-6">
                  <SectionHeader icon={PanelBottom} title="Rodapé" desc="Configure os textos e links que aparecem no final da página." />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Texto do Rodapé</Label>
                      <Input value={config.footer_text} onChange={e => updateConfig('footer_text', e.target.value)} className="h-11" placeholder="Ex: Transformando a educação em beleza" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Copyright</Label>
                      <Input value={config.footer_copyright} onChange={e => updateConfig('footer_copyright', e.target.value)} className="h-11" placeholder="Ex: © 2026 Sua Marca" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-border/30">
                    <div>
                      <p className="text-sm font-medium">Links de Redes Sociais</p>
                      <p className="text-xs text-muted-foreground">Mostrar ícones das suas redes no rodapé</p>
                    </div>
                    <Switch checked={config.show_social_links} onCheckedChange={v => updateConfig('show_social_links', v)} />
                  </div>

                  {config.show_social_links && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1.5"><Label className="text-xs">Instagram</Label><Input value={config.social_instagram} onChange={e => updateConfig('social_instagram', e.target.value)} placeholder="@suamarca" className="h-10" /></div>
                      <div className="space-y-1.5"><Label className="text-xs">YouTube</Label><Input value={config.social_youtube} onChange={e => updateConfig('social_youtube', e.target.value)} placeholder="youtube.com/c/suamarca" className="h-10" /></div>
                      <div className="space-y-1.5"><Label className="text-xs">TikTok</Label><Input value={config.social_tiktok} onChange={e => updateConfig('social_tiktok', e.target.value)} placeholder="@suamarca" className="h-10" /></div>
                      <div className="space-y-1.5"><Label className="text-xs">WhatsApp</Label><Input value={config.social_whatsapp} onChange={e => updateConfig('social_whatsapp', e.target.value)} placeholder="+55 11 99999-9999" className="h-10" /></div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Estilo do Rodapé</Label>
                    <Select value={config.footer_style} onValueChange={v => updateConfig('footer_style', v)}>
                      <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="minimal">Minimal (só copyright)</SelectItem>
                        <SelectItem value="detailed">Detalhado (com links e info)</SelectItem>
                        <SelectItem value="centered">Centralizado</SelectItem>
                        <SelectItem value="columns">Em Colunas (completo)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ADVANCED */}
            <TabsContent value="advanced" className="space-y-5">
              <Card className="bg-card border-border/40">
                <CardContent className="p-6 space-y-6">
                  <SectionHeader icon={Layers} title="Configurações Avançadas" desc="Opções extras para quem quer personalizar ainda mais." />

                  <div className="space-y-3">
                    {[
                      { key: 'enable_animations' as const, icon: '✨', title: 'Animações', desc: 'Transições suaves e efeitos de movimento ao navegar', value: config.enable_animations },
                      { key: 'enable_dark_mode' as const, icon: '🌙', title: 'Modo Escuro', desc: 'Permite que visitantes alternem entre tema claro e escuro', value: config.enable_dark_mode },
                      { key: 'enable_glassmorphism' as const, icon: '🪟', title: 'Efeito Glass (Vidro)', desc: 'Visual transparente com blur nos componentes — estilo moderno', value: config.enable_glassmorphism },
                    ].map(item => (
                      <div key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-muted/10 border border-border/30 hover:bg-muted/20 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{item.icon}</span>
                          <div>
                            <p className="text-sm font-medium">{item.title}</p>
                            <p className="text-xs text-muted-foreground">{item.desc}</p>
                          </div>
                        </div>
                        <Switch checked={item.value} onCheckedChange={v => updateConfig(item.key, v)} />
                      </div>
                    ))}
                  </div>

                  <Separator className="opacity-30" />

                  <div className="space-y-2">
                    <Label className="text-sm font-medium flex items-center">
                      CSS Personalizado
                      <HelpTip text="Apenas para desenvolvedores. Adicione estilos CSS extras se necessário." />
                      <Badge variant="outline" className="ml-2 text-[10px]">Opcional</Badge>
                    </Label>
                    <Textarea
                      value={config.custom_css}
                      onChange={e => updateConfig('custom_css', e.target.value)}
                      className="font-mono text-xs min-h-[120px]"
                      placeholder={`/* Exemplo de CSS personalizado */\n.hero-section {\n  background: linear-gradient(...);\n}`}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Live Preview Sidebar */}
          <div className="space-y-3">
            <Card className="bg-card border-border/40 sticky top-6">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Eye className="h-4 w-4 text-primary" />
                    Preview ao Vivo
                  </CardTitle>
                  <div className="flex items-center gap-1 bg-muted/30 rounded-lg p-0.5">
                    <Button variant={previewDevice === 'desktop' ? 'default' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setPreviewDevice('desktop')}>
                      <Monitor className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant={previewDevice === 'tablet' ? 'default' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setPreviewDevice('tablet')}>
                      <Tablet className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant={previewDevice === 'mobile' ? 'default' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setPreviewDevice('mobile')}>
                      <Smartphone className="h-3.5 w-3.5" />
                    </Button>
                    <Separator orientation="vertical" className="h-5 mx-0.5" />
                    <Button variant={previewMode === 'dark' ? 'default' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setPreviewMode('dark')}>
                      <Moon className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant={previewMode === 'light' ? 'default' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setPreviewMode('light')}>
                      <Sun className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">As mudanças aparecem aqui instantaneamente.</p>
              </CardHeader>
              <CardContent className="pt-0">
                <LivePreview />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
