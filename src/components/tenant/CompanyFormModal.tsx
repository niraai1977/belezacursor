import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Building2, User, MapPin, Globe } from 'lucide-react';

export interface CompanyFormData {
  company_name: string;
  trade_name: string;
  cnpj: string;
  responsible_name: string;
  responsible_phone: string;
  commercial_phone: string;
  segment: string;
  website_url: string;
  address_street: string;
  address_number: string;
  address_complement: string;
  address_neighborhood: string;
  address_city: string;
  address_state: string;
  address_zip: string;
}

const SEGMENTS = [
  'Cosméticos', 'Cabelos', 'Estética', 'Maquiagem', 'Unhas',
  'Skincare', 'Barbearia', 'Spa', 'Equipamentos', 'Educação', 'Outro',
];

const STATES = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG',
  'PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO',
];

const emptyForm: CompanyFormData = {
  company_name: '', trade_name: '', cnpj: '', responsible_name: '',
  responsible_phone: '', commercial_phone: '', segment: '', website_url: '',
  address_street: '', address_number: '', address_complement: '',
  address_neighborhood: '', address_city: '', address_state: '', address_zip: '',
};

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmit: (data: CompanyFormData) => void;
  initialData?: Partial<CompanyFormData> | null;
  isLoading?: boolean;
  title?: string;
}

export function CompanyFormModal({ open, onOpenChange, onSubmit, initialData, isLoading, title }: Props) {
  const [form, setForm] = useState<CompanyFormData>(emptyForm);

  useEffect(() => {
    if (open) {
      setForm(initialData ? { ...emptyForm, ...initialData } : emptyForm);
    }
  }, [open, initialData]);

  const set = (key: keyof CompanyFormData, val: string) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            {title || 'Cadastrar Empresa'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Tabs defaultValue="company" className="space-y-4">
            <TabsList className="w-full grid grid-cols-3">
              <TabsTrigger value="company"><Building2 className="h-4 w-4 mr-1" />Empresa</TabsTrigger>
              <TabsTrigger value="responsible"><User className="h-4 w-4 mr-1" />Responsável</TabsTrigger>
              <TabsTrigger value="address"><MapPin className="h-4 w-4 mr-1" />Endereço</TabsTrigger>
            </TabsList>

            <TabsContent value="company" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Razão Social *</Label>
                  <Input value={form.company_name} onChange={e => set('company_name', e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Nome Fantasia</Label>
                  <Input value={form.trade_name} onChange={e => set('trade_name', e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>CNPJ</Label>
                  <Input value={form.cnpj} onChange={e => set('cnpj', e.target.value)} placeholder="00.000.000/0000-00" />
                </div>
                <div className="space-y-2">
                  <Label>Segmento</Label>
                  <Select value={form.segment} onValueChange={v => set('segment', v)}>
                    <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      {SEGMENTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Telefone Comercial</Label>
                  <Input value={form.commercial_phone} onChange={e => set('commercial_phone', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Website</Label>
                  <Input value={form.website_url} onChange={e => set('website_url', e.target.value)} placeholder="https://" />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="responsible" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nome do Responsável *</Label>
                  <Input value={form.responsible_name} onChange={e => set('responsible_name', e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Telefone do Responsável</Label>
                  <Input value={form.responsible_phone} onChange={e => set('responsible_phone', e.target.value)} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="address" className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label>Rua</Label>
                  <Input value={form.address_street} onChange={e => set('address_street', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Número</Label>
                  <Input value={form.address_number} onChange={e => set('address_number', e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Complemento</Label>
                  <Input value={form.address_complement} onChange={e => set('address_complement', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Bairro</Label>
                  <Input value={form.address_neighborhood} onChange={e => set('address_neighborhood', e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Cidade</Label>
                  <Input value={form.address_city} onChange={e => set('address_city', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Estado</Label>
                  <Select value={form.address_state} onValueChange={v => set('address_state', v)}>
                    <SelectTrigger><SelectValue placeholder="UF" /></SelectTrigger>
                    <SelectContent>
                      {STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>CEP</Label>
                  <Input value={form.address_zip} onChange={e => set('address_zip', e.target.value)} placeholder="00000-000" />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={isLoading} className="bg-blue-600 hover:bg-blue-700">
              {isLoading ? 'Salvando...' : (initialData ? 'Salvar Alterações' : 'Cadastrar')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
