// Layout provided by TenantLayoutOutlet
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Users, Search, UserPlus, Calendar, Clock, MoreVertical, DollarSign } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

export default function TenantMentors() {
  const { data: mentorships = [], isLoading } = useQuery({
    queryKey: ['tenant-mentorships'],
    queryFn: async () => {
      const { data } = await supabase
        .from('mentorships')
        .select('*')
        .order('created_at', { ascending: false });
      return data || [];
    },
  });

  const uniqueMentors = [...new Set(mentorships.map(m => m.mentor_id))];

  return (
    <>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Mentores</h1>
            <p className="text-muted-foreground">Gerencie mentores e programas de mentoria.</p>
          </div>
          <Button className="gap-2 bg-blue-600 hover:bg-blue-700"><UserPlus className="h-4 w-4" />Adicionar Mentor</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Total de Mentores', value: uniqueMentors.length, icon: Users },
            { label: 'Mentorias Ativas', value: mentorships.filter(m => m.status === 'active').length, icon: Calendar },
            { label: 'Pendentes', value: mentorships.filter(m => m.status === 'pending').length, icon: Clock },
            { label: 'Receita Total', value: `R$ ${mentorships.reduce((s, m) => s + m.price, 0).toLocaleString('pt-BR')}`, icon: DollarSign },
          ].map(s => (
            <Card key={s.label} className="bg-card border-border/50">
              <CardContent className="flex items-center gap-3 p-5">
                <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <s.icon className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <p className="text-xl font-bold">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar mentoria..." className="pl-9" />
        </div>

        <Card className="bg-card border-border/50">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground">Carregando...</div>
            ) : mentorships.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">Nenhuma mentoria cadastrada</div>
            ) : (
              <div className="divide-y divide-border/30">
                {mentorships.map(m => (
                  <div key={m.id} className="flex items-center justify-between p-4 hover:bg-muted/20 transition-colors">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-blue-500/10 text-blue-500">{m.title.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{m.title}</p>
                        <p className="text-xs text-muted-foreground">{m.category} · {m.duration_minutes} min</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-medium">R$ {m.price.toFixed(2)}</span>
                      <Badge variant="outline" className={m.status === 'active' ? 'bg-green-500/10 text-green-500' : 'bg-muted text-muted-foreground'}>
                        {m.status === 'active' ? 'Ativo' : m.status}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Ver Detalhes</DropdownMenuItem>
                          <DropdownMenuItem>Editar</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">Desativar</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
