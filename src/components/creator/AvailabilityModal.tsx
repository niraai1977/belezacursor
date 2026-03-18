import { useState, useEffect } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface AvailabilityModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);

interface Slot {
  id?: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

export function AvailabilityModal({ open, onOpenChange }: AvailabilityModalProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [slots, setSlots] = useState<Slot[]>([]);

  useEffect(() => {
    if (!open || !user) return;
    const load = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('mentor_availability')
        .select('*')
        .eq('mentor_id', user.id)
        .order('day_of_week');

      if (data && data.length > 0) {
        setSlots(data.map((d: any) => ({
          id: d.id,
          day_of_week: d.day_of_week,
          start_time: d.start_time.slice(0, 5),
          end_time: d.end_time.slice(0, 5),
          is_active: d.is_active,
        })));
      } else {
        // Default slots Mon-Fri 9-18
        setSlots([1, 2, 3, 4, 5].map((d) => ({
          day_of_week: d,
          start_time: '09:00',
          end_time: '18:00',
          is_active: d <= 5,
        })));
      }
      setLoading(false);
    };
    load();
  }, [open, user]);

  const toggleDay = (day: number) => {
    const exists = slots.find((s) => s.day_of_week === day);
    if (exists) {
      setSlots(slots.map((s) => s.day_of_week === day ? { ...s, is_active: !s.is_active } : s));
    } else {
      setSlots([...slots, { day_of_week: day, start_time: '09:00', end_time: '18:00', is_active: true }]);
    }
  };

  const updateSlotTime = (day: number, field: 'start_time' | 'end_time', value: string) => {
    setSlots(slots.map((s) => s.day_of_week === day ? { ...s, [field]: value } : s));
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      // Delete existing
      await supabase.from('mentor_availability').delete().eq('mentor_id', user.id);
      // Insert all
      const toInsert = slots.map((s) => ({
        mentor_id: user.id,
        day_of_week: s.day_of_week,
        start_time: s.start_time,
        end_time: s.end_time,
        is_active: s.is_active,
      }));
      const { error } = await supabase.from('mentor_availability').insert(toInsert);
      if (error) throw error;
      toast.success('Disponibilidade salva!');
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.message || 'Erro ao salvar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] bg-card border-border">
        <DialogHeader>
          <DialogTitle>Configurar Disponibilidade</DialogTitle>
          <DialogDescription>Defina seus horários disponíveis para sessões de mentoria.</DialogDescription>
        </DialogHeader>
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : (
          <div className="space-y-3 py-4 max-h-[60vh] overflow-y-auto">
            {DAYS.map((dayName, dayIndex) => {
              const slot = slots.find((s) => s.day_of_week === dayIndex);
              const isActive = slot?.is_active ?? false;
              return (
                <div key={dayIndex} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50">
                  <Switch checked={isActive} onCheckedChange={() => toggleDay(dayIndex)} />
                  <span className="text-sm font-medium w-20">{dayName}</span>
                  {isActive && slot ? (
                    <div className="flex items-center gap-2 flex-1">
                      <Select value={slot.start_time} onValueChange={(v) => updateSlotTime(dayIndex, 'start_time', v)}>
                        <SelectTrigger className="h-8 text-xs w-24"><SelectValue /></SelectTrigger>
                        <SelectContent className="max-h-[200px]">{HOURS.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                      </Select>
                      <span className="text-xs text-muted-foreground">até</span>
                      <Select value={slot.end_time} onValueChange={(v) => updateSlotTime(dayIndex, 'end_time', v)}>
                        <SelectTrigger className="h-8 text-xs w-24"><SelectValue /></SelectTrigger>
                        <SelectContent className="max-h-[200px]">{HOURS.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">Indisponível</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancelar</Button>
          <Button onClick={handleSave} disabled={saving || loading} className="gap-2">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
