import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import {
  Plus, Trash2, ChevronUp, ChevronDown,
  Image as ImageIcon, ChevronLeft, Pencil, X,
  Loader2, Upload, ExternalLink, Eye, EyeOff, GripVertical,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useTenant } from '@/contexts/TenantContext';
import { toast } from '@/hooks/use-toast';
import type { CustomCard } from '@/hooks/useTenantBranding';

interface SectionSlidesEditorProps {
  sectionId: string;
  sectionTitle: string;
  cards: CustomCard[];
  onChange: (cards: CustomCard[]) => void;
  onAutoPersist?: (nextCards: CustomCard[]) => Promise<boolean> | boolean | void;
}

export function SectionSlidesEditor({ sectionId, sectionTitle, cards, onChange, onAutoPersist }: SectionSlidesEditorProps) {
  const { currentTenant } = useTenant();
  const [view, setView] = useState<'list' | 'edit'>('list');
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Keep a ref to always have the latest cards for debounced persist
  const cardsRef = useRef<CustomCard[]>(cards);
  cardsRef.current = cards;

  // Keep latest onAutoPersist callback ref to avoid stale closures
  const onAutoPersistRef = useRef(onAutoPersist);
  onAutoPersistRef.current = onAutoPersist;

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const autoPersist = async (nextCards: CustomCard[]) => {
    onChange(nextCards);
    if (onAutoPersistRef.current) {
      try {
        const result = await onAutoPersistRef.current(nextCards);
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

  const addCard = () => {
    const newCard: CustomCard = {
      id: `card-${Date.now()}`,
      title: 'Novo Card',
      description: '',
      cover_url: '',
      link: '',
      badge_text: '',
      instructor_name: '',
      visible: true,
      order: cards.length + 1,
    };
    const next = [...cards, newCard];
    autoPersist(next);
    setEditingCardId(newCard.id);
    setView('edit');
  };

  const removeCard = (cardId: string) => {
    const next = cards.filter(c => c.id !== cardId).map((c, i) => ({ ...c, order: i + 1 }));
    autoPersist(next);
    if (editingCardId === cardId) {
      setEditingCardId(null);
      setView('list');
    }
  };

  const moveCard = (index: number, direction: 'up' | 'down') => {
    const arr = [...cards];
    const swap = direction === 'up' ? index - 1 : index + 1;
    if (swap < 0 || swap >= arr.length) return;
    [arr[index], arr[swap]] = [arr[swap], arr[index]];
    autoPersist(arr.map((c, i) => ({ ...c, order: i + 1 })));
  };

  const updateCard = (cardId: string, updates: Partial<CustomCard>) => {
    const next = cards.map(c => c.id === cardId ? { ...c, ...updates } : c);
    onChange(next);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      // Use ref to get the most up-to-date cards (avoids stale closure)
      const latestCards = cardsRef.current;
      const persistFn = onAutoPersistRef.current;
      if (!persistFn) return;
      try {
        const result = await persistFn(latestCards);
        if (result === false) {
          toast({ title: '⚠️ Alteração local, mas falhou ao salvar no servidor.', variant: 'destructive' });
        }
      } catch {
        toast({ title: '⚠️ Erro ao salvar automaticamente.', variant: 'destructive' });
      }
    }, 1500);
  };

  const uploadCardImage = async (cardId: string, file: File) => {
    if (!currentTenant) return;
    setUploadingImage(true);
    try {
      // Adapt image to 16:9
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 450;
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
      }
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
      const fileToUpload = blob
        ? new File([blob], `card-${cardId}.jpg`, { type: 'image/jpeg' })
        : file;

      const filePath = `custom-cards/${currentTenant.id}/${sectionId}/${cardId}.jpg`;
      const { error } = await supabase.storage.from('course-assets').upload(filePath, fileToUpload, { upsert: true });
      if (error) throw error;

      const { data } = supabase.storage.from('course-assets').getPublicUrl(filePath);
      const url = `${data.publicUrl}?t=${Date.now()}`;

      const next = cards.map(c => c.id === cardId ? { ...c, cover_url: url } : c);
      onChange(next);
      if (onAutoPersist) {
        const result = await onAutoPersist(next);
        if (result === false) throw new Error('Imagem enviada, mas falhou ao salvar.');
      }
      toast({ title: '✅ Imagem enviada e salva!' });
    } catch (err: any) {
      toast({ title: 'Erro no upload', description: err.message, variant: 'destructive' });
    } finally {
      setUploadingImage(false);
    }
  };

  const editingCard = cards.find(c => c.id === editingCardId);

  // ── EDIT VIEW ──
  if (view === 'edit' && editingCard) {
    return (
      <ScrollArea className="h-[calc(100vh-320px)]">
        <div className="space-y-5 pr-2">
          {/* Header */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setView('list'); setEditingCardId(null); }}
              className="h-9 w-9 rounded-lg bg-muted/30 hover:bg-muted flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Pencil className="h-3.5 w-3.5 text-primary" />
                Editando Card #{editingCard.order}
              </h3>
              <p className="text-[11px] text-muted-foreground truncate">{sectionTitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-[10px] text-muted-foreground">Ativo</Label>
              <Switch checked={editingCard.visible} onCheckedChange={v => updateCard(editingCard.id, { visible: v })} />
            </div>
          </div>

          {/* Visual Preview */}
          <div className="relative rounded-xl overflow-hidden aspect-video bg-muted/20 border border-border/30">
            {editingCard.cover_url ? (
              <img src={editingCard.cover_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-muted/20">
                <ImageIcon className="h-12 w-12 text-muted-foreground/30" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 space-y-1">
              {editingCard.badge_text && (
                <Badge className="text-[8px] h-4 bg-primary text-primary-foreground">{editingCard.badge_text}</Badge>
              )}
              <p className="text-sm font-bold text-white drop-shadow-lg leading-tight">
                {editingCard.title || 'Sem título'}
              </p>
              {editingCard.instructor_name && (
                <p className="text-[10px] text-white/70">{editingCard.instructor_name}</p>
              )}
              <div className="flex items-center gap-2">
                {editingCard.category && (
                  <span className="text-[9px] text-white/60">{editingCard.category}</span>
                )}
                {editingCard.price && (
                  <span className="text-[10px] font-bold text-primary">{editingCard.price}</span>
                )}
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div className="space-y-3 bg-card/50 border border-border/30 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <ImageIcon className="h-3.5 w-3.5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-bold">Imagem do Card</p>
                <p className="text-[10px] text-muted-foreground">Recomendado 800x450px (16:9)</p>
              </div>
            </div>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) uploadCardImage(editingCard.id, file);
                e.target.value = '';
              }}
            />

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 gap-2"
                onClick={() => imageInputRef.current?.click()}
                disabled={uploadingImage}
              >
                {uploadingImage ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {editingCard.cover_url ? 'Trocar imagem' : 'Enviar imagem'}
              </Button>
              {editingCard.cover_url && (
                <Button variant="ghost" size="sm" onClick={() => updateCard(editingCard.id, { cover_url: '' })}>
                  <X className="h-4 w-4 text-destructive" />
                </Button>
              )}
            </div>
          </div>

          {/* Content Fields */}
          <div className="space-y-3 bg-card/50 border border-border/30 rounded-xl p-4">
            <p className="text-xs font-bold">📝 Conteúdo</p>
            <div>
              <Label className="text-xs text-muted-foreground">Título</Label>
              <Input value={editingCard.title} onChange={e => updateCard(editingCard.id, { title: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Instrutor / Autor</Label>
              <Input value={editingCard.instructor_name || ''} onChange={e => updateCard(editingCard.id, { instructor_name: e.target.value })} className="mt-1" placeholder="Nome do instrutor ou marca" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Categoria</Label>
              <Input value={editingCard.category || ''} onChange={e => updateCard(editingCard.id, { category: e.target.value })} className="mt-1" placeholder="Ex: Unhas, Cabelo, Maquiagem" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Descrição</Label>
              <Textarea rows={3} value={editingCard.description || ''} onChange={e => updateCard(editingCard.id, { description: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Selo / Badge</Label>
              <Input value={editingCard.badge_text || ''} onChange={e => updateCard(editingCard.id, { badge_text: e.target.value })} className="mt-1" placeholder="Ex: NOVO, DESTAQUE, PROMOÇÃO" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Preço</Label>
              <Input value={editingCard.price || ''} onChange={e => updateCard(editingCard.id, { price: e.target.value })} className="mt-1" placeholder="Ex: R$ 97,00 ou Gratuito" />
            </div>
          </div>

          {/* Video & Links */}
          <div className="space-y-3 bg-card/50 border border-border/30 rounded-xl p-4">
            <p className="text-xs font-bold">🔗 Vídeo e Links</p>
            <div>
              <Label className="text-xs text-muted-foreground">URL do Vídeo de Prévia</Label>
              <Input value={editingCard.video_url || ''} onChange={e => updateCard(editingCard.id, { video_url: e.target.value })} className="mt-1" placeholder="https://youtube.com/... ou link direto .mp4" />
              <p className="text-[10px] text-muted-foreground mt-1">Vídeo que toca ao passar o mouse no card (opcional)</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Link de Compra / Checkout</Label>
              <Input value={editingCard.purchase_url || ''} onChange={e => updateCard(editingCard.id, { purchase_url: e.target.value })} className="mt-1" placeholder="https://pay.hotmart.com/... ou link de checkout" />
              <p className="text-[10px] text-muted-foreground mt-1">Link direto para a página de compra do produto</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Link Geral (URL)</Label>
              <Input value={editingCard.link || ''} onChange={e => updateCard(editingCard.id, { link: e.target.value })} className="mt-1" placeholder="https://..." />
              <p className="text-[10px] text-muted-foreground mt-1">Para onde o aluno vai ao clicar no card</p>
            </div>
          </div>
        </div>
      </ScrollArea>
    );
  }

  // ── LIST VIEW ──
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold">🎨 Cards do Administrador</p>
          <p className="text-[10px] text-muted-foreground">
            Crie cards promocionais que aparecerão junto com o conteúdo automático desta seção.
          </p>
        </div>
        <Button size="sm" variant="outline" className="gap-1.5" onClick={addCard}>
          <Plus className="h-3.5 w-3.5" /> Novo Card
        </Button>
      </div>

      {cards.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-border/40 p-6 text-center">
          <ImageIcon className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-sm font-medium text-muted-foreground">Nenhum card criado</p>
          <p className="text-[10px] text-muted-foreground mt-1">
            Clique em "Novo Card" para criar um card promocional personalizado
          </p>
          <Button size="sm" variant="outline" className="mt-3 gap-1.5" onClick={addCard}>
            <Plus className="h-3.5 w-3.5" /> Criar primeiro card
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {cards.map((card, index) => (
            <div
              key={card.id}
              className={`
                flex items-center gap-3 p-2.5 rounded-xl border transition-all cursor-pointer
                ${card.visible
                  ? 'border-border/40 bg-card/50 hover:border-primary/30 hover:bg-card/80'
                  : 'border-border/20 bg-muted/20 opacity-60'
                }
              `}
              onClick={() => { setEditingCardId(card.id); setView('edit'); }}
            >
              {/* Thumbnail */}
              <div className="relative h-14 w-20 rounded-lg overflow-hidden flex-shrink-0 bg-muted/30">
                {card.cover_url ? (
                  <img src={card.cover_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="h-5 w-5 text-muted-foreground/30" />
                  </div>
                )}
                {!card.visible && (
                  <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                    <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-semibold truncate">{card.title || 'Sem título'}</p>
                  {card.badge_text && (
                    <Badge variant="secondary" className="text-[8px] h-3.5">{card.badge_text}</Badge>
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground truncate">
                  {card.instructor_name || 'Sem autor'} {card.link ? `· ${card.link.substring(0, 30)}...` : ''}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-0.5" onClick={e => e.stopPropagation()}>
                <button
                  onClick={() => moveCard(index, 'up')}
                  disabled={index === 0}
                  className="h-7 w-7 rounded flex items-center justify-center hover:bg-muted disabled:opacity-30 transition-colors"
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => moveCard(index, 'down')}
                  disabled={index === cards.length - 1}
                  className="h-7 w-7 rounded flex items-center justify-center hover:bg-muted disabled:opacity-30 transition-colors"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => removeCard(card.id)}
                  className="h-7 w-7 rounded flex items-center justify-center hover:bg-destructive/10 text-destructive transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
