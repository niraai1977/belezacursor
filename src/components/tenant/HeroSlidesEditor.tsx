import { useState, useEffect, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import {
  Play, Search, Plus, Trash2, ChevronUp, ChevronDown,
  Image as ImageIcon, Video, Layers, Info,
  ChevronLeft, Settings2, Sparkles, X, Pencil, ArrowRight,
  Loader2, Upload,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useTenant } from '@/contexts/TenantContext';
import { toast } from '@/hooks/use-toast';
import { type HeroSlideConfig, type HeroCarouselConfig } from '@/hooks/useTenantBranding';

interface CourseOption {
  id: string;
  title: string;
  category: string;
  cover_url: string | null;
  preview_url: string | null;
  description: string | null;
  level: string;
  creator_name: string;
}

const categoryLabels: Record<string, string> = {
  coloracao: 'Coloração', cortes: 'Cortes', penteados: 'Penteados',
  tratamentos: 'Tratamentos', maquiagem: 'Maquiagem', unhas: 'Unhas',
  skincare: 'Skincare', barbearia: 'Barbearia', extensoes: 'Extensões',
  'quimica-capilar': 'Química Capilar', visagismo: 'Visagismo',
  'design-sobrancelhas': 'Design de Sobrancelhas', cilios: 'Cílios',
  depilacao: 'Depilação', 'estetica-corporal': 'Estética Corporal',
  micropigmentacao: 'Micropigmentação', tricologia: 'Tricologia',
  'gestao-salao': 'Gestão de Salão', marketing: 'Marketing',
  'fotografia-beauty': 'Fotografia Beauty',
};
function getCatLabel(cat: string) {
  if (cat.startsWith('outros:')) return cat.replace('outros:', '');
  return categoryLabels[cat] || cat;
}

interface HeroSlidesEditorProps {
  config: HeroCarouselConfig;
  onChange: (config: HeroCarouselConfig) => void;
  onBack: () => void;
  focusedSlideId?: string | null;
  onFocusSlide?: (slideId: string | null) => void;
  onAutoPersist?: (nextConfig: HeroCarouselConfig) => Promise<boolean> | boolean | void;
}

export function HeroSlidesEditor({ config, onChange, onBack, focusedSlideId, onFocusSlide, onAutoPersist }: HeroSlidesEditorProps) {
  const { currentTenant } = useTenant();
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'list' | 'add' | 'edit'>('list');
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [uploadingTarget, setUploadingTarget] = useState<'image' | 'video' | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const { data, error } = await supabase
          .from('courses')
          .select('id, title, category, cover_url, preview_url, description, level, status, creator_id')
          .in('status', ['published', 'review', 'draft'])
          .order('created_at', { ascending: false });

        if (error) {
          console.error('[HeroSlidesEditor] Error fetching courses:', error);
          setFetchError('Erro ao carregar cursos. Verifique se existem cursos publicados.');
          setLoading(false);
          return;
        }

        const creatorIds = [...new Set((data || []).map((c: any) => c.creator_id).filter(Boolean))] as string[];
        let creatorNames = new Map<string, string>();

        if (creatorIds.length > 0) {
          const { data: creators } = await supabase
            .from('creator_profiles')
            .select('user_id, full_name')
            .in('user_id', creatorIds);

          creatorNames = new Map((creators || []).map((creator: any) => [creator.user_id, creator.full_name]));
        }

        const mapped: CourseOption[] = (data || []).map((c: any) => ({
          id: c.id,
          title: c.title,
          category: c.category,
          cover_url: c.cover_url,
          preview_url: c.preview_url,
          description: c.description,
          level: c.level,
          creator_name: creatorNames.get(c.creator_id) || 'Instrutor(a)',
        }));
        setCourses(mapped);
        setFetchError(null);
      } catch (err) {
        console.error('[HeroSlidesEditor] Unexpected error:', err);
        setFetchError('Erro inesperado ao carregar cursos.');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const selectedCourseIds = useMemo(() => new Set(config.slides.map(s => s.course_id)), [config.slides]);

  const availableCourses = useMemo(() => {
    return courses.filter(c => {
      if (selectedCourseIds.has(c.id)) return false;
      if (!search) return true;
      return c.title.toLowerCase().includes(search.toLowerCase()) ||
             getCatLabel(c.category).toLowerCase().includes(search.toLowerCase());
    });
  }, [courses, search, selectedCourseIds]);

  useEffect(() => {
    if (!focusedSlideId) return;
    const foundSlide = config.slides.find(slide => slide.id === focusedSlideId);
    if (!foundSlide) return;
    setEditingSlideId(foundSlide.id);
    setView('edit');
  }, [focusedSlideId, config.slides]);

  const uploadSlideMedia = async (slideId: string, file: File, target: 'image' | 'video') => {
    if (!currentTenant) {
      toast({ title: 'Tenant não encontrado', description: 'Selecione um tenant para subir mídia.', variant: 'destructive' });
      return;
    }

    setUploadingTarget(target);
    try {
      let fileToUpload = file;

      if (target === 'video') {
        const maxBytes = 500 * 1024 * 1024;
        if (file.size > maxBytes) {
          throw new Error('Vídeo acima de 500MB. Envie um arquivo menor.');
        }
      }

      if (target === 'image') {
        const bitmap = await createImageBitmap(file);
        const canvas = document.createElement('canvas');
        canvas.width = 1920;
        canvas.height = 1080;

        const srcRatio = bitmap.width / bitmap.height;
        const targetRatio = canvas.width / canvas.height;
        let sx = 0, sy = 0, sw = bitmap.width, sh = bitmap.height;

        if (srcRatio > targetRatio) {
          sw = Math.round(bitmap.height * targetRatio);
          sx = Math.round((bitmap.width - sw) / 2);
        } else {
          sh = Math.round(bitmap.width / targetRatio);
          sy = Math.round((bitmap.height - sh) / 2);
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
          const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
          if (blob) {
            fileToUpload = new File([blob], `${file.name.replace(/\.[^/.]+$/, '')}-slide.jpg`, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });
          }
        }
      }

      const ext = fileToUpload.name.split('.').pop() || (target === 'image' ? 'jpg' : 'mp4');
      const filePath = `tenant-hero/${currentTenant.id}/${slideId}/${target}.${ext}`;

      const { error: uploadError } = await supabase.storage.from('course-assets').upload(filePath, fileToUpload, { upsert: true });
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('course-assets').getPublicUrl(filePath);
      const cacheBustedUrl = `${data.publicUrl}?t=${Date.now()}`;
      const mediaUpdates = target === 'image' ? { custom_cover_url: cacheBustedUrl } : { custom_preview_url: cacheBustedUrl };
      const nextConfig: HeroCarouselConfig = {
        ...config,
        slides: config.slides.map((s) => (s.id === slideId ? { ...s, ...mediaUpdates } : s)),
      };

      onChange(nextConfig);

      if (onAutoPersist) {
        const persisted = await onAutoPersist(nextConfig);
        if (persisted === false) {
          throw new Error('Mídia enviada, mas houve falha ao salvar automaticamente.');
        }
      }

      toast({
        title: target === 'image'
          ? '✅ Imagem enviada e salva automaticamente!'
          : '✅ Vídeo enviado e salvo automaticamente!',
      });
    } catch (error: any) {
      toast({ title: 'Erro no upload', description: error.message, variant: 'destructive' });
    } finally {
      setUploadingTarget(null);
    }
  };

  const autoPersist = async (nextConfig: HeroCarouselConfig) => {
    onChange(nextConfig);
    if (onAutoPersist) {
      try {
        const result = await onAutoPersist(nextConfig);
        if (result === false) {
          toast({ title: '⚠️ Alteração local, mas falhou ao salvar no servidor.', variant: 'destructive' });
        } else {
          toast({ title: '✅ Salvo automaticamente!' });
        }
      } catch {
        toast({ title: '⚠️ Erro ao salvar automaticamente.', variant: 'destructive' });
      }
    }
  };

  const addSlide = (courseId: string) => {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    const newSlide: HeroSlideConfig = {
      id: `slide-${Date.now()}`,
      course_id: courseId,
      title_override: '',
      description_override: '',
      cta_primary_text: 'Assistir',
      cta_secondary_text: 'Mais Info',
      badge_text: 'DESTAQUE',
      visible: true,
      order: config.slides.length + 1,
    };
    const updatedConfig = { ...config, slides: [...config.slides, newSlide] };
    autoPersist(updatedConfig);
    setEditingSlideId(newSlide.id);
    setView('edit');
    onFocusSlide?.(newSlide.id);
  };

  const addManualSlide = () => {
    const newSlide: HeroSlideConfig = {
      id: `manual-${Date.now()}`,
      course_id: `manual-${Date.now()}`,
      title_override: 'Novo Destaque',
      description_override: 'Adicione uma descrição para este slide manual.',
      cta_primary_text: 'Assistir',
      cta_secondary_text: 'Mais Info',
      badge_text: 'DESTAQUE',
      segment_override: 'Destaque',
      instructor_override: 'Instrutor(a)',
      visible: true,
      order: config.slides.length + 1,
    };

    const updatedConfig = { ...config, slides: [...config.slides, newSlide] };
    autoPersist(updatedConfig);
    setEditingSlideId(newSlide.id);
    setView('edit');
    onFocusSlide?.(newSlide.id);
  };

  const removeSlide = (slideId: string) => {
    const updated = config.slides.filter(s => s.id !== slideId).map((s, i) => ({ ...s, order: i + 1 }));
    const nextConfig = { ...config, slides: updated };
    autoPersist(nextConfig);
    if (editingSlideId === slideId) {
      setEditingSlideId(null);
      setView('list');
      onFocusSlide?.(null);
    }
  };

  const moveSlide = (index: number, direction: 'up' | 'down') => {
    const arr = [...config.slides];
    const swap = direction === 'up' ? index - 1 : index + 1;
    if (swap < 0 || swap >= arr.length) return;
    [arr[index], arr[swap]] = [arr[swap], arr[index]];
    const nextConfig = { ...config, slides: arr.map((s, i) => ({ ...s, order: i + 1 })) };
    autoPersist(nextConfig);
  };

  const updateSlideDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateSlide = (slideId: string, updates: Partial<HeroSlideConfig>) => {
    const nextConfig = {
      ...config,
      slides: config.slides.map(s => s.id === slideId ? { ...s, ...updates } : s),
    };
    onChange(nextConfig);
    // Debounce auto-persist for text field edits
    if (updateSlideDebounceRef.current) clearTimeout(updateSlideDebounceRef.current);
    updateSlideDebounceRef.current = setTimeout(() => {
      if (onAutoPersist) onAutoPersist(nextConfig);
    }, 1500);
  };

  const editingSlide = config.slides.find(s => s.id === editingSlideId);
  const editingCourse = editingSlide ? courses.find(c => c.id === editingSlide.course_id) : null;
  const previewImage = editingSlide?.custom_cover_url || editingCourse?.cover_url || null;
  const previewVideo = editingSlide?.custom_preview_url || editingCourse?.preview_url || null;
  const fallbackTitle = editingSlide?.title_override || editingCourse?.title || 'Novo Destaque';
  const fallbackDescription = editingSlide?.description_override || editingCourse?.description || 'Sem descrição';
  const slideCategory = editingSlide?.segment_override || (editingCourse ? getCatLabel(editingCourse.category) : 'Destaque');
  const slideInstructor = editingSlide?.instructor_override || editingCourse?.creator_name || 'Instrutor(a)';
  const slideLevel = editingCourse?.level || 'Customizado';

  // ── EDIT SLIDE VIEW ──
  if (view === 'edit' && editingSlide) {
    return (
      <ScrollArea className="h-[calc(100vh-220px)]">
        <div className="space-y-5 pr-2">
          {/* Header */}
          <div className="flex items-center gap-3">
            <button onClick={() => { setView('list'); setEditingSlideId(null); onFocusSlide?.(null); }}
              className="h-9 w-9 rounded-lg bg-muted/30 hover:bg-muted flex items-center justify-center transition-colors">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Pencil className="h-3.5 w-3.5 text-primary" />
                Editando Slide #{editingSlide.order}
              </h3>
              <p className="text-[11px] text-muted-foreground truncate">{editingCourse?.title || 'Slide manual'}</p>
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-[10px] text-muted-foreground">Ativo</Label>
              <Switch checked={editingSlide.visible} onCheckedChange={v => updateSlide(editingSlide.id, { visible: v })} />
            </div>
          </div>

          {/* Visual Preview Card */}
          <div className="relative rounded-xl overflow-hidden aspect-[16/7] bg-muted/20 border border-border/30">
            {previewImage ? (
              <img src={previewImage} alt="Preview do slide" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-muted/20">
                <ImageIcon className="h-12 w-12 text-muted-foreground/30" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 space-y-1">
              <div className="flex items-center gap-1.5">
                {editingSlide.badge_text && (
                  <Badge className="text-[8px] h-4 bg-primary text-primary-foreground">{editingSlide.badge_text}</Badge>
                )}
                <Badge variant="secondary" className="text-[8px] h-4">{slideCategory}</Badge>
              </div>
              <p className="text-sm font-bold text-white drop-shadow-lg leading-tight">
                {fallbackTitle}
              </p>
              <p className="text-[10px] text-white/70 drop-shadow line-clamp-2">
                {fallbackDescription}
              </p>
              <div className="flex items-center gap-2 mt-1.5">
                <Button size="sm" className="h-7 text-[10px] px-3 pointer-events-none">
                  <Play className="h-3 w-3 mr-1 fill-current" />
                  {editingSlide.cta_primary_text || 'Assistir'}
                </Button>
                <Button size="sm" variant="secondary" className="h-7 text-[10px] px-3 pointer-events-none">
                  <Info className="h-3 w-3 mr-1" />
                  {editingSlide.cta_secondary_text || 'Mais Info'}
                </Button>
              </div>
            </div>
            {previewVideo && (
              <div className="absolute top-2 right-2">
                <Badge className="text-[8px] h-4 bg-green-600 text-white gap-0.5">
                  <Video className="h-2.5 w-2.5" /> Vídeo
                </Badge>
              </div>
            )}
          </div>

          <div className="bg-blue-500/5 border border-blue-500/15 rounded-lg p-2.5">
            <p className="text-[10px] text-muted-foreground">
              ℹ️ Você pode usar mídia do curso ou substituir por mídia exclusiva do slide.
              {previewVideo ? ' ✅ Vídeo de preview disponível.' : ' ⚠️ Sem vídeo de preview.'}
            </p>
          </div>

          {/* ── SECTION: MÍDIA ── */}
          <div className="space-y-4 bg-card/50 border border-border/30 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <ImageIcon className="h-3.5 w-3.5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-bold">Mídia do Slide</p>
                <p className="text-[10px] text-muted-foreground">Upload de imagem/vídeo personalizado com preview instantâneo</p>
              </div>
            </div>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) uploadSlideMedia(editingSlide.id, file, 'image');
                e.target.value = '';
              }}
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              className="hidden"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) uploadSlideMedia(editingSlide.id, file, 'video');
                e.target.value = '';
              }}
            />

            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="gap-1.5"
                onClick={() => imageInputRef.current?.click()}
                disabled={uploadingTarget !== null}
              >
                {uploadingTarget === 'image' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                Upload Imagem
              </Button>
              <Button
                variant="outline"
                className="gap-1.5"
                onClick={() => videoInputRef.current?.click()}
                disabled={uploadingTarget !== null}
              >
                {uploadingTarget === 'video' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Video className="h-4 w-4" />}
                Upload Vídeo
              </Button>
            </div>

            <div className="space-y-2">
              <Label className="text-[11px] font-medium">🖼️ URL da Imagem (opcional)</Label>
              <Input
                value={editingSlide.custom_cover_url || ''}
                onChange={e => updateSlide(editingSlide.id, { custom_cover_url: e.target.value })}
                placeholder={editingCourse?.cover_url || 'https://...'}
                className="h-10"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[11px] font-medium">🎬 URL do Vídeo Preview (opcional)</Label>
              <Input
                value={editingSlide.custom_preview_url || ''}
                onChange={e => updateSlide(editingSlide.id, { custom_preview_url: e.target.value })}
                placeholder={editingCourse?.preview_url || 'https://...'}
                className="h-10"
              />
              <p className="text-[10px] text-muted-foreground">Formatos recomendados para upload: PNG/JPG/WEBP/GIF e MP4/WEBM/MOV (até 500MB).</p>
            </div>

            {(editingSlide.custom_cover_url || editingSlide.custom_preview_url) && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={() => {
                  const nextConfig: HeroCarouselConfig = {
                    ...config,
                    slides: config.slides.map((s) => (s.id === editingSlide.id
                      ? { ...s, custom_cover_url: '', custom_preview_url: '' }
                      : s)),
                  };
                  void autoPersist(nextConfig);
                }}
              >
                <X className="h-3.5 w-3.5 mr-1" />
                Remover mídia personalizada (voltar para mídia do curso)
              </Button>
            )}
          </div>

          {/* ── SECTION: TEXTOS ── */}
          <div className="space-y-4 bg-card/50 border border-border/30 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <Settings2 className="h-3.5 w-3.5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-bold">Textos do Slide</p>
                <p className="text-[10px] text-muted-foreground">Personalize o que aparece sobre a imagem</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[11px] font-medium">📝 Título do Slide</Label>
              <Input
                value={editingSlide.title_override || ''}
                onChange={e => updateSlide(editingSlide.id, { title_override: e.target.value })}
                placeholder={fallbackTitle}
                className="h-10"
              />
              <p className="text-[10px] text-muted-foreground">Deixe vazio para usar o título original do curso</p>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[11px] font-medium">📄 Descrição</Label>
              <Textarea
                value={editingSlide.description_override || ''}
                onChange={e => updateSlide(editingSlide.id, { description_override: e.target.value })}
                placeholder={fallbackDescription || 'Descrição do curso...'}
                className="min-h-[70px] resize-none"
                maxLength={200}
              />
              <p className="text-[10px] text-muted-foreground">
                {(editingSlide.description_override || '').length}/200 caracteres • Deixe vazio para usar a descrição do curso
              </p>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[11px] font-medium">🏷️ Selo / Badge</Label>
              <Input
                value={editingSlide.badge_text || ''}
                onChange={e => updateSlide(editingSlide.id, { badge_text: e.target.value })}
                placeholder="Ex: DESTAQUE, NOVO, TOP PICK"
                maxLength={18}
                className="h-10"
              />
              <p className="text-[10px] text-muted-foreground">Aparece como etiqueta no slide. Deixe vazio para esconder.</p>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[11px] font-medium">🆕 Mostrar selo de NOVO</Label>
              <div className="flex items-center justify-between rounded-lg border border-border/30 bg-muted/10 px-3 py-2">
                <p className="text-[10px] text-muted-foreground">Quando ativo, o slide exibe o selo NOVO automaticamente.</p>
                <Switch
                  checked={editingSlide.is_new ?? false}
                  onCheckedChange={v => updateSlide(editingSlide.id, { is_new: v })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[11px] font-medium">🏷️ Segmento (override)</Label>
              <Input
                value={editingSlide.segment_override || ''}
                onChange={e => updateSlide(editingSlide.id, { segment_override: e.target.value })}
                placeholder={slideCategory}
                className="h-10"
              />
              <p className="text-[10px] text-muted-foreground">Ex: Cabelos, Estética, Maquiagem. Vazio usa o segmento do curso.</p>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[11px] font-medium">👩‍🏫 Instrutor (override)</Label>
              <Input
                value={editingSlide.instructor_override || ''}
                onChange={e => updateSlide(editingSlide.id, { instructor_override: e.target.value })}
                placeholder={slideInstructor}
                className="h-10"
              />
              <p className="text-[10px] text-muted-foreground">Vazio usa o instrutor vinculado ao curso.</p>
            </div>
          </div>

          {/* ── SECTION: BOTÕES ── */}
          <div className="space-y-4 bg-card/50 border border-border/30 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Play className="h-3.5 w-3.5 text-green-500" />
              </div>
              <div>
                <p className="text-xs font-bold">Botões de Ação (CTA)</p>
                <p className="text-[10px] text-muted-foreground">Configure os textos dos botões do slide</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[11px] font-medium">▶️ Botão Principal</Label>
                <Input
                  value={editingSlide.cta_primary_text}
                  onChange={e => updateSlide(editingSlide.id, { cta_primary_text: e.target.value })}
                  placeholder="Assistir"
                  className="h-10"
                />
                <div className="flex justify-center pt-1">
                  <Button size="sm" className="text-xs pointer-events-none h-8 gap-1">
                    <Play className="h-3 w-3 fill-current" />
                    {editingSlide.cta_primary_text || 'Assistir'}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[11px] font-medium">ℹ️ Botão Secundário</Label>
                <Input
                  value={editingSlide.cta_secondary_text}
                  onChange={e => updateSlide(editingSlide.id, { cta_secondary_text: e.target.value })}
                  placeholder="Mais Info"
                  className="h-10"
                />
                <div className="flex justify-center pt-1">
                  <Button size="sm" variant="secondary" className="text-xs pointer-events-none h-8 gap-1">
                    <Info className="h-3 w-3" />
                    {editingSlide.cta_secondary_text || 'Mais Info'}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* ── SECTION: INFO DO CURSO ── */}
          <div className="space-y-3 bg-card/50 border border-border/30 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Info className="h-3.5 w-3.5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs font-bold">Informações do Slide</p>
                <p className="text-[10px] text-muted-foreground">Dados do curso vinculado ou dados manuais</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: '📂', label: 'Segmento', value: editingSlide.segment_override || slideCategory },
                { icon: '📊', label: 'Nível', value: slideLevel },
                { icon: '👩‍🏫', label: 'Instrutor', value: editingSlide.instructor_override || slideInstructor },
                { icon: '🆕', label: 'Selo NOVO', value: (editingSlide.is_new ?? false) ? 'Ativo' : 'Inativo' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/10">
                  <span className="text-sm">{item.icon}</span>
                  <div>
                    <p className="text-[9px] text-muted-foreground">{item.label}</p>
                    <p className="text-[11px] font-medium">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delete slide */}
          <Button variant="destructive" size="sm" className="w-full gap-1.5" onClick={() => removeSlide(editingSlide.id)}>
            <Trash2 className="h-3.5 w-3.5" /> Remover este slide do carrossel
          </Button>
        </div>
      </ScrollArea>
    );
  }

  // ── ADD COURSE VIEW ──
  if (view === 'add') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => setView('list')}
            className="h-9 w-9 rounded-lg bg-muted/30 hover:bg-muted flex items-center justify-center transition-colors">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex-1">
            <h3 className="text-sm font-bold">Adicionar Slide ao Hero</h3>
            <p className="text-[10px] text-muted-foreground">
              Selecione um curso ou crie um slide manual • {courses.length} curso(s) disponível(is)
            </p>
          </div>
          <Button size="sm" variant="secondary" className="gap-1.5 h-8 text-xs" onClick={addManualSlide}>
            <Plus className="h-3.5 w-3.5" /> Slide manual
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nome ou categoria..."
            className="pl-9 h-10"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-muted-foreground">Carregando cursos...</div>
        ) : fetchError ? (
          <div className="py-8 text-center">
            <ImageIcon className="h-10 w-10 text-destructive/30 mx-auto mb-2" />
            <p className="text-xs text-destructive">{fetchError}</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="py-8 text-center">
            <ImageIcon className="h-10 w-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs font-medium text-muted-foreground">Nenhum curso encontrado</p>
            <p className="text-[10px] text-muted-foreground mt-1 mb-3">
              Você ainda pode criar um slide manual sem curso e personalizar título, descrição e mídia.
            </p>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={addManualSlide}>
              <Plus className="h-3.5 w-3.5" /> Criar slide manual
            </Button>
          </div>
        ) : availableCourses.length === 0 ? (
          <div className="py-8 text-center">
            <Sparkles className="h-10 w-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs font-medium text-muted-foreground">
              {search ? 'Nenhum curso encontrado para essa busca.' : 'Todos os cursos já estão no carrossel.'}
            </p>
            {!search && (
              <p className="text-[10px] text-muted-foreground mt-1">
                Remova slides existentes ou publique novos cursos para adicionar mais.
              </p>
            )}
          </div>
        ) : (
          <ScrollArea className="h-[400px]">
            <div className="space-y-2 pr-2">
              {availableCourses.map(course => (
                <button
                  key={course.id}
                  onClick={() => addSlide(course.id)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-border/30 hover:border-primary/40 hover:bg-primary/5 transition-all text-left group"
                >
                  <div className="h-14 w-22 rounded-lg overflow-hidden flex-shrink-0 bg-muted/20">
                    {course.cover_url ? (
                      <img src={course.cover_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="h-6 w-6 text-muted-foreground/30" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{course.title}</p>
                    <p className="text-[10px] text-muted-foreground">{course.creator_name} • {getCatLabel(course.category)} • {course.level}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {course.preview_url && (
                        <Badge className="text-[8px] h-4 bg-green-600/20 text-green-400 border-0">
                          <Video className="h-2.5 w-2.5 mr-0.5" /> Vídeo
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-primary opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <Plus className="h-4 w-4" />
                    <span className="text-[10px] font-medium">Adicionar</span>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    );
  }

  // ── SLIDE LIST VIEW (main) ──
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={onBack}
          className="h-9 w-9 rounded-lg bg-muted/30 hover:bg-muted flex items-center justify-center transition-colors">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Layers className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-bold">Hero Carousel — Slides</h3>
          <p className="text-[10px] text-muted-foreground">Gerencie os cursos exibidos no banner principal</p>
        </div>
      </div>

      {/* Explanation */}
      <div className="bg-blue-500/5 border border-blue-500/15 rounded-xl p-3 space-y-1">
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          O <strong>Hero Carousel</strong> é o grande banner rotativo no topo da landing page. Cada slide exibe um <strong>curso real</strong> com sua imagem de capa e vídeo preview.
        </p>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          👉 Adicione cursos, <strong>clique em qualquer slide para editar seus textos</strong>, títulos, descrições e botões.
        </p>
      </div>

      {/* Global settings */}
      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 rounded-xl bg-muted/10 border border-border/30">
          <div>
            <p className="text-xs font-semibold">Carrossel Ativo</p>
            <p className="text-[10px] text-muted-foreground">Liga/desliga o hero carousel na landing page</p>
          </div>
          <Switch checked={config.enabled} onCheckedChange={v => onChange({ ...config, enabled: v })} />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Velocidade do Auto-Play</p>
            <span className="text-xs font-bold text-primary">{(config.auto_play_interval / 1000).toFixed(0)}s</span>
          </div>
          <Slider
            value={[config.auto_play_interval]}
            min={3000} max={15000} step={1000}
            onValueChange={([v]) => onChange({ ...config, auto_play_interval: v })}
          />
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>3s (rápido)</span><span>7s (padrão)</span><span>15s (lento)</span>
          </div>
        </div>
      </div>

      <Separator className="opacity-20" />

      {/* Slide list */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Slides ({config.slides.length})
        </p>
        <Button
          size="sm" variant="outline" className="gap-1.5 h-8 text-xs"
          onClick={() => { setSearch(''); setView('add'); }}
          disabled={false}
        >
          <Plus className="h-3.5 w-3.5" /> Adicionar
        </Button>
      </div>

      {/* Info about courses loaded */}
      {!loading && (
        <p className="text-[10px] text-muted-foreground">
          📚 {courses.length} curso(s) publicado(s) encontrado(s)
          {fetchError && <span className="text-destructive"> • {fetchError}</span>}
        </p>
      )}

      {config.slides.length === 0 ? (
        <div className="py-8 text-center border-2 border-dashed border-border/40 rounded-xl">
          <Sparkles className="h-10 w-10 text-muted-foreground/20 mx-auto mb-2" />
          <p className="text-xs font-medium text-muted-foreground">Nenhum slide configurado</p>
          <p className="text-[10px] text-muted-foreground mt-1">Adicione cursos para exibir no hero carousel</p>
          <Button size="sm" variant="outline" className="mt-3 gap-1.5" onClick={() => { setSearch(''); setView('add'); }}>
            <Plus className="h-3.5 w-3.5" /> Adicionar primeiro slide
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {config.slides.map((slide, index) => {
            const course = courses.find(c => c.id === slide.course_id);
            const displayTitle = slide.title_override || course?.title || 'Curso não encontrado';
            const displayDesc = slide.description_override || course?.description || '';

            return (
              <div
                key={slide.id}
                className={`group rounded-xl border transition-all overflow-hidden ${
                  slide.visible
                    ? 'border-border/40 hover:border-primary/40 hover:shadow-sm bg-card/50'
                    : 'border-border/20 opacity-60 bg-muted/10'
                }`}
              >
                {/* Top bar - clickable to edit */}
                <div
                  className="flex items-center gap-2 p-3 cursor-pointer hover:bg-muted/20 transition-colors"
                  onClick={() => { setEditingSlideId(slide.id); setView('edit'); onFocusSlide?.(slide.id); }}
                >
                  {/* Reorder */}
                  <div className="flex flex-col gap-0.5 flex-shrink-0">
                    <button onClick={e => { e.stopPropagation(); moveSlide(index, 'up'); }} disabled={index === 0}
                      className="p-0.5 hover:bg-muted rounded disabled:opacity-20"><ChevronUp className="h-3 w-3" /></button>
                    <button onClick={e => { e.stopPropagation(); moveSlide(index, 'down'); }} disabled={index === config.slides.length - 1}
                      className="p-0.5 hover:bg-muted rounded disabled:opacity-20"><ChevronDown className="h-3 w-3" /></button>
                  </div>

                  {/* Thumbnail */}
                  <div className="h-14 w-22 rounded-lg overflow-hidden flex-shrink-0 bg-muted/20 relative">
                    {course?.cover_url ? (
                      <img src={course.cover_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="h-5 w-5 text-muted-foreground/30" />
                      </div>
                    )}
                    <span className="absolute top-0.5 left-0.5 h-5 w-5 rounded bg-background/80 text-[9px] font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    {course?.preview_url && (
                      <div className="absolute bottom-0.5 right-0.5">
                        <Video className="h-3 w-3 text-green-400 drop-shadow" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium truncate">{displayTitle}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{displayDesc || 'Sem descrição'}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {course && <span className="text-[10px] text-muted-foreground">{slide.instructor_override || course.creator_name} • {slide.segment_override || getCatLabel(course.category)}</span>}
                      {(slide.is_new ?? false) && (
                        <Badge className="text-[7px] h-3.5 px-1 bg-green-500/20 text-green-500 border-0">NOVO</Badge>
                      )}
                      {slide.badge_text && (
                        <Badge className="text-[7px] h-3.5 px-1 bg-primary/20 text-primary border-0">{slide.badge_text}</Badge>
                      )}
                    </div>
                  </div>

                  {/* Edit icon */}
                  <div className="flex items-center gap-1 text-primary flex-shrink-0">
                    <Pencil className="h-3.5 w-3.5" />
                    <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>

                {/* Bottom bar with quick actions */}
                <div className="flex items-center justify-between px-3 py-1.5 border-t border-border/20 bg-muted/5">
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span>CTA: "{slide.cta_primary_text}" / "{slide.cta_secondary_text}"</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Switch
                      checked={slide.visible}
                      onCheckedChange={v => updateSlide(slide.id, { visible: v })}
                      onClick={e => e.stopPropagation()}
                      className="scale-75"
                    />
                    <button onClick={e => { e.stopPropagation(); removeSlide(slide.id); }}
                      className="h-6 w-6 rounded flex items-center justify-center hover:bg-destructive/10 transition-all">
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tip */}
      {config.slides.length > 0 && config.slides.length < 3 && (
        <div className="bg-amber-500/5 border border-amber-500/15 rounded-xl p-3">
          <p className="text-[11px] text-amber-400">
            💡 <strong>Dica:</strong> Recomendamos pelo menos 3 slides para um carrossel fluido. Você tem {config.slides.length}.
          </p>
        </div>
      )}
    </div>
  );
}
