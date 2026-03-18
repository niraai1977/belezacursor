import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
// Layout provided by TenantLayoutOutlet
import { ResumableUploadZone } from '@/components/common/ResumableUploadZone';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  GripVertical,
  Image as ImageIcon,
  Loader2,
  Monitor,
  Palette,
  PanelRight,
  PanelRightClose,
  Plus,
  Play,
  Save,
  Smartphone,
  Sparkles,
  Star,
  Tablet,
  TrendingUp,
  Upload,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useTenant } from '@/contexts/TenantContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import {
  type BrandingConfig,
  type CardConfig,
  type FeaturedConfig,
  type HeroConfig,
  type HeroCarouselConfig,
  type LayoutConfig,
  type SectionConfig,
  DEFAULT_CARDS,
  DEFAULT_FEATURED,
  DEFAULT_HERO,
  DEFAULT_HERO_CAROUSEL,
  DEFAULT_LAYOUT,
  DEFAULT_SECTIONS,
} from '@/hooks/useTenantBranding';
import { HeroSlidesEditor } from '@/components/tenant/HeroSlidesEditor';
import { SectionSlidesEditor } from '@/components/tenant/SectionSlidesEditor';

/* ── Types ──────────────────────────────────────────────── */

type PreviewDevice = 'desktop' | 'tablet' | 'mobile';
type EditorView = { type: 'overview' } | { type: 'block'; blockId: string } | { type: 'guided'; step: number };
type BlockKind = 'hero' | 'section' | 'cards' | 'brand' | 'cta' | 'login';

interface HomeBlock {
  id: string;
  kind: BlockKind;
  title: string;
  description: string;
  icon: React.ReactNode;
  sectionId?: string;
}

interface SimpleEditorSettings {
  hero_title: string;
  hero_subtitle: string;
  hero_description: string;
  hero_primary_button_text: string;
  hero_primary_button_link: string;
  hero_secondary_button_text: string;
  hero_secondary_button_link: string;
  hero_visible: boolean;
  hero_mode: 'auto' | 'manual';
  hero_overlay_opacity: number;
  hero_image_url: string;
  hero_preview_url: string;
  hero_author_name: string;
  hero_modules_count: number;
  hero_duration: string;
  hero_level: string;
  hero_long_description: string;
  hero_category: string;
  cta_title: string;
  cta_subtitle: string;
  cta_button_text: string;
  cta_button_link: string;
  cta_visible: boolean;
  login_image_url: string;
  login_images: string[];
}

const DEFAULT_SIMPLE: SimpleEditorSettings = {
  hero_title: 'A Nova Era da Beleza',
  hero_subtitle: 'Aprenda com conteúdos premium e transforme sua carreira.',
  hero_description: 'Cursos, mentorias e comunidade em um só lugar.',
  hero_primary_button_text: 'Começar agora',
  hero_primary_button_link: '/app',
  hero_secondary_button_text: 'Conhecer cursos',
  hero_secondary_button_link: '/app/marketplace',
  hero_visible: true,
  hero_mode: 'auto',
  hero_overlay_opacity: 55,
  hero_image_url: '',
  hero_preview_url: '',
  hero_author_name: '',
  hero_modules_count: 0,
  hero_duration: '',
  hero_level: 'Iniciante',
  hero_long_description: '',
  hero_category: '',
  cta_title: 'Pronto para o próximo passo?',
  cta_subtitle: 'Ative novas oportunidades para seus alunos hoje mesmo.',
  cta_button_text: 'Publicar agora',
  cta_button_link: '/app',
  cta_visible: true,
  login_image_url: '',
  login_images: [],
};

interface RealCourse {
  id: string;
  title: string;
  category: string;
  cover_url: string | null;
  level: string;
}

/* ── Block definitions ──────────────────────────────────── */

const SECTION_BLOCK_META: Record<string, { title: string; description: string; icon: React.ReactNode }> = {
  'meus-cursos': { title: 'Meus Cursos Comprados', description: 'Cursos já adquiridos pelos assinantes', icon: <BookOpen className="h-5 w-5" /> },
  'continuar-assistindo': { title: 'Continuar Assistindo', description: 'Conteúdos em andamento dos assinantes', icon: <Play className="h-5 w-5" /> },
  'eventos': { title: 'Eventos & Lives', description: 'Calendário de eventos ao vivo', icon: <Video className="h-5 w-5" /> },
  'destaque': { title: 'Destaques', description: 'Conteúdos selecionados pela curadoria', icon: <Star className="h-5 w-5" /> },
  'top10': { title: 'Top 10', description: 'Ranking dos mais assistidos', icon: <Star className="h-5 w-5" /> },
  'em-alta': { title: 'Cursos em Alta', description: 'Os cursos mais procurados pelos alunos', icon: <TrendingUp className="h-5 w-5" /> },
  'novos': { title: 'Novos Lançamentos', description: 'Cursos publicados recentemente', icon: <Sparkles className="h-5 w-5" /> },
  'recomendados': { title: 'Recomendados para Você', description: 'Sugestões personalizadas para os assinantes', icon: <Users className="h-5 w-5" /> },
  'mentorias-marketplace': { title: 'Mentorias Disponíveis', description: 'Mentorias disponíveis para compra', icon: <BookOpen className="h-5 w-5" /> },
  'produtos-marketplace': { title: 'Produtos em Destaque', description: 'Produtos ativos no marketplace', icon: <Palette className="h-5 w-5" /> },
};

const SECTION_BLOCKS: HomeBlock[] = DEFAULT_SECTIONS.map((section) => {
  const meta = SECTION_BLOCK_META[section.id] || {
    title: section.title,
    description: section.description || 'Seção personalizada da Home',
    icon: <Sparkles className="h-5 w-5" />,
  };

  return {
    id: `section-${section.id}`,
    kind: 'section',
    sectionId: section.id,
    title: meta.title,
    description: meta.description,
    icon: meta.icon,
  };
});

const MAIN_BLOCKS: HomeBlock[] = [
  { id: 'hero-principal', kind: 'hero', title: 'Slides do Carrossel', description: 'Carrossel de destaques estilo Netflix na Home', icon: <ImageIcon className="h-5 w-5" /> },
  ...SECTION_BLOCKS,
  { id: 'login-page', kind: 'login', title: 'Tela de Login', description: 'Imagem lateral da página de autenticação', icon: <ImageIcon className="h-5 w-5" /> },
  { id: 'cta-final', kind: 'cta', title: 'Chamada Final (CTA)', description: 'Chamada para ação no final da página', icon: <ArrowRight className="h-5 w-5" /> },
];

const EXTRA_BLOCKS: HomeBlock[] = [
  { id: 'cards-visuais', kind: 'cards', title: 'Estilo dos Cards', description: 'Como os cards aparecem na Home', icon: <Palette className="h-5 w-5" /> },
  { id: 'marca-identidade', kind: 'brand', title: 'Marca e Identidade', description: 'Logo, cores e identidade visual', icon: <Globe className="h-5 w-5" /> },
];

const GUIDED_FLOW = ['hero-principal', 'section-em-alta', 'section-top10', 'section-mentorias-marketplace', 'cta-final'];

/* ── Expandable group ───────────────────────────────────── */

function ExpandGroup({ title, children, defaultOpen = true }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-border/40 overflow-hidden">
      <button className="w-full flex items-center justify-between px-4 py-3 bg-muted/30 hover:bg-muted/50 transition-colors" onClick={() => setOpen(p => !p)}>
        <span className="text-sm font-semibold">{title}</span>
        <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="p-4 space-y-4">{children}</div>}
    </div>
  );
}

/* ── Drag & Drop Upload Zone ─────────────────────────────── */

function DropZone({
  onFile,
  accept,
  label,
  hint,
  isUploading,
  previewUrl,
  onRemove,
}: {
  onFile: (file: File) => void;
  accept: string;
  label: string;
  hint: string;
  isUploading: boolean;
  previewUrl?: string | null;
  onRemove?: () => void;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  };

  if (previewUrl) {
    return (
      <div className="relative rounded-xl overflow-hidden border border-border/40 group">
        <img src={previewUrl} alt="" className="w-full h-44 object-cover" />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ''; }} />
          <Button size="sm" variant="secondary" onClick={() => inputRef.current?.click()} disabled={isUploading}>
            {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Upload className="h-4 w-4 mr-1" />}
            Trocar
          </Button>
          {onRemove && (
            <Button size="sm" variant="destructive" onClick={onRemove}>
              <X className="h-4 w-4 mr-1" /> Remover
            </Button>
          )}
        </div>
        {isUploading && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`
        w-full h-36 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all
        ${isDragging
          ? 'border-primary bg-primary/5 text-primary scale-[1.02]'
          : 'border-border/60 text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/5'
        }
      `}
    >
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ''; }} />
      {isUploading ? (
        <>
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="text-sm font-medium">Enviando...</span>
        </>
      ) : (
        <>
          <Upload className="h-8 w-8" />
          <span className="text-sm font-medium">{label}</span>
          <span className="text-xs text-muted-foreground/70">{hint}</span>
        </>
      )}
    </div>
  );
}

/* ── Main component ─────────────────────────────────────── */

interface CarouselSlidePreviewData {
  title: string;
  description: string;
  image_url: string | null;
  badge?: string;
  cta_primary: string;
  cta_secondary: string;
}

export default function TenantBranding() {
  const { currentTenant, refreshTenants } = useTenant();

  const [view, setView] = useState<EditorView>({ type: 'overview' });
  const [previewDevice, setPreviewDevice] = useState<PreviewDevice>('desktop');
  const [showPreview, setShowPreview] = useState(true);

  // DB-backed state
  const [primaryColor, setPrimaryColor] = useState('#D4A853');
  const [secondaryColor, setSecondaryColor] = useState('#8B5CF6');
  const [accentColor, setAccentColor] = useState('#10B981');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [hero, setHero] = useState<HeroConfig>(DEFAULT_HERO);
  const [sections, setSections] = useState<SectionConfig[]>(DEFAULT_SECTIONS);
  const sectionsRef = useRef<SectionConfig[]>(DEFAULT_SECTIONS);
  const [cards, setCards] = useState<CardConfig>(DEFAULT_CARDS);
  const [layout, setLayout] = useState<LayoutConfig>(DEFAULT_LAYOUT);
  const [featured, setFeatured] = useState<FeaturedConfig>(DEFAULT_FEATURED);
  const [heroCarousel, setHeroCarousel] = useState<HeroCarouselConfig>(DEFAULT_HERO_CAROUSEL);
  const [simple, setSimple] = useState<SimpleEditorSettings>(DEFAULT_SIMPLE);
  const [previewHeroImageFailed, setPreviewHeroImageFailed] = useState(false);
  const [previewSlideIndex, setPreviewSlideIndex] = useState(0);

  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  
  // Guard: skip next useEffect sync after a successful save to prevent race condition
  const skipNextSyncRef = useRef(0);

  // Real courses for preview (with full data for resolving slide info)
  const [realCourses, setRealCourses] = useState<RealCourse[]>([]);
  const [allCoursesMap, setAllCoursesMap] = useState<Map<string, { title: string; description: string | null; cover_url: string | null; category: string; creator_name: string }>>(new Map());

  const markChanged = useCallback(() => setHasChanges(true), []);

  useEffect(() => {
    sectionsRef.current = sections;
  }, [sections]);

  /* ── Fetch real courses for preview ────────────────── */

  useEffect(() => {
    const fetchCourses = async () => {
      const { data } = await supabase
        .from('courses')
        .select('id, title, category, cover_url, level, description, creator_id')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(50);
      if (data) {
        setRealCourses(data.slice(0, 12));
        // Build map for slide resolution
        const creatorIds = [...new Set(data.map(c => c.creator_id).filter(Boolean))];
        let creatorNames = new Map<string, string>();
        if (creatorIds.length > 0) {
          const { data: creators } = await supabase
            .from('creator_profiles')
            .select('user_id, full_name')
            .in('user_id', creatorIds);
          creatorNames = new Map((creators || []).map(cr => [cr.user_id, cr.full_name]));
        }
        const map = new Map<string, { title: string; description: string | null; cover_url: string | null; category: string; creator_name: string }>();
        data.forEach(c => {
          map.set(c.id, {
            title: c.title,
            description: c.description,
            cover_url: c.cover_url,
            category: c.category,
            creator_name: creatorNames.get(c.creator_id) || 'Instrutor(a)',
          });
        });
        setAllCoursesMap(map);
      }
    };
    fetchCourses();
  }, []);

  // Auto-rotate carousel preview slides
  const activeSlides = useMemo(() => heroCarousel.slides.filter(s => s.visible), [heroCarousel.slides]);
  
  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const interval = setInterval(() => {
      setPreviewSlideIndex(prev => (prev + 1) % activeSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [activeSlides.length]);

  // Reset index when slides change
  useEffect(() => {
    setPreviewSlideIndex(0);
  }, [activeSlides.length]);

  // Resolve current preview slide data
  const currentPreviewSlide = useMemo((): CarouselSlidePreviewData | null => {
    if (activeSlides.length === 0) return null;
    const slide = activeSlides[previewSlideIndex % activeSlides.length];
    if (!slide) return null;
    const course = allCoursesMap.get(slide.course_id);
    return {
      title: slide.title_override || course?.title || 'Novo Destaque',
      description: slide.description_override || course?.description || '',
      image_url: slide.custom_cover_url || course?.cover_url || null,
      badge: slide.badge_text,
      cta_primary: slide.cta_primary_text || 'Começar agora',
      cta_secondary: slide.cta_secondary_text || 'Conhecer cursos',
    };
  }, [activeSlides, previewSlideIndex, allCoursesMap]);

  /* ── Load from tenant ───────────────────────────────── */

  useEffect(() => {
    if (!currentTenant) return;
    // Skip sync if we just saved — local state is already correct
    // Use a counter to handle multiple rapid refreshes
    if (skipNextSyncRef.current > 0) {
      skipNextSyncRef.current -= 1;
      return;
    }
    setPrimaryColor(currentTenant.primary_color || '#D4A853');
    setSecondaryColor(currentTenant.secondary_color || '#8B5CF6');
    setAccentColor(currentTenant.accent_color || '#10B981');
    setLogoUrl(currentTenant.logo_url || null);

    const settings = (currentTenant.settings || {}) as Record<string, unknown>;
    const branding = settings.branding as Partial<BrandingConfig> | undefined;
    const simpleSettings = settings.simple_home_editor as Partial<SimpleEditorSettings> | undefined;

    const merged = { ...DEFAULT_SIMPLE, ...simpleSettings };
    // Migrate legacy single login_image_url to login_images array
    if (!merged.login_images?.length && merged.login_image_url) {
      merged.login_images = [merged.login_image_url];
    }
    setSimple(merged);

    if (branding) {
      setHero({ ...DEFAULT_HERO, ...branding.hero });
      setSections(() => {
        const baseSections = branding.sections?.length
          ? branding.sections
              .map((s, i) => ({
                ...(DEFAULT_SECTIONS.find(d => d.id === s.id) || DEFAULT_SECTIONS[0]),
                ...s,
                order: s.order ?? i + 1,
              }))
              .filter((s, i, arr) => arr.findIndex(x => x.id === s.id) === i)
          : [...DEFAULT_SECTIONS];

        const existingIds = new Set(baseSections.map(s => s.id));
        const missingSections = DEFAULT_SECTIONS.filter(d => !existingIds.has(d.id));

        return [...baseSections, ...missingSections]
          .map((s, i) => ({ ...s, order: i + 1 }))
          .sort((a, b) => a.order - b.order);
      });
      setCards({ ...DEFAULT_CARDS, ...branding.cards });
      setLayout({ ...DEFAULT_LAYOUT, ...branding.layout });
      setFeatured({ ...DEFAULT_FEATURED, ...(branding.featured || {}) });
      setHeroCarousel({ ...DEFAULT_HERO_CAROUSEL, ...(branding.hero_carousel || {}) });
    }
  }, [currentTenant]);

  useEffect(() => {
    setPreviewHeroImageFailed(false);
  }, [simple.hero_image_url]);

  const getSectionByBlock = (b: HomeBlock): SectionConfig | null => {
    if (!b.sectionId) return null;
    const existing = sections.find(s => s.id === b.sectionId);
    if (existing) return existing;

    const sectionDefault = DEFAULT_SECTIONS.find(s => s.id === b.sectionId);
    if (sectionDefault) return sectionDefault;

    return {
      id: b.sectionId,
      title: b.title,
      visible: true,
      order: sections.length + 1,
      max_items: 10,
      layout_type: 'carousel',
      content_source: 'auto',
      sort_by: 'popular',
      show_header: true,
      show_view_all: true,
      description: b.description,
    };
  };

  const getBlockActive = (b: HomeBlock) => {
    if (b.kind === 'hero') return simple.hero_visible;
    if (b.kind === 'cta') return simple.cta_visible;
    if (b.kind === 'section') return getSectionByBlock(b)?.visible ?? false;
    return true;
  };

  const selectedBlock = useMemo(() => {
    if (view.type !== 'block') return null;
    return [...MAIN_BLOCKS, ...EXTRA_BLOCKS].find(b => b.id === view.blockId) ?? null;
  }, [view]);

  const handleSimple = <K extends keyof SimpleEditorSettings>(key: K, val: SimpleEditorSettings[K]) => {
    setSimple(p => ({ ...p, [key]: val }));
    markChanged();
  };

  const updateSection = (id: string, u: Partial<SectionConfig>) => {
    setSections(p => {
      const exists = p.some(s => s.id === id);
      const next = exists
        ? p.map(s => s.id === id ? { ...s, ...u } : s)
        : [
            ...p,
            {
              ...(DEFAULT_SECTIONS.find(s => s.id === id) || {
                id,
                title: 'Nova seção',
                visible: true,
                order: p.length + 1,
                max_items: 10,
                layout_type: 'carousel' as const,
                content_source: 'auto' as const,
                sort_by: 'popular' as const,
                show_header: true,
                show_view_all: true,
                description: '',
              }),
              ...u,
              id,
              order: p.length + 1,
            },
          ];
      sectionsRef.current = next;
      return next;
    });
    markChanged();
  };

  /* ── File upload (auto adapt + preview instantâneo) ────────────────────── */

  const [localPreview, setLocalPreview] = useState<{ logo?: string; hero?: string; login?: string }>({});

  const revokeLocalPreview = (key: 'logo' | 'hero' | 'login') => {
    const url = localPreview[key];
    if (url?.startsWith('blob:')) URL.revokeObjectURL(url);
  };

  const makePublicUrl = async (path: string, file: File) => {
    const { error } = await supabase.storage.from('course-assets').upload(path, file, { upsert: true });
    if (error) throw error;
    return `${supabase.storage.from('course-assets').getPublicUrl(path).data.publicUrl}?t=${Date.now()}`;
  };

  const adaptImageToCover = async (file: File, targetWidth: number, targetHeight: number, quality = 0.9) => {
    const bitmap = await createImageBitmap(file);
    const srcRatio = bitmap.width / bitmap.height;
    const targetRatio = targetWidth / targetHeight;

    let sx = 0;
    let sy = 0;
    let sw = bitmap.width;
    let sh = bitmap.height;

    if (srcRatio > targetRatio) {
      sw = Math.round(bitmap.height * targetRatio);
      sx = Math.round((bitmap.width - sw) / 2);
    } else {
      sh = Math.round(bitmap.width / targetRatio);
      sy = Math.round((bitmap.height - sh) / 2);
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality),
    );

    if (!blob) return file;
    return new File([blob], `${file.name.replace(/\.[^/.]+$/, '')}-adaptado.jpg`, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });
  };

  const adaptLogo = async (file: File) => {
    const bitmap = await createImageBitmap(file);
    const maxSize = 512;
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png', 0.95));
    if (!blob) return file;

    return new File([blob], `${file.name.replace(/\.[^/.]+$/, '')}-logo.png`, {
      type: 'image/png',
      lastModified: Date.now(),
    });
  };

  const onLogoUpload = async (file: File) => {
    if (!currentTenant) return;
    setIsUploading(true);
    const tempUrl = URL.createObjectURL(file);
    revokeLocalPreview('logo');
    setLocalPreview((prev) => ({ ...prev, logo: tempUrl }));

    try {
      const adapted = await adaptLogo(file);
      const url = await makePublicUrl(`tenant-logos/${currentTenant.id}/logo.png`, adapted);
      setLogoUrl(url);
      markChanged();
      const persisted = await persistBranding({ logoUrlOverride: url, showSuccessToast: false });
      if (!persisted) throw new Error('Logo enviada, mas não foi possível salvar no servidor.');
      toast({ title: '✅ Logo enviada e salva automaticamente!' });
      revokeLocalPreview('logo');
      setLocalPreview((prev) => ({ ...prev, logo: undefined }));
    } catch (err: any) {
      toast({ title: 'Erro ao enviar', description: err.message, variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const onHeroImageUpload = async (file: File) => {
    if (!currentTenant) return;
    setIsUploading(true);
    const tempUrl = URL.createObjectURL(file);
    revokeLocalPreview('hero');
    setLocalPreview((prev) => ({ ...prev, hero: tempUrl }));

    try {
      const adapted = await adaptImageToCover(file, 1920, 720);
      const url = await makePublicUrl(`tenant-hero/${currentTenant.id}/hero.jpg`, adapted);
      const nextSimple = { ...simple, hero_image_url: url };
      const nextHero = { ...hero, background_style: 'image' as const, background_image_url: url };
      setSimple(nextSimple);
      setHero(nextHero);
      markChanged();
      const persisted = await persistBranding({ simpleOverride: nextSimple, heroOverride: nextHero, showSuccessToast: false });
      if (!persisted) throw new Error('Imagem enviada, mas não foi possível salvar no servidor.');
      toast({ title: '✅ Imagem do Hero enviada e salva automaticamente!' });
      revokeLocalPreview('hero');
      setLocalPreview((prev) => ({ ...prev, hero: undefined }));
    } catch (err: any) {
      toast({ title: 'Erro ao enviar', description: err.message, variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const onLoginImageUpload = async (file: File, slotIndex?: number) => {
    if (!currentTenant) return;
    setIsUploading(true);
    const tempUrl = URL.createObjectURL(file);
    revokeLocalPreview('login');
    setLocalPreview((prev) => ({ ...prev, login: tempUrl }));

    try {
      const adapted = await adaptImageToCover(file, 1080, 1440);
      const idx = slotIndex ?? simple.login_images.length;
      const url = await makePublicUrl(`tenant-login/${currentTenant.id}/login-${idx}.jpg`, adapted);

      const newImages = [...simple.login_images];
      if (slotIndex !== undefined && slotIndex < newImages.length) {
        newImages[slotIndex] = url;
      } else {
        newImages.push(url);
      }

      const nextSimple = {
        ...simple,
        login_images: newImages,
        login_image_url: newImages[0] || '',
      };

      setSimple(nextSimple);
      markChanged();
      const persisted = await persistBranding({ simpleOverride: nextSimple, showSuccessToast: false });
      if (!persisted) throw new Error('Imagem enviada, mas não foi possível salvar no servidor.');

      toast({ title: `✅ Imagem ${slotIndex !== undefined ? slotIndex + 1 : newImages.length} salva automaticamente!` });
      revokeLocalPreview('login');
      setLocalPreview((prev) => ({ ...prev, login: undefined }));
    } catch (err: any) {
      toast({ title: 'Erro ao enviar', description: err.message, variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const removeLoginImage = async (index: number) => {
    const newImages = simple.login_images.filter((_, i) => i !== index);
    const nextSimple = {
      ...simple,
      login_images: newImages,
      login_image_url: newImages[0] || '',
    };

    setSimple(nextSimple);
    markChanged();
    const persisted = await persistBranding({ simpleOverride: nextSimple, showSuccessToast: false });
    if (!persisted) {
      toast({ title: '⚠️ A imagem foi removida localmente, mas falhou ao salvar no servidor.', variant: 'destructive' });
      return;
    }
    toast({ title: '✅ Imagem removida e salva automaticamente!' });
  };

  /* ── Save ───────────────────────────────────────────── */

  const persistBranding = async (
    options?: {
      heroCarouselOverride?: HeroCarouselConfig;
      simpleOverride?: SimpleEditorSettings;
      logoUrlOverride?: string | null;
      heroOverride?: HeroConfig;
      sectionsOverride?: SectionConfig[];
      showSuccessToast?: boolean;
    },
  ) => {
    if (!currentTenant) return false;

    const {
      heroCarouselOverride,
      simpleOverride,
      logoUrlOverride,
      heroOverride,
      sectionsOverride,
      showSuccessToast = true,
    } = options || {};

    setIsSaving(true);
    try {
      const existing = (currentTenant.settings || {}) as Record<string, unknown>;
      const resolvedSimple = simpleOverride ?? simple;
      const resolvedLogoUrl = logoUrlOverride ?? logoUrl;
      const resolvedHero = heroOverride ?? hero;

      const syncedHero: HeroConfig = {
        ...resolvedHero,
        show: resolvedSimple.hero_visible,
        greeting_template: resolvedSimple.hero_title || resolvedHero.greeting_template,
        subtitle: resolvedSimple.hero_subtitle || resolvedHero.subtitle,
        background_style: resolvedSimple.hero_image_url ? 'image' : resolvedHero.background_style,
        background_image_url: resolvedSimple.hero_image_url || resolvedHero.background_image_url,
      };

      // Filter out orphan sections, dedupe and ensure all default sections exist before saving
      const resolvedSections = sectionsOverride ?? sectionsRef.current;
      const validSectionIds = new Set(DEFAULT_SECTIONS.map(d => d.id));
      const filteredSections = resolvedSections.filter(s => validSectionIds.has(s.id));
      const uniqueSections = filteredSections.filter((s, i, arr) => arr.findIndex(x => x.id === s.id) === i);
      const existingIds = new Set(uniqueSections.map(s => s.id));
      const missingSections = DEFAULT_SECTIONS.filter(d => !existingIds.has(d.id));
      const cleanedSections = [...uniqueSections, ...missingSections].map((s, i) => ({ ...s, order: i + 1 }));

      const branding: BrandingConfig = {
        hero: syncedHero,
        hero_carousel: heroCarouselOverride ?? heroCarousel,
        sections: cleanedSections,
        cards,
        layout,
        featured,
      };

      const { error, data } = await supabase
        .from('tenants')
        .update({
          logo_url: resolvedLogoUrl,
          primary_color: primaryColor,
          secondary_color: secondaryColor,
          accent_color: accentColor,
          settings: { ...existing, simple_home_editor: resolvedSimple, branding: branding as unknown } as any,
        })
        .eq('id', currentTenant.id)
        .select('id, updated_at')
        .maybeSingle();

      if (error || !data) throw error || new Error('Falha ao salvar.');

      setHasChanges(false);
      // Skip the next useEffect sync to prevent race condition overwriting local state
      skipNextSyncRef.current = 2; // Skip next 2 syncs (immediate + after refreshTenants)
      if (showSuccessToast) {
        toast({ title: '✅ Alterações salvas com sucesso!' });
      }
      await refreshTenants();
      return true;
    } catch (err: any) {
      toast({ title: 'Erro ao salvar', description: err.message, variant: 'destructive' });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = async () => persistBranding({ showSuccessToast: true });

  const handlePublish = async () => {
    const ok = await handleSave();
    if (ok) toast({ title: '🎉 Página publicada! As alterações já estão ao vivo.' });
  };

  /* ── Editors ────────────────────────────────────────── */

  const renderHeroEditor = () => (
    <div className="space-y-4">
      <div className="rounded-xl border border-border/40 bg-muted/20 p-4 space-y-2">
        <p className="text-sm font-semibold">🎞️ Gerencie os slides do carrossel</p>
        <p className="text-xs text-muted-foreground">
          Adicione, edite e reordene os slides que aparecem no topo da Home, no estilo Netflix. 
          Cada slide pode ter imagem, vídeo de prévia, título, descrição e mais.
        </p>
      </div>

      <ExpandGroup title="⚙️ Opções gerais" defaultOpen={false}>
        <div className="space-y-2">
          <ToggleRow label="Mostrar o Carrossel na página inicial" description="Quando desligado, a Home começa direto nos cursos" checked={simple.hero_visible} onChange={v => handleSimple('hero_visible', v)} />
          <ToggleRow label="Preencher automaticamente com cursos" description="Adiciona cursos populares ao carrossel automaticamente" checked={simple.hero_mode === 'auto'} onChange={v => handleSimple('hero_mode', v ? 'auto' : 'manual')} />
        </div>
      </ExpandGroup>

      <HeroSlidesEditor
        config={heroCarousel}
        onChange={(next) => {
          setHeroCarousel(next);
          markChanged();
        }}
        onAutoPersist={async (nextConfig) => {
          return persistBranding({ heroCarouselOverride: nextConfig, showSuccessToast: false });
        }}
        onBack={() => setView({ type: 'overview' })}
      />
    </div>
  );

  const renderSectionEditor = (block: HomeBlock) => {
    const section = getSectionByBlock(block);
    if (!section) return <p className="text-muted-foreground p-4">Seção não encontrada.</p>;

    const sectionExists = sections.some(s => s.id === section.id);
    const selectedIds = new Set(section.featured_ids || []);
    const customCards = section.custom_cards || [];

    const toggleCourseSelection = (courseId: string) => {
      const current = section.featured_ids || [];
      const next = current.includes(courseId)
        ? current.filter(id => id !== courseId)
        : [...current, courseId];
      updateSection(section.id, { featured_ids: next });
    };

    return (
      <div className="space-y-4">
        {!sectionExists && (
          <div className="rounded-xl border border-border/40 bg-muted/30 p-3">
            <p className="text-xs text-muted-foreground">
              Esta seção foi recriada automaticamente. Ao salvar, ela ficará persistida com todos os campos.
            </p>
          </div>
        )}
        <ExpandGroup title="📝 Informações da seção" defaultOpen>
          <Field label="Nome exibido na Home" value={section.title} onChange={v => updateSection(section.id, { title: v })} helpText="Este é o título que os assinantes verão" />
          <div>
            <Label className="text-xs text-muted-foreground mb-1">Descrição interna (só você vê)</Label>
            <Textarea rows={2} value={section.description || ''} onChange={e => updateSection(section.id, { description: e.target.value })} className="text-sm" />
          </div>
        </ExpandGroup>

        <ExpandGroup title="⚙️ Configurações">
          <ToggleRow label="Mostrar esta seção na Home" description="Quando desligado, esta seção fica invisível para os assinantes" checked={section.visible} onChange={v => updateSection(section.id, { visible: v })} />
          <div>
            <Label className="text-xs text-muted-foreground">Quantidade de itens exibidos: <strong>{section.max_items}</strong></Label>
            <Slider value={[section.max_items]} onValueChange={([v]) => updateSection(section.id, { max_items: v })} min={2} max={20} step={1} className="mt-2" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1">Como escolher os itens que aparecem?</Label>
            <Select value={section.content_source} onValueChange={v => updateSection(section.id, { content_source: v as SectionConfig['content_source'] })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="auto">🔄 Os mais populares (automático)</SelectItem>
                <SelectItem value="recent">✨ Os mais recentes</SelectItem>
                <SelectItem value="top-rating">⭐ Os melhores avaliados</SelectItem>
                <SelectItem value="top-views">👁️ Os mais assistidos</SelectItem>
                <SelectItem value="top-enrollments">📈 Os mais inscritos</SelectItem>
                <SelectItem value="collaborator">👥 Cursos dos colaboradores</SelectItem>
                <SelectItem value="manual">✏️ Eu escolho manualmente</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </ExpandGroup>

        {/* Manual course selection */}
        {section.content_source === 'manual' && (
          <ExpandGroup title="📋 Selecionar cursos publicados" defaultOpen>
            <p className="text-xs text-muted-foreground mb-3">
              Marque os cursos que deseja exibir nesta seção. Cursos publicados por criadores aparecem aqui automaticamente.
            </p>
            {realCourses.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">Nenhum curso publicado ainda.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {realCourses.map(course => (
                  <label key={course.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                    <Checkbox
                      checked={selectedIds.has(course.id)}
                      onCheckedChange={() => toggleCourseSelection(course.id)}
                    />
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      {course.cover_url ? (
                        <img src={course.cover_url} alt="" className="h-8 w-14 rounded object-cover flex-shrink-0" />
                      ) : (
                        <div className="h-8 w-14 rounded bg-muted flex-shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{course.title}</p>
                        <p className="text-[10px] text-muted-foreground">{course.category} · {course.level}</p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
            <p className="text-[10px] text-muted-foreground mt-2">
              ✅ {selectedIds.size} curso(s) selecionado(s)
            </p>
          </ExpandGroup>
        )}

        {/* Custom cards — rich visual editor like Hero Slides */}
        <ExpandGroup title="🎨 Cards Manuais do Administrador" defaultOpen>
          <p className="text-xs text-muted-foreground mb-3">
            Crie cards promocionais personalizados com imagem, vídeo, preço e link de compra. 
            Eles aparecem junto com o conteúdo automático desta seção na Home.
          </p>
          <SectionSlidesEditor
            sectionId={section.id}
            sectionTitle={section.title}
            cards={customCards}
            onChange={(nextCards) => updateSection(section.id, { custom_cards: nextCards })}
            onAutoPersist={(nextCards) => {
              const nextSections = sectionsRef.current.map((s) =>
                s.id === section.id ? { ...s, custom_cards: nextCards } : s,
              );
              sectionsRef.current = nextSections;
              return persistBranding({ sectionsOverride: nextSections, showSuccessToast: false });
            }}
          />
        </ExpandGroup>
      </div>
    );
  };

  const renderCardsEditor = () => (
    <div className="space-y-4">
      <ExpandGroup title="👁️ O que mostrar em cada card de curso" defaultOpen>
        <p className="text-xs text-muted-foreground mb-3">Escolha quais informações aparecem nos cards que seus alunos veem na Home.</p>
        <ToggleRow label="⭐ Avaliação (estrelas)" description="Nota média dada pelos alunos" checked={cards.show_rating} onChange={v => { setCards(p => ({ ...p, show_rating: v })); markChanged(); }} />
        <ToggleRow label="📊 Barra de progresso" description="Mostra quanto o aluno já assistiu" checked={cards.show_progress} onChange={v => { setCards(p => ({ ...p, show_progress: v })); markChanged(); }} />
        <ToggleRow label="⏱️ Duração do curso" description="Tempo total das aulas" checked={cards.show_duration} onChange={v => { setCards(p => ({ ...p, show_duration: v })); markChanged(); }} />
        <ToggleRow label="🎯 Compatibilidade" description="Percentual de match com o perfil do aluno" checked={cards.show_match} onChange={v => { setCards(p => ({ ...p, show_match: v })); markChanged(); }} />
        <ToggleRow label="🔍 Efeito de zoom" description="Card aumenta levemente ao passar o mouse" checked={cards.hover_scale} onChange={v => { setCards(p => ({ ...p, hover_scale: v })); markChanged(); }} />
      </ExpandGroup>
    </div>
  );

  const renderBrandEditor = () => (
    <div className="space-y-4">
      <ExpandGroup title="🖼️ Logo da plataforma" defaultOpen>
        <p className="text-xs text-muted-foreground mb-3">A logo aparece no Hero da Home e na navegação. Recomendamos formato PNG com fundo transparente.</p>
        <ResumableUploadZone
          bucket="course-assets"
          storagePath={`tenant-logos/${currentTenant?.id || 'default'}/logo-${Date.now()}`}
          accept="image/*"
          label="Arraste ou clique para enviar a logo"
          hint="Ajuste automático · recomendado 200x200px"
          previewUrl={logoUrl}
          onComplete={async (url) => {
            setLogoUrl(url);
            markChanged();
            await persistBranding({ logoUrlOverride: url, showSuccessToast: false });
          }}
          onRemove={async () => {
            setLogoUrl(null);
            markChanged();
            await persistBranding({ logoUrlOverride: null, showSuccessToast: false });
          }}
        />
      </ExpandGroup>

      <ExpandGroup title="🎨 Cores da marca">
        <p className="text-xs text-muted-foreground mb-3">Defina as cores que representam sua marca. Elas serão aplicadas em botões, destaques e elementos visuais da Home.</p>
        <div className="space-y-3">
          <ColorField label="Cor principal" description="Botões e destaques" value={primaryColor} onChange={v => { setPrimaryColor(v); markChanged(); }} />
          <ColorField label="Cor secundária" description="Gradientes e fundos" value={secondaryColor} onChange={v => { setSecondaryColor(v); markChanged(); }} />
          <ColorField label="Cor de destaque" description="Ícones e acentos" value={accentColor} onChange={v => { setAccentColor(v); markChanged(); }} />
        </div>
      </ExpandGroup>
    </div>
  );

  const renderCtaEditor = () => (
    <div className="space-y-4">
      <ExpandGroup title="📝 Conteúdo da Chamada Final" defaultOpen>
        <p className="text-xs text-muted-foreground mb-3">Esta seção aparece no final da Home para incentivar o aluno a tomar uma ação (ex: comprar um curso, explorar o marketplace).</p>
        <Field label="Título" value={simple.cta_title} onChange={v => handleSimple('cta_title', v)} helpText="Frase de impacto para chamar atenção" />
        <div>
          <Label className="text-xs text-muted-foreground mb-1">Subtítulo</Label>
          <Textarea rows={2} value={simple.cta_subtitle} onChange={e => handleSimple('cta_subtitle', e.target.value)} className="text-sm" />
        </div>
        <Field label="Texto do botão" value={simple.cta_button_text} onChange={v => handleSimple('cta_button_text', v)} />
        <Field label="Link do botão" value={simple.cta_button_link} onChange={v => handleSimple('cta_button_link', v)} helpText="Para onde o aluno vai ao clicar" />
      </ExpandGroup>
      <ExpandGroup title="⚙️ Opções">
        <ToggleRow label="Mostrar CTA na Home" description="Quando desligado, a chamada final não aparece" checked={simple.cta_visible} onChange={v => handleSimple('cta_visible', v)} />
      </ExpandGroup>
    </div>
  );

  const renderLoginEditor = () => {
    const loginImages = simple.login_images || [];
    const canAddMore = loginImages.length < 4;

    return (
      <div className="space-y-4">
        <ExpandGroup title="🖼️ Imagens da Tela de Login (até 4)" defaultOpen>
          <p className="text-xs text-muted-foreground mb-3">
            Adicione até 4 imagens que ficarão alternando automaticamente na lateral da página de login.
            Recomendamos imagens verticais de alta qualidade (pelo menos 800x1200px).
          </p>

          {/* Existing images */}
          <div className="grid grid-cols-2 gap-3">
            {loginImages.map((url, i) => (
              <div key={i} className="relative rounded-xl overflow-hidden border border-border/40 group">
                <img src={url} alt={`Login ${i + 1}`} className="w-full h-36 object-cover" />
                <div className="absolute top-2 left-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded-full font-medium">
                  {i + 1}/{loginImages.length}
                </div>
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = (e) => {
                      const f = (e.target as HTMLInputElement).files?.[0];
                      if (f) onLoginImageUpload(f, i);
                    };
                    input.click();
                  }} disabled={isUploading}>
                    <Upload className="h-4 w-4 mr-1" />Trocar
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => removeLoginImage(i)}>
                    <X className="h-4 w-4 mr-1" />Remover
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Add new image slot */}
          {canAddMore && (
            <ResumableUploadZone
              bucket="course-assets"
              storagePath={`tenant-login/${currentTenant?.id || 'default'}/login-${loginImages.length}-${Date.now()}`}
              accept="image/*"
              label={loginImages.length === 0 ? 'Arraste ou clique para enviar' : `Adicionar imagem ${loginImages.length + 1} de 4`}
              hint="Formato vertical · Upload resumível ativo"
              previewUrl={null}
              onComplete={async (url) => {
                const nextSimple = {
                  ...simple,
                  login_images: [...loginImages, url],
                  login_image_url: [...loginImages, url][0] || '',
                };
                setSimple(nextSimple);
                markChanged();
                await persistBranding({ simpleOverride: nextSimple, showSuccessToast: false });
              }}
            />
          )}

          {loginImages.length > 1 && (
            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
              ✨ As imagens alternam automaticamente a cada 4 segundos na tela de login.
            </p>
          )}
        </ExpandGroup>
      </div>
    );
  };

  const renderEditorForm = (block: HomeBlock) => {
    if (block.kind === 'hero') return renderHeroEditor();
    if (block.kind === 'section') return renderSectionEditor(block);
    if (block.kind === 'cards') return renderCardsEditor();
    if (block.kind === 'brand') return renderBrandEditor();
    if (block.kind === 'login') return renderLoginEditor();
    return renderCtaEditor();
  };

  /* ── Rich visual preview with real data ────────────── */

  const previewWidth = previewDevice === 'desktop' ? 'w-full' : previewDevice === 'tablet' ? 'max-w-[540px] mx-auto' : 'max-w-[375px] mx-auto';
  const previewCardCount = previewDevice === 'mobile' ? 2 : previewDevice === 'tablet' ? 3 : 4;
  const previewCardWidth = previewDevice === 'mobile' ? '48%' : previewDevice === 'tablet' ? '31%' : '23%';

  const renderRichPreview = () => {
    const activeSections = MAIN_BLOCKS.filter(b => b.kind === 'section' && getBlockActive(b));
    const courseCards = realCourses.length > 0 ? realCourses : [];

    const editingBlockId = view.type === 'block' ? view.blockId : view.type === 'guided' ? GUIDED_FLOW[view.step] : null;

    return (
      <div className={`${previewWidth} rounded-2xl border border-border/40 overflow-hidden bg-[#141414] shadow-2xl`}>
        {/* Hero Carousel Preview */}
        {simple.hero_visible && (
          <div
            className={`relative overflow-hidden transition-all ${editingBlockId === 'hero-principal' ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`}
            style={{ minHeight: previewDevice === 'mobile' ? 160 : 220 }}
          >
            {/* Show carousel slide if available, otherwise fallback to static hero */}
            {currentPreviewSlide ? (
              <>
                {currentPreviewSlide.image_url ? (
                  <img
                    src={currentPreviewSlide.image_url}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
                    key={previewSlideIndex}
                  />
                ) : (
                  <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }} />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
                <div className="relative z-10 p-4 md:p-6 flex flex-col justify-end h-full" style={{ minHeight: previewDevice === 'mobile' ? 160 : 220 }}>
                  {currentPreviewSlide.badge && (
                    <span className="inline-block w-fit px-2 py-0.5 rounded text-[8px] font-bold text-white mb-1.5" style={{ backgroundColor: primaryColor }}>
                      {currentPreviewSlide.badge}
                    </span>
                  )}
                  <h2 className="text-lg md:text-xl font-bold text-white leading-tight">{currentPreviewSlide.title}</h2>
                  <p className="text-xs md:text-sm text-white/80 mt-1 line-clamp-2">{currentPreviewSlide.description}</p>
                  <div className="flex gap-2 mt-3">
                    <span className="px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-semibold text-white" style={{ backgroundColor: primaryColor }}>
                      {currentPreviewSlide.cta_primary}
                    </span>
                    <span className="px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-semibold border border-white/40 text-white">
                      {currentPreviewSlide.cta_secondary}
                    </span>
                  </div>
                  {/* Slide indicators */}
                  {activeSlides.length > 1 && (
                    <div className="flex gap-1 mt-2">
                      {activeSlides.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setPreviewSlideIndex(i)}
                          className={`h-1 rounded-full transition-all ${i === previewSlideIndex % activeSlides.length ? 'w-4' : 'w-1.5'}`}
                          style={{ backgroundColor: i === previewSlideIndex % activeSlides.length ? primaryColor : 'rgba(255,255,255,0.4)' }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                {simple.hero_image_url && !previewHeroImageFailed ? (
                  <img
                    src={simple.hero_image_url}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={() => setPreviewHeroImageFailed(true)}
                  />
                ) : (
                  <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }} />
                )}
                <div className="absolute inset-0" style={{ backgroundColor: `rgba(0,0,0,${simple.hero_overlay_opacity / 100})` }} />
                <div className="relative z-10 p-4 md:p-6 flex flex-col justify-end h-full" style={{ minHeight: previewDevice === 'mobile' ? 160 : 220 }}>
                  {logoUrl && <img src={logoUrl} alt="Logo" className="h-6 md:h-8 w-auto object-contain mb-2 opacity-90" />}
                  <h2 className="text-lg md:text-xl font-bold text-white leading-tight">{simple.hero_title || 'Título do Hero'}</h2>
                  <p className="text-xs md:text-sm text-white/80 mt-1 line-clamp-2">{simple.hero_subtitle || 'Subtítulo'}</p>
                  <div className="flex gap-2 mt-3">
                    <span className="px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-semibold text-white" style={{ backgroundColor: primaryColor }}>{simple.hero_primary_button_text || 'Botão 1'}</span>
                    <span className="px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-semibold border border-white/40 text-white">{simple.hero_secondary_button_text || 'Botão 2'}</span>
                  </div>
                  <p className="text-[9px] text-white/40 mt-2 italic">Adicione slides no editor para ativar o carrossel</p>
                </div>
              </>
            )}
          </div>
        )}

        {/* Sections with real data */}
        <div className="p-3 md:p-4 space-y-4">
          {activeSections.map(block => {
            const section = getSectionByBlock(block);
            if (!section) return null;
            const isEditing = editingBlockId === block.id;
            return (
              <div key={block.id} className={`transition-all rounded-lg ${isEditing ? 'ring-2 ring-primary ring-offset-2 ring-offset-[#141414] p-1' : ''}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    {section.emoji && <span className="text-sm">{section.emoji}</span>}
                    <h3 className="text-xs md:text-sm font-bold text-white">{section.title}</h3>
                  </div>
                  <span className="text-[10px] font-medium cursor-pointer text-white/60 hover:text-white">Ver todos →</span>
                </div>
                <div className="flex gap-2 overflow-hidden">
                  {courseCards.length > 0 ? (
                    courseCards.slice(0, Math.min(section.max_items, previewCardCount)).map((course, i) => (
                      <div key={course.id + '-' + i} className="flex-shrink-0 rounded-lg overflow-hidden" style={{ width: previewCardWidth }}>
                        <div className="aspect-[16/10] bg-gradient-to-br from-white/5 to-white/[0.02] relative">
                          {course.cover_url ? (
                            <img src={course.cover_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <ImageIcon className="h-5 w-5 text-white/20" />
                            </div>
                          )}
                        </div>
                        <div className="p-1.5 bg-white/[0.03]">
                          <p className="text-[10px] font-semibold text-white truncate">{course.title}</p>
                          {cards.show_rating && (
                            <div className="flex gap-0.5 mt-0.5">
                              {[1,2,3,4,5].map(s => <Star key={s} className="h-2 w-2 fill-yellow-400 text-yellow-400" />)}
                            </div>
                          )}
                          {cards.show_duration && <p className="text-[8px] text-white/40 mt-0.5">{course.level}</p>}
                          {cards.show_progress && (
                            <div className="mt-1 h-0.5 rounded-full bg-white/10">
                              <div className="h-0.5 rounded-full" style={{ width: `${30 + i * 15}%`, backgroundColor: primaryColor }} />
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="w-full rounded-lg border border-white/10 bg-white/[0.03] p-3 text-center text-[10px] text-white/70">
                      Sem conteúdo real ainda para prévia desta seção.
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* CTA Preview */}
          {simple.cta_visible && (
            <div
              className={`rounded-xl p-4 text-center transition-all ${editingBlockId === 'cta-final' ? 'ring-2 ring-primary ring-offset-2 ring-offset-[#141414]' : ''}`}
              style={{ background: `linear-gradient(135deg, ${primaryColor}25, ${secondaryColor}25)`, border: `1px solid ${primaryColor}40` }}
            >
              <p className="font-bold text-sm text-white">{simple.cta_title}</p>
              <p className="text-xs text-white/60 mt-1">{simple.cta_subtitle}</p>
              <span className="inline-block mt-3 px-5 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ backgroundColor: primaryColor }}>{simple.cta_button_text}</span>
            </div>
          )}
        </div>

        {/* Login image preview when editing login block */}
        {editingBlockId === 'login-page' && simple.login_image_url && (
          <div className="p-3 border-t border-white/10">
            <p className="text-[10px] text-white/40 mb-2 font-medium">Prévia da imagem de login:</p>
            <div className="rounded-lg overflow-hidden h-32">
              <img src={simple.login_image_url} alt="Login preview" className="w-full h-full object-cover" />
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderPreviewPanel = () => {
    const slideCount = activeSlides.length;
    const statusText = slideCount > 0
      ? `Carrossel: ${slideCount} slide${slideCount > 1 ? 's' : ''} · Slide ${(previewSlideIndex % slideCount) + 1}/${slideCount}`
      : 'Nenhum slide configurado';
    
    return (
      <div className="space-y-3 sticky top-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${slideCount > 0 ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`} />
            <h3 className="text-sm font-semibold text-muted-foreground">Prévia em tempo real</h3>
          </div>
          <div className="flex gap-1 rounded-lg border border-border/40 p-0.5 bg-muted/20">
            {([['desktop', <Monitor key="d" className="h-3.5 w-3.5" />], ['tablet', <Tablet key="t" className="h-3.5 w-3.5" />], ['mobile', <Smartphone key="m" className="h-3.5 w-3.5" />]] as const).map(([dev, icon]) => (
              <Button key={dev} size="sm" variant={previewDevice === dev ? 'default' : 'ghost'} className="h-7 w-7 p-0" onClick={() => setPreviewDevice(dev as PreviewDevice)}>
                {icon}
              </Button>
            ))}
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground -mt-1">{statusText}</p>
        <ScrollArea className="h-[calc(100vh-220px)]">
          {renderRichPreview()}
        </ScrollArea>
      </div>
    );
  };

  /* ── Overview cards ─────────────────────────────────── */

  const renderBlockCard = (block: HomeBlock) => {
    const active = getBlockActive(block);
    return (
      <Card key={block.id} className="group rounded-2xl border-border/40 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer" onClick={() => setView({ type: 'block', blockId: block.id })}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-muted/50 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
              {block.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <h3 className="text-sm font-semibold truncate">{block.title}</h3>
                <Badge variant={active ? 'default' : 'secondary'} className="text-[10px] px-1.5 py-0">
                  {active ? '✅ Ativo' : '👁️ Oculto'}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{block.description}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all mt-1 flex-shrink-0" />
          </div>
        </CardContent>
      </Card>
    );
  };

  /* ── RENDER ─────────────────────────────────────────── */

  return (
    <>
      <div className="p-4 md:p-6 max-w-[1600px] mx-auto space-y-5">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">🎨 Personalização da Home</h1>
            <p className="text-sm text-muted-foreground">Personalize a página inicial que seus assinantes veem. Tudo que você alterar aqui reflete em tempo real na Home.</p>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges && <Badge variant="outline" className="animate-pulse text-yellow-500 border-yellow-500/30">⚠️ Não salvo</Badge>}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreview(!showPreview)}
              className="gap-1.5 lg:hidden"
            >
              {showPreview ? <PanelRightClose className="h-4 w-4" /> : <PanelRight className="h-4 w-4" />}
              {showPreview ? 'Ocultar prévia' : 'Ver prévia'}
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="rounded-xl gap-2">
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Salvar
            </Button>
            <Button variant="secondary" onClick={handlePublish} disabled={isSaving} className="rounded-xl gap-2">
              <Globe className="h-4 w-4" /> Publicar
            </Button>
          </div>
        </div>

        {/* ── OVERVIEW ────────────────────────────────── */}
        {view.type === 'overview' && (
          <div className="space-y-5">
            {/* Guided mode CTA */}
            <Card className="rounded-2xl border-primary/20 bg-gradient-to-r from-primary/5 via-primary/10 to-transparent">
              <CardContent className="p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-primary/10"><Sparkles className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="font-semibold">🚀 Primeira vez? Use o modo guiado!</p>
                    <p className="text-sm text-muted-foreground">Configure sua Home em 5 passos simples — ideal para quem está começando</p>
                  </div>
                </div>
                <Button className="rounded-xl" onClick={() => setView({ type: 'guided', step: 0 })}>
                  Começar <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            <div className="grid lg:grid-cols-[1fr_1fr] gap-6">
              {/* Left: Blocks */}
              <div className="space-y-4">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  📄 Seções da Home
                  <span className="text-[10px] font-normal normal-case tracking-normal">(clique para editar)</span>
                </h2>
                <div className="space-y-2">
                  {MAIN_BLOCKS.map(renderBlockCard)}
                </div>
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider pt-2 flex items-center gap-2">
                  🎨 Identidade Visual
                </h2>
                <div className="space-y-2">
                  {EXTRA_BLOCKS.map(renderBlockCard)}
                </div>
              </div>

              {/* Right: Preview - always visible on desktop */}
              <div className={`${showPreview ? 'block' : 'hidden'} lg:block`}>
                {renderPreviewPanel()}
              </div>
            </div>
          </div>
        )}

        {/* ── BLOCK EDITOR ────────────────────────────── */}
        {view.type === 'block' && selectedBlock && (
          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6 items-start">
            <div className="space-y-4">
              <Button variant="ghost" size="sm" onClick={() => setView({ type: 'overview' })} className="text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4 mr-2" /> Voltar à visão geral
              </Button>
              <Card className="rounded-2xl border-border/40">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-primary/10 text-primary">{selectedBlock.icon}</div>
                    <div>
                      <CardTitle className="text-lg">{selectedBlock.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">{selectedBlock.description}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[65vh] pr-3">
                    {renderEditorForm(selectedBlock)}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
            <div className={`${showPreview ? 'block' : 'hidden'} lg:block`}>
              {renderPreviewPanel()}
            </div>
          </div>
        )}

        {/* ── GUIDED MODE ─────────────────────────────── */}
        {view.type === 'guided' && (() => {
          const block = MAIN_BLOCKS.find(b => b.id === GUIDED_FLOW[view.step]);
          if (!block) return null;

          return (
            <div className="space-y-4">
              {/* Progress bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">Passo {view.step + 1} de {GUIDED_FLOW.length}: <span className="text-primary">{block.title}</span></p>
                  <Button variant="ghost" size="sm" onClick={() => setView({ type: 'overview' })}>Sair do guia</Button>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-2 rounded-full bg-primary transition-all duration-500" style={{ width: `${((view.step + 1) / GUIDED_FLOW.length) * 100}%` }} />
                </div>
              </div>

              <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6 items-start">
                <Card className="rounded-2xl border-border/40">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-primary/10 text-primary">{block.icon}</div>
                      <CardTitle>{block.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[55vh] pr-3">
                      {renderEditorForm(block)}
                    </ScrollArea>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/40">
                      <Button variant="outline" onClick={() => setView({ type: 'guided', step: Math.max(0, view.step - 1) })} disabled={view.step === 0}>
                        <ArrowLeft className="h-4 w-4 mr-2" /> Anterior
                      </Button>
                      <Button
                        onClick={async () => {
                          if (view.step < GUIDED_FLOW.length - 1) {
                            await handleSave();
                            setView({ type: 'guided', step: view.step + 1 });
                          } else {
                            await handlePublish();
                            setView({ type: 'overview' });
                          }
                        }}
                        className="rounded-xl"
                      >
                        {view.step < GUIDED_FLOW.length - 1 ? 'Salvar e continuar' : '🎉 Salvar e publicar'}
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                <div className={`${showPreview ? 'block' : 'hidden'} lg:block`}>
                  {renderPreviewPanel()}
                </div>
              </div>
            </div>
          );
        })()}

        {/* Mobile floating preview toggle */}
        <div className="fixed bottom-6 right-6 lg:hidden z-50">
          <Button
            size="lg"
            className="rounded-full h-14 w-14 shadow-xl"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </Button>
        </div>
      </div>
    </>
  );
}

/* ── Utility components ───────────────────────────────── */

function Field({ label, value, onChange, placeholder, helpText }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; helpText?: string }) {
  return (
    <div>
      <Label className="text-xs text-muted-foreground mb-1">{label}</Label>
      <Input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="text-sm" />
      {helpText && <p className="text-[10px] text-muted-foreground/70 mt-1">{helpText}</p>}
    </div>
  );
}

function ColorField({ label, value, onChange, description }: { label: string; value: string; onChange: (v: string) => void; description?: string }) {
  return (
    <div className="flex items-center gap-3">
      <input type="color" value={value} onChange={e => onChange(e.target.value)} className="w-10 h-10 rounded-lg border border-border/40 cursor-pointer p-0.5" />
      <div className="flex-1">
        <Label className="text-xs text-muted-foreground">{label}</Label>
        {description && <p className="text-[10px] text-muted-foreground/60">{description}</p>}
        <Input value={value} onChange={e => onChange(e.target.value)} className="text-sm mt-0.5 h-8" />
      </div>
    </div>
  );
}

function ToggleRow({ label, checked, onChange, description }: { label: string; checked: boolean; onChange: (v: boolean) => void; description?: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border/30 p-3 hover:bg-muted/20 transition-colors">
      <div className="flex-1 mr-3">
        <span className="text-sm">{label}</span>
        {description && <p className="text-[10px] text-muted-foreground/70 mt-0.5">{description}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
