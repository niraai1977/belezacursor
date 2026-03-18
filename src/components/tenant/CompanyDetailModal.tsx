import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Building2, Globe, Phone, MapPin, User, FileText } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  company: any | null;
}

export function CompanyDetailModal({ open, onOpenChange, company }: Props) {
  if (!company) return null;

  const address = [
    company.address_street,
    company.address_number && `nº ${company.address_number}`,
    company.address_complement,
    company.address_neighborhood,
    company.address_city,
    company.address_state,
    company.address_zip,
  ].filter(Boolean).join(', ');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            {company.trade_name || company.company_name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={company.is_verified ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}>
              {company.is_verified ? 'Verificada' : 'Pendente'}
            </Badge>
            {company.segment && <Badge variant="secondary">{company.segment}</Badge>}
          </div>

          <Separator />

          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2">
              <FileText className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <p className="font-medium">Razão Social</p>
                <p className="text-muted-foreground">{company.company_name}</p>
                {company.cnpj && <p className="text-muted-foreground">CNPJ: {company.cnpj}</p>}
              </div>
            </div>

            <div className="flex items-start gap-2">
              <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <p className="font-medium">Responsável</p>
                <p className="text-muted-foreground">{company.responsible_name}</p>
                {company.responsible_phone && <p className="text-muted-foreground">{company.responsible_phone}</p>}
              </div>
            </div>

            {company.commercial_phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{company.commercial_phone}</span>
              </div>
            )}

            {company.website_url && (
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <a href={company.website_url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                  {company.website_url}
                </a>
              </div>
            )}

            {address && (
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <p className="text-muted-foreground">{address}</p>
              </div>
            )}
          </div>

          <Separator />

          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Produtos: {company.productCount ?? 0}</span>
            <span>Cadastro: {new Date(company.created_at).toLocaleDateString('pt-BR')}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
