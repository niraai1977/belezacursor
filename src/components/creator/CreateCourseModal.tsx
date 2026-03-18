import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Upload, X, Image as ImageIcon, Plus, Loader2, Video, GripVertical,
  Trash2, FileVideo, CheckCircle2, Pause, Play, Save,
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import * as tus from 'tus-js-client';

interface CreateCourseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface LessonFile {
  id: string;
  file: File;
  title: string;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  thumbnailFile: File | null;
  thumbnailPreview: string | null;
  durationSeconds: number;
}

const MAX_VIDEO_SIZE = 50 * 1024 * 1024 * 1024; // 50GB
const MAX_COVER_SIZE = 2 * 1024 * 1024 * 1024; // 2GB
const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];
const ACCEPTED_COVER_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime'];

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

export function CreateCourseModal({ open, onOpenChange }: CreateCourseModalProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [price, setPrice] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [objectives, setObjectives] = useState<string[]>([]);
  const [objectiveInput, setObjectiveInput] = useState('');
  const [requirements, setRequirements] = useState<string[]>([]);
  const [purchaseUrl, setPurchaseUrl] = useState('');
  const [requirementInput, setRequirementInput] = useState('');
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [lessons, setLessons] = useState<LessonFile[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [coverIsVideo, setCoverIsVideo] = useState(false);

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ACCEPTED_COVER_TYPES.includes(file.type)) { toast.error('Formato não suportado. Use imagem (PNG, JPG, WEBP) ou vídeo (MP4, WEBM, MOV).'); return; }
    if (file.size > MAX_COVER_SIZE) { toast.error('O arquivo deve ter no máximo 500MB.'); return; }
    setCoverFile(file);
    const isVideo = file.type.startsWith('video/');
    setCoverIsVideo(isVideo);
    if (isVideo) {
      setCoverPreview(URL.createObjectURL(file));
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => setCoverPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const removeCover = () => { setCoverPreview(null); setCoverFile(null); setCoverIsVideo(false); if (fileInputRef.current) fileInputRef.current.value = ''; };

  const extractVideoDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        const dur = Math.round(video.duration);
        URL.revokeObjectURL(video.src);
        resolve(dur);
      };
      video.onerror = () => { URL.revokeObjectURL(video.src); resolve(0); };
      video.src = URL.createObjectURL(file);
    });
  };

  const handleVideoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const newLessons: LessonFile[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!ACCEPTED_VIDEO_TYPES.includes(file.type)) { toast.error(`"${file.name}" não é um formato suportado.`); continue; }
      if (file.size > MAX_VIDEO_SIZE) { toast.error(`"${file.name}" excede 10 GB.`); continue; }
      const duration = await extractVideoDuration(file);
      newLessons.push({ id: crypto.randomUUID(), file, title: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '), progress: 0, status: 'pending', thumbnailFile: null, thumbnailPreview: null, durationSeconds: duration });
    }
    if (newLessons.length > 0) { setLessons((prev) => [...prev, ...newLessons]); toast.success(`${newLessons.length} aula(s) adicionada(s).`); }
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const updateLessonTitle = (id: string, newTitle: string) => setLessons((prev) => prev.map((l) => (l.id === id ? { ...l, title: newTitle } : l)));
  const removeLesson = (id: string) => setLessons((prev) => prev.filter((l) => l.id !== id));

  const handleLessonThumbnail = (lessonId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Selecione um arquivo de imagem.'); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error('A capa deve ter no máximo 10MB.'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setLessons((prev) => prev.map((l) => l.id === lessonId ? { ...l, thumbnailFile: file, thumbnailPreview: ev.target?.result as string } : l));
    };
    reader.readAsDataURL(file);
  };
  const moveLessonUp = (index: number) => { if (index === 0) return; setLessons((prev) => { const c = [...prev]; [c[index - 1], c[index]] = [c[index], c[index - 1]]; return c; }); };
  const moveLessonDown = (index: number) => { setLessons((prev) => { if (index >= prev.length - 1) return prev; const c = [...prev]; [c[index], c[index + 1]] = [c[index + 1], c[index]]; return c; }); };

  const addTag = () => { const t = tagInput.trim(); if (t && !tags.includes(t) && tags.length < 5) { setTags([...tags, t]); setTagInput(''); } };
  const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));
  const handleTagKeyDown = (e: React.KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } };

  const resetForm = () => { setTitle(''); setDescription(''); setCategory(''); setLevel(''); setPrice(''); setPurchaseUrl(''); setTags([]); setTagInput(''); setObjectives([]); setObjectiveInput(''); setRequirements([]); setRequirementInput(''); setCoverPreview(null); setCoverFile(null); setCoverIsVideo(false); setLessons([]); };

  const handleSubmit = async (targetStatus: 'draft' | 'review' = 'draft') => {
    if (!user) { toast.error('Você precisa estar logado.'); return; }
    if (!title.trim()) { toast.error('O título é obrigatório.'); return; }
    if (!category) { toast.error('Selecione uma categoria.'); return; }
    if (!level) { toast.error('Selecione o nível.'); return; }
    // Check thumbnails
    const missingThumbs = lessons.filter((l) => !l.thumbnailFile);
    if (lessons.length > 0 && missingThumbs.length > 0) {
      toast.error(`${missingThumbs.length} aula(s) sem capa. Adicione uma capa para cada aula.`);
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Upload cover image if present
      let coverUrl: string | null = null;
      if (coverFile) {
        const ext = coverFile.name.split('.').pop();
        const path = `${user.id}/covers/${crypto.randomUUID()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from('course-assets').upload(path, coverFile);
        if (uploadErr) throw new Error(`Erro no upload da capa: ${uploadErr.message}`);
        const { data: urlData } = supabase.storage.from('course-assets').getPublicUrl(path);
        coverUrl = urlData.publicUrl;
      }

      // 2. Create course in database
      const { data: course, error: courseErr } = await supabase.from('courses').insert({
        creator_id: user.id,
        title: title.trim(),
        description: description.trim() || null,
        category,
        level,
        price: price ? parseFloat(price) : 0,
        tags,
        cover_url: coverUrl,
        status: targetStatus,
        objectives: objectives.length > 0 ? objectives : [],
        requirements: requirements.length > 0 ? requirements : [],
        purchase_url: purchaseUrl.trim() || null,
      } as any).select().single();

      if (courseErr) throw new Error(`Erro ao criar curso: ${courseErr.message}`);

      // 3. Upload video lessons using TUS resumable protocol
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      for (let i = 0; i < lessons.length; i++) {
        const lesson = lessons[i];
        setLessons((prev) => prev.map((l, idx) => (idx === i ? { ...l, status: 'uploading' } : l)));

        const videoExt = lesson.file.name.split('.').pop();
        const videoPath = `${user.id}/videos/${course.id}/${crypto.randomUUID()}.${videoExt}`;

        try {
          // Use TUS resumable upload for large videos
          await new Promise<void>((resolve, reject) => {
            const tusUpload = new tus.Upload(lesson.file, {
              endpoint: `${SUPABASE_URL}/storage/v1/upload/resumable`,
              retryDelays: [0, 1000, 3000, 5000, 10000],
              headers: {
                authorization: `Bearer ${token}`,
                apikey: SUPABASE_ANON_KEY,
              },
              uploadDataDuringCreation: true,
              removeFingerprintOnSuccess: true,
              metadata: {
                bucketName: 'course-assets',
                objectName: videoPath,
                contentType: lesson.file.type,
                cacheControl: '3600',
              },
              chunkSize: 6 * 1024 * 1024, // 6MB chunks
              onError: (error) => {
                setLessons((prev) => prev.map((l, idx) => (idx === i ? { ...l, status: 'error', progress: 0 } : l)));
                toast.error(`Erro no upload de "${lesson.title}": ${error.message}`);
                reject(error);
              },
              onProgress: (bytesUploaded, bytesTotal) => {
                const pct = Math.round((bytesUploaded / bytesTotal) * 100);
                setLessons((prev) => prev.map((l, idx) => (idx === i ? { ...l, progress: pct } : l)));
              },
              onSuccess: () => resolve(),
            });

            tusUpload.findPreviousUploads().then((prev) => {
              if (prev.length > 0) tusUpload.resumeFromPreviousUpload(prev[0]);
              tusUpload.start();
            });
          });
        } catch {
          continue; // Skip failed lesson, already handled in onError
        }

        const { data: videoUrlData } = supabase.storage.from('course-assets').getPublicUrl(videoPath);

        // Upload lesson thumbnail if present
        let thumbnailUrl: string | null = null;
        if (lesson.thumbnailFile) {
          const thumbExt = lesson.thumbnailFile.name.split('.').pop();
          const thumbPath = `${user.id}/thumbnails/${course.id}/${crypto.randomUUID()}.${thumbExt}`;
          const { error: thumbErr } = await supabase.storage.from('course-assets').upload(thumbPath, lesson.thumbnailFile);
          if (!thumbErr) {
            const { data: thumbUrlData } = supabase.storage.from('course-assets').getPublicUrl(thumbPath);
            thumbnailUrl = thumbUrlData.publicUrl;
          }
        }

        // Save lesson to database
        await supabase.from('lessons').insert({
          course_id: course.id,
          title: lesson.title || `Aula ${i + 1}`,
          video_url: videoUrlData.publicUrl,
          video_size: lesson.file.size,
          video_filename: lesson.file.name,
          sort_order: i,
          status: 'ready',
          thumbnail_url: thumbnailUrl,
          duration_seconds: lesson.durationSeconds || 0,
        } as any);

        setLessons((prev) => prev.map((l, idx) => (idx === i ? { ...l, status: 'done', progress: 100 } : l)));
      }

      toast.success(targetStatus === 'draft' ? `Curso "${title}" salvo como rascunho!` : `Curso "${title}" enviado para aprovação!`);
      resetForm();
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.message || 'Erro ao criar curso.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalSize = lessons.reduce((acc, l) => acc + l.file.size, 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[680px] max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl">Criar Novo Curso</DialogTitle>
          <DialogDescription>Preencha as informações e adicione suas videoaulas.</DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* Cover */}
          <div className="space-y-2">
            <Label>Capa do Curso</Label>
            <div className="relative rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer overflow-hidden" onClick={() => !coverPreview && fileInputRef.current?.click()}>
              {coverPreview ? (
                <div className="relative aspect-video">
                  {coverIsVideo ? (
                    <video src={coverPreview} className="w-full h-full object-cover" muted autoPlay loop playsInline />
                  ) : (
                    <img src={coverPreview} alt="Capa" className="w-full h-full object-cover" />
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>Trocar</Button>
                    <Button size="sm" variant="destructive" onClick={(e) => { e.stopPropagation(); removeCover(); }}><X className="h-4 w-4" /></Button>
                  </div>
                </div>
              ) : (
                <div className="aspect-video flex flex-col items-center justify-center gap-2 text-muted-foreground">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center"><ImageIcon className="h-6 w-6 text-primary" /></div>
                  <p className="text-sm font-medium">Clique para enviar a capa</p>
                  <p className="text-xs">Imagem ou Vídeo até 500MB • Recomendado 1280×720</p>
                </div>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime" className="hidden" onChange={handleCoverUpload} />
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="course-title">Título do Curso *</Label>
            <Input id="course-title" placeholder="Ex: Técnicas Avançadas de Coloração" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} />
            <p className="text-xs text-muted-foreground text-right">{title.length}/100</p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="course-desc">Descrição</Label>
            <Textarea id="course-desc" placeholder="Descreva o que os alunos aprenderão..." value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={500} />
            <p className="text-xs text-muted-foreground text-right">{description.length}/500</p>
          </div>

          {/* Category & Level */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Categoria *</Label>
              <Select value={category.startsWith('outros:') ? 'outros' : category} onValueChange={(v) => { if (v === 'outros') { setCategory('outros:'); } else { setCategory(v); } }}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent className="max-h-[280px]">
                  <SelectItem value="coloracao">Coloração</SelectItem>
                  <SelectItem value="cortes">Cortes</SelectItem>
                  <SelectItem value="penteados">Penteados</SelectItem>
                  <SelectItem value="tratamentos">Tratamentos</SelectItem>
                  <SelectItem value="maquiagem">Maquiagem</SelectItem>
                  <SelectItem value="unhas">Unhas</SelectItem>
                  <SelectItem value="skincare">Skincare</SelectItem>
                  <SelectItem value="barbearia">Barbearia</SelectItem>
                  <SelectItem value="extensoes">Extensões</SelectItem>
                  <SelectItem value="quimica-capilar">Química Capilar</SelectItem>
                  <SelectItem value="visagismo">Visagismo</SelectItem>
                  <SelectItem value="design-sobrancelhas">Design de Sobrancelhas</SelectItem>
                  <SelectItem value="cilios">Cílios</SelectItem>
                  <SelectItem value="depilacao">Depilação</SelectItem>
                  <SelectItem value="estetica-corporal">Estética Corporal</SelectItem>
                  <SelectItem value="micropigmentacao">Micropigmentação</SelectItem>
                  <SelectItem value="tricologia">Tricologia</SelectItem>
                  <SelectItem value="gestao-salao">Gestão de Salão</SelectItem>
                  <SelectItem value="marketing">Marketing para Profissionais</SelectItem>
                  <SelectItem value="fotografia-beauty">Fotografia Beauty</SelectItem>
                  <SelectItem value="outros">Outros</SelectItem>
                </SelectContent>
              </Select>
              {category.startsWith('outros:') && (
                <Input
                  placeholder="Digite sua categoria personalizada"
                  value={category.replace('outros:', '')}
                  onChange={(e) => setCategory(`outros:${e.target.value}`)}
                  className="mt-2"
                />
              )}
            </div>
            <div className="space-y-2">
              <Label>Nível *</Label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="iniciante">Iniciante</SelectItem>
                  <SelectItem value="intermediario">Intermediário</SelectItem>
                  <SelectItem value="avancado">Avançado</SelectItem>
                  <SelectItem value="todos">Todos os Níveis</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Price */}
          <div className="space-y-2">
            <Label htmlFor="course-price">Preço (R$)</Label>
            <Input id="course-price" type="number" placeholder="0,00 para gratuito" value={price} onChange={(e) => setPrice(e.target.value)} min="0" step="0.01" />
          </div>

          {/* Purchase URL */}
          <div className="space-y-2">
            <Label htmlFor="course-purchase-url">Link de Compra (opcional)</Label>
            <Input id="course-purchase-url" type="url" placeholder="https://exemplo.com/comprar" value={purchaseUrl} onChange={(e) => setPurchaseUrl(e.target.value)} />
            <p className="text-xs text-muted-foreground">Cole o link externo para compra do curso (Hotmart, Eduzz, etc.)</p>
          </div>

          {/* Objectives */}
          <div className="space-y-2">
            <Label>🎯 Objetivos do Curso (o que o aluno vai aprender)</Label>
            <div className="flex gap-2">
              <Input placeholder="Ex: Dominar técnicas de coloração" value={objectiveInput} onChange={(e) => setObjectiveInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const t = objectiveInput.trim(); if (t && objectives.length < 10) { setObjectives([...objectives, t]); setObjectiveInput(''); } } }} disabled={objectives.length >= 10} />
              <Button type="button" variant="outline" size="icon" onClick={() => { const t = objectiveInput.trim(); if (t && objectives.length < 10) { setObjectives([...objectives, t]); setObjectiveInput(''); } }} disabled={objectives.length >= 10}><Plus className="h-4 w-4" /></Button>
            </div>
            {objectives.length > 0 && (
              <div className="space-y-1.5 mt-2">
                {objectives.map((obj, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-muted/30 border border-border/50">
                    <span className="text-xs text-primary font-bold">✓</span>
                    <span className="text-sm flex-1">{obj}</span>
                    <button onClick={() => setObjectives(objectives.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive"><X className="h-3 w-3" /></button>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground">{objectives.length}/10 objetivos</p>
          </div>

          {/* Requirements */}
          <div className="space-y-2">
            <Label>📋 Pré-requisitos</Label>
            <div className="flex gap-2">
              <Input placeholder="Ex: Conhecimento básico em colorimetria" value={requirementInput} onChange={(e) => setRequirementInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const t = requirementInput.trim(); if (t && requirements.length < 10) { setRequirements([...requirements, t]); setRequirementInput(''); } } }} disabled={requirements.length >= 10} />
              <Button type="button" variant="outline" size="icon" onClick={() => { const t = requirementInput.trim(); if (t && requirements.length < 10) { setRequirements([...requirements, t]); setRequirementInput(''); } }} disabled={requirements.length >= 10}><Plus className="h-4 w-4" /></Button>
            </div>
            {requirements.length > 0 && (
              <div className="space-y-1.5 mt-2">
                {requirements.map((req, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-muted/30 border border-border/50">
                    <span className="text-xs text-muted-foreground font-bold">•</span>
                    <span className="text-sm flex-1">{req}</span>
                    <button onClick={() => setRequirements(requirements.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive"><X className="h-3 w-3" /></button>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground">{requirements.length}/10 pré-requisitos</p>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label>Tags (até 5)</Label>
            <div className="flex gap-2">
              <Input placeholder="Digite e pressione Enter" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={handleTagKeyDown} disabled={tags.length >= 5} />
              <Button type="button" variant="outline" size="icon" onClick={addTag} disabled={tags.length >= 5}><Plus className="h-4 w-4" /></Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1 pr-1">{tag}<button onClick={() => removeTag(tag)} className="ml-1 hover:text-destructive"><X className="h-3 w-3" /></button></Badge>
                ))}
              </div>
            )}
          </div>

          {/* Video Lessons */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold flex items-center gap-2"><Video className="h-4 w-4 text-primary" />Videoaulas</Label>
              {lessons.length > 0 && <span className="text-xs text-muted-foreground">{lessons.length} aula(s) • {formatFileSize(totalSize)}</span>}
            </div>
            <div className="rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer p-6" onClick={() => videoInputRef.current?.click()}>
              <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center"><FileVideo className="h-6 w-6 text-primary" /></div>
                <p className="text-sm font-medium">Clique para adicionar videoaulas</p>
                <p className="text-xs text-center">MP4, WEBM, MOV ou MKV • Até 10 GB por aula</p>
              </div>
            </div>
            <input ref={videoInputRef} type="file" accept="video/mp4,video/webm,video/quicktime,video/x-msvideo,video/x-matroska" className="hidden" multiple onChange={handleVideoSelect} />

            <AnimatePresence>
              {lessons.map((lesson, index) => (
                <motion.div key={lesson.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/30 border border-border/50">
                    <div className="flex flex-col gap-0.5">
                      <button onClick={() => moveLessonUp(index)} disabled={index === 0 || isSubmitting} className="text-muted-foreground hover:text-foreground disabled:opacity-30"><GripVertical className="h-3 w-3" /></button>
                      <button onClick={() => moveLessonDown(index)} disabled={index === lessons.length - 1 || isSubmitting} className="text-muted-foreground hover:text-foreground disabled:opacity-30"><GripVertical className="h-3 w-3" /></button>
                    </div>
                    <div className="flex flex-col items-center flex-shrink-0">
                      <div className="relative w-12 h-[85px] rounded-lg bg-muted/50 border-2 border-dashed border-border/70 overflow-hidden cursor-pointer group hover:border-primary/50 transition-colors" onClick={(e) => { e.stopPropagation(); const input = document.createElement('input'); input.type = 'file'; input.accept = 'image/*'; input.onchange = (ev) => handleLessonThumbnail(lesson.id, ev as any); input.click(); }}>
                        {lesson.thumbnailPreview ? (
                          <img src={lesson.thumbnailPreview} alt="Capa" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-0.5">
                            <ImageIcon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                          </div>
                        )}
                        {lesson.thumbnailPreview && (
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <ImageIcon className="h-4 w-4 text-white" />
                          </div>
                        )}
                      </div>
                      <span className="text-[9px] text-muted-foreground mt-0.5 font-medium">Capa</span>
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <Input value={lesson.title} onChange={(e) => updateLessonTitle(lesson.id, e.target.value)} placeholder={`Aula ${index + 1}`} className="h-7 text-sm bg-transparent border-none shadow-none px-1 focus-visible:ring-1" disabled={isSubmitting} />
                      <div className="flex items-center gap-2 text-xs text-muted-foreground px-1">
                        <span>{lesson.file.name}</span><span>•</span><span>{formatFileSize(lesson.file.size)}</span>
                        {!lesson.thumbnailPreview && <span className="text-amber-500">• Sem capa</span>}
                      </div>
                      {lesson.status === 'uploading' && <Progress value={lesson.progress} className="h-1.5" />}
                    </div>
                    {lesson.status === 'uploading' && <Badge variant="secondary" className="text-xs gap-1 flex-shrink-0"><Loader2 className="h-3 w-3 animate-spin" />{lesson.progress}%</Badge>}
                    {lesson.status === 'done' && <Badge variant="secondary" className="text-xs text-green-500 border-green-500/30 flex-shrink-0">Enviado</Badge>}
                    {lesson.status === 'error' && <Badge variant="secondary" className="text-xs text-red-500 border-red-500/30 flex-shrink-0">Erro</Badge>}
                    <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0 text-muted-foreground hover:text-destructive" onClick={() => removeLesson(lesson.id)} disabled={isSubmitting}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={() => { resetForm(); onOpenChange(false); }} disabled={isSubmitting}>Cancelar</Button>
          <Button variant="secondary" onClick={() => handleSubmit('draft')} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isSubmitting ? 'Salvando...' : 'Salvar Curso'}
          </Button>
          <Button onClick={() => handleSubmit('review')} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {isSubmitting ? 'Enviando...' : 'Enviar p/ Aprovação'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
