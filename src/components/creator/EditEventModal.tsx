import { useState, useEffect, useRef } from 'react';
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
import { Calendar, Loader2, Upload, X, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface EditEventModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: {
    id: string;
    title: string;
    description: string | null;
    event_type: string;
    scheduled_at: string;
    status: string;
    event_url: string | null;
    cover_url?: string | null;
    price?: number | null;
  } | null;
  onSaved?: () => void;
}

export function EditEventModal({ open, onOpenChange, event, onSaved }: EditEventModalProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [instructorName, setInstructorName] = useState('');
  const [type, setType] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [description, setDescription] = useState('');
  const [eventUrl, setEventUrl] = useState('');
  const [price, setPrice] = useState('');
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (event && open) {
      setTitle(event.title);
      setType(event.event_type);
      const d = new Date(event.scheduled_at);
      setDate(d.toISOString().split('T')[0]);
      setTime(d.toTimeString().slice(0, 5));
      setDescription(event.description || '');
      setEventUrl(event.event_url || '');
      setPrice(event.price ? String(event.price) : '');
      setCoverPreview((event as any).cover_url || null);
      setCoverFile(null);

      // Load instructor name
      if (user) {
        supabase.from('creator_profiles').select('full_name').eq('user_id', user.id).maybeSingle()
          .then(({ data }) => setInstructorName(data?.full_name || ''));
      }
    }
  }, [event, open, user]);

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

  const handleSubmit = async () => {
    if (!user || !event) return;
    if (!title.trim()) { toast.error('Título obrigatório.'); return; }
    if (!type) { toast.error('Selecione o tipo.'); return; }
    if (!date || !time) { toast.error('Defina data e horário.'); return; }

    setIsSubmitting(true);
    try {
      let coverUrl = (event as any).cover_url || null;
      if (coverFile) {
        const ext = coverFile.name.split('.').pop();
        const path = `${user.id}/event-covers/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from('course-assets').upload(path, coverFile);
        if (upErr) throw upErr;
        const { data: urlData } = supabase.storage.from('course-assets').getPublicUrl(path);
        coverUrl = urlData.publicUrl;
      } else if (!coverPreview) {
        coverUrl = null;
      }

      const scheduledAt = new Date(`${date}T${time}:00`).toISOString();
      const { error } = await supabase.from('events').update({
        title: title.trim(),
        description: description.trim() || null,
        event_type: type,
        scheduled_at: scheduledAt,
        event_url: eventUrl.trim() || null,
        cover_url: coverUrl,
        price: price ? parseFloat(price) : 0,
      } as any).eq('id', event.id);

      if (error) throw error;

      // Save instructor name
      if (instructorName.trim()) {
        const { data: existing } = await supabase.from('creator_profiles').select('id').eq('user_id', user.id).maybeSingle();
        if (existing) {
          await supabase.from('creator_profiles').update({ full_name: instructorName.trim() } as any).eq('user_id', user.id);
        } else {
          await supabase.from('creator_profiles').insert({ user_id: user.id, full_name: instructorName.trim() } as any);
        }
      }

      toast.success('Evento atualizado!');
      onOpenChange(false);
      onSaved?.();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao atualizar.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Calendar className="h-5 w-5 text-primary" />Editar Evento</DialogTitle>
          <DialogDescription>Atualize os detalhes do evento.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Cover */}
          <div className="space-y-2">
            <Label>Capa do Evento</Label>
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
                  <p className="text-xs text-muted-foreground/70">Dimensão recomendada: 1920×1080 px (16:9)</p>
                </div>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleCover} />
          </div>

          <div className="space-y-2">
            <Label>Título *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Nome do Instrutor(a)</Label>
            <Input placeholder="Ex: Maria Silva" value={instructorName} onChange={(e) => setInstructorName(e.target.value)} maxLength={100} />
            <p className="text-xs text-muted-foreground">Nome exibido como apresentador(a) do evento.</p>
          </div>
          <div className="space-y-2">
            <Label>Tipo *</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="live">Live</SelectItem>
                <SelectItem value="qa">Q&A</SelectItem>
                <SelectItem value="workshop">Workshop</SelectItem>
                <SelectItem value="masterclass">Masterclass</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Data *</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div className="space-y-2"><Label>Horário *</Label><Input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
          </div>
          <div className="space-y-2">
            <Label>Descrição</Label>
            <Textarea placeholder="Descreva o evento..." value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </div>
          <div className="space-y-2">
            <Label>Preço (R$)</Label>
            <Input type="number" placeholder="0,00 para gratuito" value={price} onChange={(e) => setPrice(e.target.value)} min="0" step="0.01" />
          </div>
          <div className="space-y-2">
            <Label>Link da Transmissão</Label>
            <Input placeholder="https://zoom.us/j/..." value={eventUrl} onChange={(e) => setEventUrl(e.target.value)} />
            <p className="text-xs text-muted-foreground">Os inscritos terão acesso ao link.</p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calendar className="h-4 w-4" />}
            {isSubmitting ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
