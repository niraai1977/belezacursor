import { useState, useRef } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Upload, X, Image as ImageIcon, Loader2, Save, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface CreateMentorshipModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: () => void;
}

const CATEGORIES = [
  { value: 'coloracao', label: 'Coloração' },
  { value: 'cortes', label: 'Cortes' },
  { value: 'maquiagem', label: 'Maquiagem' },
  { value: 'unhas', label: 'Unhas' },
  { value: 'skincare', label: 'Skincare' },
  { value: 'barbearia', label: 'Barbearia' },
  { value: 'gestao-salao', label: 'Gestão de Salão' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'visagismo', label: 'Visagismo' },
  { value: 'carreira', label: 'Plano de Carreira' },
  { value: 'portfolio', label: 'Revisão de Portfólio' },
  { value: 'outro', label: 'Outro' },
];

export function CreateMentorshipModal({ open, onOpenChange, onCreated }: CreateMentorshipModalProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [instructorName, setInstructorName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [duration, setDuration] = useState('60');
  const [price, setPrice] = useState('');
  const [maxStudents, setMaxStudents] = useState('');
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCover = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Selecione uma imagem.'); return; }
    if (file.size > 200 * 1024 * 1024) { toast.error('Máximo 200MB.'); return; }
    setCoverFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setCoverPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setTitle(''); setInstructorName(''); setDescription(''); setCategory(''); setDuration('60');
    setPrice(''); setMaxStudents(''); setCoverPreview(null); setCoverFile(null);
  };

  const handleSubmit = async (targetStatus: 'pending' | 'draft' = 'pending') => {
    if (!user) { toast.error('Faça login.'); return; }
    if (!title.trim()) { toast.error('Título obrigatório.'); return; }
    if (!category) { toast.error('Selecione uma categoria.'); return; }

    setIsSubmitting(true);
    try {
      let coverUrl: string | null = null;
      if (coverFile) {
        const ext = coverFile.name.split('.').pop();
        const path = `${user.id}/mentorship-covers/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from('course-assets').upload(path, coverFile);
        if (upErr) throw upErr;
        const { data: urlData } = supabase.storage.from('course-assets').getPublicUrl(path);
        coverUrl = urlData.publicUrl;
      }

      const { error } = await supabase.from('mentorships').insert({
        mentor_id: user.id,
        title: title.trim(),
        description: description.trim() || null,
        category,
        duration_minutes: parseInt(duration) || 60,
        price: price ? parseFloat(price) : 0,
        cover_url: coverUrl,
        max_students: maxStudents ? parseInt(maxStudents) : null,
        status: targetStatus,
      } as any);

      if (error) throw error;

      // Save instructor name to creator_profiles
      if (instructorName.trim()) {
        const { data: existing } = await supabase.from('creator_profiles').select('id').eq('user_id', user.id).maybeSingle();
        if (existing) {
          await supabase.from('creator_profiles').update({ full_name: instructorName.trim() } as any).eq('user_id', user.id);
        } else {
          await supabase.from('creator_profiles').insert({ user_id: user.id, full_name: instructorName.trim() } as any);
        }
      }

      toast.success(targetStatus === 'draft' ? `Mentoria "${title}" salva como rascunho!` : `Mentoria "${title}" enviada para aprovação!`);
      resetForm();
      onOpenChange(false);
      onCreated?.();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao criar mentoria.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle>Desenvolver Mentoria</DialogTitle>
          <DialogDescription>Crie uma oferta de mentoria para suas alunas adquirirem.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Cover */}
          <div className="space-y-2">
            <Label>Capa da Mentoria</Label>
            <div className="relative rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer overflow-hidden" onClick={() => !coverPreview && fileInputRef.current?.click()}>
              {coverPreview ? (
                <div className="relative aspect-video">
                  <img src={coverPreview} alt="Capa" className="w-full h-full object-contain bg-black/20" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>Trocar</Button>
                    <Button size="sm" variant="destructive" onClick={(e) => { e.stopPropagation(); setCoverPreview(null); setCoverFile(null); }}><X className="h-4 w-4" /></Button>
                  </div>
                </div>
              ) : (
                <div className="aspect-video flex flex-col items-center justify-center gap-2 text-muted-foreground">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center"><ImageIcon className="h-6 w-6 text-primary" /></div>
                  <p className="text-sm font-medium">Clique para enviar a capa</p>
                  <p className="text-xs">PNG, JPG ou WEBP até 200MB</p>
                  <p className="text-xs text-muted-foreground/70">Dimensão recomendada: 1280×960 px (4:3)</p>
                </div>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleCover} />
          </div>

          <div className="space-y-2">
            <Label>Título *</Label>
            <Input placeholder="Ex: Mentoria em Colorimetria Avançada" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} />
          </div>

          <div className="space-y-2">
            <Label>Nome do Instrutor(a)</Label>
            <Input placeholder="Ex: Maria Silva" value={instructorName} onChange={(e) => setInstructorName(e.target.value)} maxLength={100} />
            <p className="text-xs text-muted-foreground">Nome exibido como mentor(a) nos cards da mentoria.</p>
          </div>

          <div className="space-y-2">
            <Label>Descrição</Label>
            <Textarea placeholder="O que a aluna aprenderá nesta mentoria..." value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={500} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Categoria *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Duração</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 minutos</SelectItem>
                  <SelectItem value="45">45 minutos</SelectItem>
                  <SelectItem value="60">1 hora</SelectItem>
                  <SelectItem value="90">1h 30min</SelectItem>
                  <SelectItem value="120">2 horas</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Preço (R$)</Label>
              <Input type="number" placeholder="0,00 para gratuito" value={price} onChange={(e) => setPrice(e.target.value)} min="0" step="0.01" />
            </div>
            <div className="space-y-2">
              <Label>Máx. Alunos (opcional)</Label>
              <Input type="number" placeholder="Ilimitado" value={maxStudents} onChange={(e) => setMaxStudents(e.target.value)} min="1" />
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 flex-wrap">
          <Button variant="outline" onClick={() => { resetForm(); onOpenChange(false); }} disabled={isSubmitting}>Cancelar</Button>
          <Button variant="secondary" onClick={() => handleSubmit('draft')} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isSubmitting ? 'Salvando...' : 'Salvar Rascunho'}
          </Button>
          <Button onClick={() => handleSubmit('pending')} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {isSubmitting ? 'Enviando...' : 'Enviar p/ Aprovação'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
