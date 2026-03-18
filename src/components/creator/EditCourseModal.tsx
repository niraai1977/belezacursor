import { useState, useEffect, useRef } from 'react';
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
  Trash2, FileVideo, CheckCircle2, Save, Layers, FolderPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface EditCourseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTab?: 'info' | 'lessons' | 'modules';
  course: {
    id: string;
    title: string;
    description: string | null;
    category: string;
    level: string;
    price: number;
    cover_url: string | null;
    preview_url?: string | null;
    status: string;
  } | null;
}

interface ExistingLesson {
  id: string;
  title: string;
  video_url: string | null;
  video_filename: string | null;
  video_size: number | null;
  sort_order: number;
  status: string;
  thumbnail_url: string | null;
  module_id: string | null;
}

interface CourseModule {
  id: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  sort_order: number;
}

interface NewLessonFile {
  id: string;
  file: File;
  title: string;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  thumbnailFile: File | null;
  thumbnailPreview: string | null;
  durationSeconds: number;
  module_id: string | null;
}

const MAX_VIDEO_SIZE = 1 * 1024 * 1024 * 1024; // 1 GB
const MAX_DURATION_SECONDS = 900; // 15 minutes
const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

const categoryOptions = [
  { value: 'coloracao', label: 'Coloração' },
  { value: 'cortes', label: 'Cortes' },
  { value: 'penteados', label: 'Penteados' },
  { value: 'tratamentos', label: 'Tratamentos' },
  { value: 'maquiagem', label: 'Maquiagem' },
  { value: 'unhas', label: 'Unhas' },
  { value: 'skincare', label: 'Skincare' },
  { value: 'barbearia', label: 'Barbearia' },
  { value: 'extensoes', label: 'Extensões' },
  { value: 'quimica-capilar', label: 'Química Capilar' },
  { value: 'visagismo', label: 'Visagismo' },
  { value: 'design-sobrancelhas', label: 'Design de Sobrancelhas' },
  { value: 'cilios', label: 'Cílios' },
  { value: 'depilacao', label: 'Depilação' },
  { value: 'estetica-corporal', label: 'Estética Corporal' },
  { value: 'micropigmentacao', label: 'Micropigmentação' },
  { value: 'tricologia', label: 'Tricologia' },
  { value: 'gestao-salao', label: 'Gestão de Salão' },
  { value: 'marketing', label: 'Marketing para Profissionais' },
  { value: 'fotografia-beauty', label: 'Fotografia Beauty' },
  { value: 'outros', label: 'Outros' },
];

export function EditCourseModal({ open, onOpenChange, course, initialTab = 'info' }: EditCourseModalProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [price, setPrice] = useState('');
  const [objectives, setObjectives] = useState<string[]>([]);
  const [objectiveInput, setObjectiveInput] = useState('');
  const [requirements, setRequirements] = useState<string[]>([]);
  const [purchaseUrl, setPurchaseUrl] = useState('');
  const [requirementInput, setRequirementInput] = useState('');
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [previewVideoFile, setPreviewVideoFile] = useState<File | null>(null);
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string | null>(null);
  const [uploadingPreview, setUploadingPreview] = useState(false);
  const [existingLessons, setExistingLessons] = useState<ExistingLesson[]>([]);
  const [newLessons, setNewLessons] = useState<NewLessonFile[]>([]);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [lessonsLoading, setLessonsLoading] = useState(false);
  const [modulesLoading, setModulesLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'lessons' | 'modules'>('info');
  // Module creation inline
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newModuleDesc, setNewModuleDesc] = useState('');
  const [newModuleCoverFile, setNewModuleCoverFile] = useState<File | null>(null);
  const [newModuleCoverPreview, setNewModuleCoverPreview] = useState<string | null>(null);
  const [creatingModule, setCreatingModule] = useState(false);
  const [showModuleForm, setShowModuleForm] = useState(false);
  // Edit module
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [editModuleTitle, setEditModuleTitle] = useState('');
  const [editModuleDesc, setEditModuleDesc] = useState('');
  const [instructorName, setInstructorName] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const moduleCoverInputRef = useRef<HTMLInputElement>(null);
  const previewVideoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && course) {
      setTitle(course.title);
      setDescription(course.description || '');
      setCategory(course.category);
      setLevel(course.level);
      setPrice(course.price > 0 ? String(course.price) : '');
      setCoverPreview(course.cover_url);
      setCoverFile(null);
      setPreviewVideoFile(null);
      setPreviewVideoUrl(course.preview_url || null);
      setNewLessons([]);
      setActiveTab(initialTab);
      setShowModuleForm(false);
      setEditingModuleId(null);
      fetchLessons(course.id);
      fetchModules(course.id);
      // Fetch objectives, requirements, purchase_url
      supabase.from('courses').select('objectives, requirements, purchase_url').eq('id', course.id).maybeSingle()
        .then(({ data }) => {
          setObjectives((data as any)?.objectives || []);
          setRequirements((data as any)?.requirements || []);
          setPurchaseUrl((data as any)?.purchase_url || '');
        });
      // Fetch instructor name from creator_profiles
      supabase.from('creator_profiles').select('full_name').eq('user_id', user!.id).maybeSingle()
        .then(({ data }) => {
          setInstructorName((data as any)?.full_name || '');
        });
    }
  }, [open, course, initialTab]);

  const fetchLessons = async (courseId: string) => {
    setLessonsLoading(true);
    const { data } = await supabase
      .from('lessons')
      .select('id, title, video_url, video_filename, video_size, sort_order, status, thumbnail_url, module_id')
      .eq('course_id', courseId)
      .order('sort_order', { ascending: true });
    setExistingLessons((data as any) || []);
    setLessonsLoading(false);
  };

  const fetchModules = async (courseId: string) => {
    setModulesLoading(true);
    const { data } = await supabase
      .from('course_modules')
      .select('id, title, description, cover_url, sort_order')
      .eq('course_id', courseId)
      .order('sort_order', { ascending: true });
    setModules((data as any) || []);
    setModulesLoading(false);
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Selecione um arquivo de imagem.'); return; }
    if (file.size > 200 * 1024 * 1024) { toast.error('A imagem deve ter no máximo 200MB.'); return; }
    setCoverFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setCoverPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const removeCover = () => {
    setCoverPreview(null);
    setCoverFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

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

  // Selected module for adding lessons to
  const [addToModuleId, setAddToModuleId] = useState<string | null>(null);

  const handleVideoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const added: NewLessonFile[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!ACCEPTED_VIDEO_TYPES.includes(file.type)) { toast.error(`"${file.name}" não é um formato suportado.`); continue; }
      if (file.size > MAX_VIDEO_SIZE) { toast.error(`"${file.name}" excede 1 GB.`); continue; }
      const duration = await extractVideoDuration(file);
      if (duration > MAX_DURATION_SECONDS) { toast.error(`"${file.name}" excede 15 minutos (${Math.round(duration / 60)} min).`); continue; }
      added.push({ id: crypto.randomUUID(), file, title: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '), progress: 0, status: 'pending', thumbnailFile: null, thumbnailPreview: null, durationSeconds: duration, module_id: addToModuleId });
    }
    if (added.length > 0) { setNewLessons((prev) => [...prev, ...added]); toast.success(`${added.length} aula(s) adicionada(s).`); }
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const removeExistingLesson = async (lessonId: string) => {
    const { error } = await supabase.from('lessons').delete().eq('id', lessonId);
    if (error) { toast.error('Erro ao remover aula.'); return; }
    setExistingLessons((prev) => prev.filter((l) => l.id !== lessonId));
    toast.success('Aula removida.');
  };

  const removeNewLesson = (id: string) => setNewLessons((prev) => prev.filter((l) => l.id !== id));

  const handleNewLessonThumbnail = (lessonId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Selecione um arquivo de imagem.'); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error('A capa deve ter no máximo 10MB.'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setNewLessons((prev) => prev.map((l) => l.id === lessonId ? { ...l, thumbnailFile: file, thumbnailPreview: ev.target?.result as string } : l));
    };
    reader.readAsDataURL(file);
  };

  const handleExistingLessonThumbnail = async (lessonId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user || !course) return;
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Selecione um arquivo de imagem.'); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error('A capa deve ter no máximo 10MB.'); return; }
    const ext = file.name.split('.').pop();
    const path = `${user.id}/thumbnails/${course.id}/${crypto.randomUUID()}.${ext}`;
    const { error: uploadErr } = await supabase.storage.from('course-assets').upload(path, file);
    if (uploadErr) { toast.error('Erro ao enviar capa.'); return; }
    const { data: urlData } = supabase.storage.from('course-assets').getPublicUrl(path);
    await supabase.from('lessons').update({ thumbnail_url: urlData.publicUrl } as any).eq('id', lessonId);
    setExistingLessons((prev) => prev.map((l) => l.id === lessonId ? { ...l, thumbnail_url: urlData.publicUrl } : l));
    toast.success('Capa da aula atualizada!');
  };

  // Module CRUD
  const handleModuleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Selecione uma imagem.'); return; }
    if (file.size > 50 * 1024 * 1024) { toast.error('A capa deve ter no máximo 50MB.'); return; }
    setNewModuleCoverFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setNewModuleCoverPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleCreateModule = async () => {
    if (!user || !course) { console.error('[Module] No user or course', { user: !!user, course: !!course }); return; }
    if (!newModuleTitle.trim()) { toast.error('O título do módulo é obrigatório.'); return; }
    if (!newModuleCoverFile) { toast.error('A capa do módulo é obrigatória. Dimensão recomendada: 1280×720 px.'); return; }
    setCreatingModule(true);
    try {
      // Upload cover
      const ext = newModuleCoverFile.name.split('.').pop();
      const path = `${user.id}/modules/${course.id}/${crypto.randomUUID()}.${ext}`;
      console.log('[Module] Uploading cover to:', path);
      const { error: upErr, data: upData } = await supabase.storage.from('course-assets').upload(path, newModuleCoverFile);
      if (upErr) { console.error('[Module] Storage upload error:', upErr); throw new Error(`Erro no upload da capa: ${upErr.message}`); }
      console.log('[Module] Upload OK:', upData);
      const { data: urlData } = supabase.storage.from('course-assets').getPublicUrl(path);

      console.log('[Module] Inserting module for course:', course.id);
      const { error, data: moduleData } = await supabase.from('course_modules').insert({
        course_id: course.id,
        title: newModuleTitle.trim(),
        description: newModuleDesc.trim() || null,
        cover_url: urlData.publicUrl,
        sort_order: modules.length,
      } as any).select();
      if (error) { console.error('[Module] Insert error:', error); throw new Error(`Erro ao salvar módulo: ${error.message}`); }
      console.log('[Module] Created successfully:', moduleData);

      toast.success('Módulo criado com sucesso!');
      setNewModuleTitle('');
      setNewModuleDesc('');
      setNewModuleCoverFile(null);
      setNewModuleCoverPreview(null);
      setShowModuleForm(false);
      fetchModules(course.id);
    } catch (err: any) {
      console.error('[Module] Creation failed:', err);
      toast.error(`Erro ao criar módulo: ${err.message}`);
    } finally {
      setCreatingModule(false);
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    // Unlink lessons first
    await supabase.from('lessons').update({ module_id: null } as any).eq('module_id', moduleId);
    const { error } = await supabase.from('course_modules').delete().eq('id', moduleId);
    if (error) { toast.error('Erro ao excluir módulo.'); return; }
    setModules((prev) => prev.filter((m) => m.id !== moduleId));
    setExistingLessons((prev) => prev.map((l) => l.module_id === moduleId ? { ...l, module_id: null } : l));
    toast.success('Módulo excluído.');
  };

  const handleUpdateModuleCover = async (moduleId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user || !course) return;
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Selecione uma imagem.'); return; }
    const ext = file.name.split('.').pop();
    const path = `${user.id}/modules/${course.id}/${crypto.randomUUID()}.${ext}`;
    const { error: upErr } = await supabase.storage.from('course-assets').upload(path, file);
    if (upErr) { toast.error('Erro no upload.'); return; }
    const { data: urlData } = supabase.storage.from('course-assets').getPublicUrl(path);
    await supabase.from('course_modules').update({ cover_url: urlData.publicUrl } as any).eq('id', moduleId);
    setModules((prev) => prev.map((m) => m.id === moduleId ? { ...m, cover_url: urlData.publicUrl } : m));
    toast.success('Capa do módulo atualizada!');
  };

  const handleSaveModuleEdit = async (moduleId: string) => {
    if (!editModuleTitle.trim()) { toast.error('Título é obrigatório.'); return; }
    const { error } = await supabase.from('course_modules').update({
      title: editModuleTitle.trim(),
      description: editModuleDesc.trim() || null,
    } as any).eq('id', moduleId);
    if (error) { toast.error('Erro ao atualizar.'); return; }
    setModules((prev) => prev.map((m) => m.id === moduleId ? { ...m, title: editModuleTitle.trim(), description: editModuleDesc.trim() || null } : m));
    setEditingModuleId(null);
    toast.success('Módulo atualizado!');
  };

  const handleAssignLessonToModule = async (lessonId: string, moduleId: string | null) => {
    await supabase.from('lessons').update({ module_id: moduleId } as any).eq('id', lessonId);
    setExistingLessons((prev) => prev.map((l) => l.id === lessonId ? { ...l, module_id: moduleId } : l));
  };

  const handleSubmit = async (targetStatus?: 'draft' | 'review') => {
    if (!user || !course) return;
    if (!title.trim()) { toast.error('O título é obrigatório.'); return; }
    if (!category) { toast.error('Selecione uma categoria.'); return; }
    if (!level) { toast.error('Selecione o nível.'); return; }

      const existingMissing = existingLessons.filter((l) => !l.thumbnail_url);
      const newMissing = newLessons.filter((l) => !l.thumbnailFile);

      // Só bloqueia o salvamento quando há novas aulas sem capa (upload atual)
      if (newMissing.length > 0) {
        toast.error(`${newMissing.length} nova(s) aula(s) sem capa. Cada nova aula precisa de uma capa antes de salvar.`);
        return;
      }

      // Aulas antigas sem capa não devem impedir atualização de prévia/informações
      if (existingMissing.length > 0) {
        toast.warning(`Existem ${existingMissing.length} aula(s) antiga(s) sem capa. A prévia e os dados do curso serão salvos normalmente.`);
      }

    setIsSubmitting(true);
    console.log('[EditCourse] Starting save...', { courseId: course.id, newLessonsCount: newLessons.length });
    try {
      let coverUrl = course.cover_url;
      if (coverFile) {
        const ext = coverFile.name.split('.').pop();
        const path = `${user.id}/covers/${crypto.randomUUID()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from('course-assets').upload(path, coverFile);
        if (uploadErr) throw new Error(`Erro no upload da capa: ${uploadErr.message}`);
        const { data: urlData } = supabase.storage.from('course-assets').getPublicUrl(path);
        coverUrl = urlData.publicUrl;
      } else if (!coverPreview) {
        coverUrl = null;
      }

      // Upload preview video if changed
      let finalPreviewUrl = previewVideoUrl;
      if (previewVideoFile) {
        const pvExt = previewVideoFile.name.split('.').pop();
        const pvPath = `${user.id}/previews/${course.id}/${crypto.randomUUID()}.${pvExt}`;
        const { error: pvErr } = await supabase.storage.from('course-assets').upload(pvPath, previewVideoFile);
        if (pvErr) throw new Error(`Erro no upload da prévia: ${pvErr.message}`);
        const { data: pvUrlData } = supabase.storage.from('course-assets').getPublicUrl(pvPath);
        finalPreviewUrl = pvUrlData.publicUrl;
      }

      console.log('[EditCourse] Updating course metadata...');
      const updatePayload: any = {
        title: title.trim(),
        description: description.trim() || null,
        category,
        level,
        price: price ? parseFloat(price) : 0,
        cover_url: coverUrl,
        preview_url: finalPreviewUrl,
        objectives: objectives.length > 0 ? objectives : [],
        requirements: requirements.length > 0 ? requirements : [],
        purchase_url: purchaseUrl.trim() || null,
      };
      if (targetStatus) updatePayload.status = targetStatus;
      const { error: courseErr } = await supabase.from('courses').update(updatePayload).eq('id', course.id);

      if (courseErr) { console.error('[EditCourse] Update error:', courseErr); throw new Error(`Erro ao atualizar curso: ${courseErr.message}`); }
      console.log('[EditCourse] Course metadata saved successfully');

      // Save instructor name to creator_profiles
      if (instructorName.trim()) {
        const { data: existing } = await supabase.from('creator_profiles').select('id').eq('user_id', user.id).maybeSingle();
        if (existing) {
          await supabase.from('creator_profiles').update({ full_name: instructorName.trim() } as any).eq('user_id', user.id);
        } else {
          await supabase.from('creator_profiles').insert({ user_id: user.id, full_name: instructorName.trim() } as any);
        }
      }

      const startOrder = existingLessons.length;
      for (let i = 0; i < newLessons.length; i++) {
        const lesson = newLessons[i];
        setNewLessons((prev) => prev.map((l, idx) => (idx === i ? { ...l, status: 'uploading' } : l)));

        const videoExt = lesson.file.name.split('.').pop();
        const videoPath = `${user.id}/videos/${course.id}/${crypto.randomUUID()}.${videoExt}`;

        const progressInterval = setInterval(() => {
          setNewLessons((prev) => prev.map((l, idx) => (idx === i && l.progress < 90 ? { ...l, progress: l.progress + 10 } : l)));
        }, 500);

        const { error: videoErr } = await supabase.storage.from('course-assets').upload(videoPath, lesson.file);
        clearInterval(progressInterval);

        if (videoErr) {
          setNewLessons((prev) => prev.map((l, idx) => (idx === i ? { ...l, status: 'error', progress: 0 } : l)));
          toast.error(`Erro no upload de "${lesson.title}": ${videoErr.message}`);
          continue;
        }

        const { data: videoUrlData } = supabase.storage.from('course-assets').getPublicUrl(videoPath);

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

        console.log('[EditCourse] Inserting lesson:', lesson.title);
        const { error: lessonErr } = await supabase.from('lessons').insert({
          course_id: course.id,
          title: lesson.title || `Aula ${startOrder + i + 1}`,
          video_url: videoUrlData.publicUrl,
          video_size: lesson.file.size,
          video_filename: lesson.file.name,
          sort_order: startOrder + i,
          status: 'ready',
          thumbnail_url: thumbnailUrl,
          duration_seconds: lesson.durationSeconds || 0,
          module_id: lesson.module_id,
        } as any);
        if (lessonErr) { console.error('[EditCourse] Lesson insert error:', lessonErr); toast.error(`Erro ao salvar aula "${lesson.title}": ${lessonErr.message}`); }
        else { console.log('[EditCourse] Lesson saved successfully'); }

        setNewLessons((prev) => prev.map((l, idx) => (idx === i ? { ...l, status: 'done', progress: 100 } : l)));
      }

      toast.success(`Curso "${title}" atualizado!`);
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.message || 'Erro ao salvar.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!course) return null;

  const getLessonsForModule = (moduleId: string | null) => existingLessons.filter((l) => l.module_id === moduleId);
  const getNewLessonsForModule = (moduleId: string | null) => newLessons.filter((l) => l.module_id === moduleId);

  const renderLessonItem = (lesson: ExistingLesson) => (
    <div key={lesson.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50">
      <div className="flex flex-col items-center flex-shrink-0">
        <div className="relative w-12 h-[85px] rounded-lg bg-muted/50 border-2 border-dashed border-border/70 overflow-hidden cursor-pointer group hover:border-primary/50 transition-colors" onClick={() => { const input = document.createElement('input'); input.type = 'file'; input.accept = 'image/*'; input.onchange = (ev) => handleExistingLessonThumbnail(lesson.id, ev as any); input.click(); }}>
          {lesson.thumbnail_url ? (
            <img src={lesson.thumbnail_url} alt="Capa" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-0.5">
              <ImageIcon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
          )}
          {lesson.thumbnail_url && (
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <ImageIcon className="h-4 w-4 text-white" />
            </div>
          )}
        </div>
        <span className="text-[9px] text-muted-foreground mt-0.5 font-medium">Capa</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{lesson.title}</p>
        <p className="text-xs text-muted-foreground">
          {lesson.video_filename || 'Vídeo'}
          {lesson.video_size ? ` • ${formatFileSize(lesson.video_size)}` : ''}
          {!lesson.thumbnail_url && <span className="text-amber-500"> • Sem capa</span>}
        </p>
      </div>
      {/* Module assignment */}
      {modules.length > 0 && (
        <Select value={lesson.module_id || '__none__'} onValueChange={(v) => handleAssignLessonToModule(lesson.id, v === '__none__' ? null : v)}>
          <SelectTrigger className="w-[120px] h-7 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="__none__">Sem módulo</SelectItem>
            {modules.map((m) => <SelectItem key={m.id} value={m.id}>{m.title}</SelectItem>)}
          </SelectContent>
        </Select>
      )}
      <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0 text-muted-foreground hover:text-destructive" onClick={() => removeExistingLesson(lesson.id)} disabled={isSubmitting}>
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );

  const renderNewLessonItem = (lesson: NewLessonFile) => (
    <motion.div key={lesson.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/30 border border-border/50">
        <div className="flex flex-col items-center flex-shrink-0">
          <div className="relative w-12 h-[85px] rounded-lg bg-muted/50 border-2 border-dashed border-border/70 overflow-hidden cursor-pointer group hover:border-primary/50 transition-colors" onClick={(e) => { e.stopPropagation(); const input = document.createElement('input'); input.type = 'file'; input.accept = 'image/*'; input.onchange = (ev) => handleNewLessonThumbnail(lesson.id, ev as any); input.click(); }}>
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
          <Input value={lesson.title} onChange={(e) => setNewLessons((prev) => prev.map((l) => l.id === lesson.id ? { ...l, title: e.target.value } : l))} className="h-7 text-sm bg-transparent border-none shadow-none px-1 focus-visible:ring-1" disabled={isSubmitting} />
          <div className="flex items-center gap-2 text-xs text-muted-foreground px-1">
            <span>{lesson.file.name}</span><span>•</span><span>{formatFileSize(lesson.file.size)}</span>
            {!lesson.thumbnailPreview && <span className="text-amber-500">• Sem capa</span>}
          </div>
          {lesson.status === 'uploading' && <Progress value={lesson.progress} className="h-1.5" />}
        </div>
        {lesson.status === 'uploading' && <Badge variant="secondary" className="text-xs gap-1 flex-shrink-0"><Loader2 className="h-3 w-3 animate-spin" />{lesson.progress}%</Badge>}
        {lesson.status === 'done' && <Badge variant="secondary" className="text-xs text-green-500 border-green-500/30 flex-shrink-0">Enviado</Badge>}
        {lesson.status === 'error' && <Badge variant="secondary" className="text-xs text-red-500 border-red-500/30 flex-shrink-0">Erro</Badge>}
        <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0 text-muted-foreground hover:text-destructive" onClick={() => removeNewLesson(lesson.id)} disabled={isSubmitting}><Trash2 className="h-3.5 w-3.5" /></Button>
      </div>
    </motion.div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[720px] max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl">Editar Curso</DialogTitle>
          <DialogDescription>Atualize informações, módulos e videoaulas.</DialogDescription>
        </DialogHeader>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-border">
          <button
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'info' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            onClick={() => setActiveTab('info')}
          >
            Informações
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-1.5 ${activeTab === 'modules' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            onClick={() => setActiveTab('modules')}
          >
            <Layers className="h-3.5 w-3.5" />Módulos
            {modules.length > 0 && <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{modules.length}</Badge>}
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-1.5 ${activeTab === 'lessons' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            onClick={() => setActiveTab('lessons')}
          >
            <Video className="h-3.5 w-3.5" />Videoaulas
            {existingLessons.length > 0 && <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{existingLessons.length}</Badge>}
          </button>
        </div>

        <div className="space-y-5 py-4">
          {/* ====== INFO TAB ====== */}
          {activeTab === 'info' && (<>
            <div className="space-y-2">
              <Label>Capa do Curso</Label>
              <div className="relative rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer overflow-hidden" onClick={() => !coverPreview && fileInputRef.current?.click()}>
                {coverPreview ? (
                  <div className="relative aspect-video">
                    <img src={coverPreview} alt="Capa" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>Trocar</Button>
                      <Button size="sm" variant="destructive" onClick={(e) => { e.stopPropagation(); removeCover(); }}><X className="h-4 w-4" /></Button>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-video flex flex-col items-center justify-center gap-2 text-muted-foreground">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center"><ImageIcon className="h-6 w-6 text-primary" /></div>
                    <p className="text-sm font-medium">Clique para enviar a capa</p>
                    <p className="text-xs">PNG, JPG ou WEBP até 200MB</p>
                  </div>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-title">Título do Curso *</Label>
              <Input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-instructor">Nome do Instrutor(a)</Label>
              <Input id="edit-instructor" placeholder="Ex: Maria Silva" value={instructorName} onChange={(e) => setInstructorName(e.target.value)} maxLength={100} />
              <p className="text-xs text-muted-foreground">Nome exibido como instrutor nos cards do curso.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-desc">Descrição</Label>
              <Textarea id="edit-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={500} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Categoria *</Label>
                <Select value={category.startsWith('outros:') ? 'outros' : category} onValueChange={(v) => { if (v === 'outros') setCategory('outros:'); else setCategory(v); }}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent className="max-h-[280px]">
                    {categoryOptions.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {category.startsWith('outros:') && (
                  <Input placeholder="Categoria personalizada" value={category.replace('outros:', '')} onChange={(e) => setCategory(`outros:${e.target.value}`)} className="mt-2" />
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
            <div className="space-y-2">
              <Label htmlFor="edit-price">Preço (R$)</Label>
              <Input id="edit-price" type="number" placeholder="0,00" value={price} onChange={(e) => setPrice(e.target.value)} min="0" step="0.01" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-purchase-url">Link de Compra (opcional)</Label>
              <Input id="edit-purchase-url" type="url" placeholder="https://exemplo.com/comprar" value={purchaseUrl} onChange={(e) => setPurchaseUrl(e.target.value)} />
              <p className="text-xs text-muted-foreground">Link externo para compra (Hotmart, Eduzz, etc.)</p>
            </div>

            {/* Objectives */}
            <div className="space-y-2">
              <Label>🎯 Objetivos do Curso</Label>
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
              <p className="text-xs text-muted-foreground">{objectives.length}/10</p>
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
              <p className="text-xs text-muted-foreground">{requirements.length}/10</p>
            </div>

            {/* Preview Video Upload */}
            <div className="space-y-2">
              <Label>Vídeo de Prévia (Landing Page)</Label>
              <p className="text-xs text-muted-foreground">
                Envie um trecho de até 1 minuto que será exibido como prévia para visitantes não logados.
              </p>
              <div className="flex items-center gap-3">
                {previewVideoUrl ? (
                  <div className="flex items-center gap-3 flex-1 p-3 rounded-lg bg-muted/30 border border-border/50">
                    <div className="h-10 w-10 rounded bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <FileVideo className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {previewVideoFile ? previewVideoFile.name : 'Vídeo de prévia'}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-green-500" />
                        {previewVideoFile ? 'Novo arquivo selecionado' : 'Prévia configurada'}
                      </p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => previewVideoInputRef.current?.click()}>Trocar</Button>
                    <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-destructive" onClick={() => { setPreviewVideoUrl(null); setPreviewVideoFile(null); }}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div
                    className="flex-1 p-4 rounded-lg border-2 border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer flex items-center justify-center gap-2 text-muted-foreground"
                    onClick={() => previewVideoInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4" />
                    <span className="text-sm">Enviar vídeo de prévia (MP4, WEBM • máx. 500MB)</span>
                  </div>
                )}
              </div>
              <input
                ref={previewVideoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 500 * 1024 * 1024) { toast.error('O vídeo de prévia deve ter no máximo 500MB.'); return; }
                  setPreviewVideoFile(file);
                  setPreviewVideoUrl(URL.createObjectURL(file));
                  toast.success('Vídeo de prévia selecionado!');
                  if (previewVideoInputRef.current) previewVideoInputRef.current.value = '';
                }}
              />
            </div>
          </>)}

          {/* ====== MODULES TAB ====== */}
          {activeTab === 'modules' && (
            <>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold flex items-center gap-2"><Layers className="h-4 w-4 text-primary" />Módulos</Label>
                  <Button size="sm" variant="outline" className="gap-1.5" onClick={() => { setShowModuleForm(true); setNewModuleTitle(''); setNewModuleDesc(''); setNewModuleCoverFile(null); setNewModuleCoverPreview(null); }}>
                    <FolderPlus className="h-3.5 w-3.5" />Novo Módulo
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground">Organize suas aulas em módulos. Cada módulo precisa de uma capa (<span className="font-medium">720×1280 px</span>, proporção 9:16).</p>

                {/* New module form */}
                {showModuleForm && (
                  <div className="p-4 rounded-lg border border-primary/30 bg-primary/5 space-y-3">
                    <p className="text-sm font-medium">Criar Novo Módulo</p>
                    {/* Module cover */}
                    <div className="flex items-start gap-4">
                      <div
                        className="h-28 w-16 rounded-lg border-2 border-dashed border-border hover:border-primary/50 cursor-pointer flex-shrink-0 overflow-hidden flex items-center justify-center bg-muted/30"
                        onClick={() => moduleCoverInputRef.current?.click()}
                      >
                        {newModuleCoverPreview ? (
                          <img src={newModuleCoverPreview} alt="Capa" className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-center">
                            <ImageIcon className="h-5 w-5 text-muted-foreground mx-auto mb-1" />
                            <p className="text-[10px] text-muted-foreground">Capa *</p>
                            <p className="text-[9px] text-muted-foreground/70">720×1280</p>
                          </div>
                        )}
                      </div>
                      <input ref={moduleCoverInputRef} type="file" accept="image/*" className="hidden" onChange={handleModuleCoverSelect} />
                      <div className="flex-1 space-y-2">
                        <Input placeholder="Título do módulo *" value={newModuleTitle} onChange={(e) => setNewModuleTitle(e.target.value)} maxLength={80} />
                        <Input placeholder="Descrição (opcional)" value={newModuleDesc} onChange={(e) => setNewModuleDesc(e.target.value)} maxLength={200} />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setShowModuleForm(false)}>Cancelar</Button>
                      <Button size="sm" onClick={handleCreateModule} disabled={creatingModule} className="gap-1.5">
                        {creatingModule ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                        Criar
                      </Button>
                    </div>
                  </div>
                )}

                {/* Existing modules */}
                {modulesLoading ? (
                  <div className="flex items-center justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
                ) : modules.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Layers className="h-10 w-10 text-muted-foreground mb-3" />
                    <p className="text-sm font-medium mb-1">Nenhum módulo criado</p>
                    <p className="text-xs text-muted-foreground">Crie módulos para organizar suas aulas em seções.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {modules.map((mod, idx) => {
                      const modLessons = getLessonsForModule(mod.id);
                      const isEditing = editingModuleId === mod.id;
                      return (
                        <div key={mod.id} className="rounded-lg border border-border bg-muted/20 overflow-hidden">
                          <div className="flex items-start gap-3 p-3">
                            {/* Module cover */}
                            <div
                              className="h-24 w-14 rounded-md overflow-hidden flex-shrink-0 cursor-pointer border border-border/50 group relative"
                              onClick={() => { const input = document.createElement('input'); input.type = 'file'; input.accept = 'image/*'; input.onchange = (ev) => handleUpdateModuleCover(mod.id, ev as any); input.click(); }}
                            >
                              {mod.cover_url ? (
                                <img src={mod.cover_url} alt={mod.title} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full bg-muted flex items-center justify-center">
                                  <ImageIcon className="h-5 w-5 text-muted-foreground" />
                                </div>
                              )}
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <ImageIcon className="h-4 w-4 text-white" />
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              {isEditing ? (
                                <div className="space-y-1.5">
                                  <Input value={editModuleTitle} onChange={(e) => setEditModuleTitle(e.target.value)} className="h-7 text-sm" maxLength={80} />
                                  <Input value={editModuleDesc} onChange={(e) => setEditModuleDesc(e.target.value)} placeholder="Descrição" className="h-7 text-xs" maxLength={200} />
                                  <div className="flex gap-1.5">
                                    <Button size="sm" variant="ghost" className="h-6 text-xs" onClick={() => setEditingModuleId(null)}>Cancelar</Button>
                                    <Button size="sm" className="h-6 text-xs" onClick={() => handleSaveModuleEdit(mod.id)}>Salvar</Button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <p className="text-sm font-semibold truncate">{mod.title}</p>
                                  {mod.description && <p className="text-xs text-muted-foreground truncate">{mod.description}</p>}
                                  <p className="text-xs text-muted-foreground mt-1">{modLessons.length} aula(s)</p>
                                </>
                              )}
                            </div>
                            <div className="flex gap-1 flex-shrink-0">
                              {!isEditing && (
                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditingModuleId(mod.id); setEditModuleTitle(mod.title); setEditModuleDesc(mod.description || ''); }}>
                                  <Save className="h-3.5 w-3.5" />
                                </Button>
                              )}
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => handleDeleteModule(mod.id)}>
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ====== LESSONS TAB ====== */}
          {activeTab === 'lessons' && (
            <>
              <div className="space-y-3">
                <Label className="text-base font-semibold flex items-center gap-2"><Video className="h-4 w-4 text-primary" />Videoaulas</Label>

                {modules.length > 0 && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                    <span>Adicionar aulas ao módulo:</span>
                    <Select value={addToModuleId || '__none__'} onValueChange={(v) => setAddToModuleId(v === '__none__' ? null : v)}>
                      <SelectTrigger className="w-[160px] h-7 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">Sem módulo</SelectItem>
                        {modules.map((m) => <SelectItem key={m.id} value={m.id}>{m.title}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {lessonsLoading ? (
                  <div className="flex items-center justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
                ) : existingLessons.length > 0 ? (
                  <div className="space-y-4">
                    {/* Render by module groups */}
                    {modules.length > 0 && (
                      <>
                        {modules.map((mod) => {
                          const modLessons = getLessonsForModule(mod.id);
                          if (modLessons.length === 0) return null;
                          return (
                            <div key={mod.id} className="space-y-2">
                              <div className="flex items-center gap-2">
                                {mod.cover_url && <img src={mod.cover_url} alt="" className="h-6 w-9 rounded object-cover" />}
                                <p className="text-xs font-semibold text-primary">{mod.title}</p>
                                <Badge variant="secondary" className="text-[10px]">{modLessons.length}</Badge>
                              </div>
                              {modLessons.map(renderLessonItem)}
                            </div>
                          );
                        })}
                        {/* Unassigned lessons */}
                        {getLessonsForModule(null).length > 0 && (
                          <div className="space-y-2">
                            <p className="text-xs font-semibold text-muted-foreground">Sem módulo</p>
                            {getLessonsForModule(null).map(renderLessonItem)}
                          </div>
                        )}
                      </>
                    )}
                    {/* No modules: flat list */}
                    {modules.length === 0 && (
                      <div className="space-y-2">
                        <p className="text-xs text-muted-foreground">{existingLessons.length} aula(s) existente(s)</p>
                        {existingLessons.map(renderLessonItem)}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Video className="h-10 w-10 text-muted-foreground mb-3" />
                    <p className="text-sm font-medium mb-1">Nenhuma aula cadastrada</p>
                    <p className="text-xs text-muted-foreground">Adicione videoaulas ao seu curso abaixo.</p>
                  </div>
                )}

                {/* Add new videos */}
                <div className="rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer p-6" onClick={() => videoInputRef.current?.click()}>
                  <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center"><FileVideo className="h-5 w-5 text-primary" /></div>
                    <p className="text-sm font-medium">Adicionar novas videoaulas</p>
                    <p className="text-xs text-center">MP4, WEBM, MOV ou MKV • Até 1 GB e 15 min por aula</p>
                  </div>
                </div>
                <input ref={videoInputRef} type="file" accept="video/mp4,video/webm,video/quicktime,video/x-msvideo,video/x-matroska" className="hidden" multiple onChange={handleVideoSelect} />

                <AnimatePresence>
                  {newLessons.map(renderNewLessonItem)}
                </AnimatePresence>
              </div>
            </>
          )}
        </div>

        <DialogFooter className="gap-2 flex-wrap">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>Cancelar</Button>
          <Button variant="secondary" onClick={() => handleSubmit('draft')} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isSubmitting ? 'Salvando...' : 'Salvar Rascunho'}
          </Button>
          <Button onClick={() => handleSubmit()} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isSubmitting ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
