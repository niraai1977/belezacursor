import { useState } from 'react';
// Layout provided by TenantLayoutOutlet
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Bell, Mail, Send, CheckCircle, Clock, Users, AlertTriangle, Info, MessageSquare, Megaphone,
} from 'lucide-react';
import { HelpGuide } from '@/components/common/HelpGuide';

export default function TenantNotifications() {
  const [tab, setTab] = useState('inbox');

  return (
    <>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Notificações</h1>
            <p className="text-muted-foreground">Central de notificações e comunicados.</p>
          </div>
          <Button className="gap-2"><Send className="h-4 w-4" />Enviar Comunicado</Button>
        </div>

        <Tabs value={tab} onValueChange={setTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="inbox" className="gap-1"><Bell className="h-4 w-4" />Caixa de Entrada</TabsTrigger>
            <TabsTrigger value="send" className="gap-1"><Megaphone className="h-4 w-4" />Enviar</TabsTrigger>
            <TabsTrigger value="settings" className="gap-1"><Mail className="h-4 w-4" />Configurações</TabsTrigger>
          </TabsList>

          <TabsContent value="inbox" className="space-y-4">
            <Card className="bg-card border-border/50">
              <CardContent className="py-12 text-center">
                <Bell className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Nenhuma notificação</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  As notificações do sistema aparecerão aqui quando houver aprovações pendentes, alertas ou comunicados.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="send" className="space-y-4">
            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base">Novo Comunicado</CardTitle>
                <CardDescription>Envie uma mensagem para grupos de usuários</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Destinatários</Label>
                  <Select defaultValue="all">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os Usuários</SelectItem>
                      <SelectItem value="subscribers">Apenas Assinantes</SelectItem>
                      <SelectItem value="collaborators">Apenas Colaboradores</SelectItem>
                      <SelectItem value="companies">Apenas Empresas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Título</Label>
                  <Input placeholder="Título do comunicado..." />
                </div>
                <div className="space-y-2">
                  <Label>Mensagem</Label>
                  <Textarea placeholder="Escreva o conteúdo do comunicado..." rows={4} />
                </div>
                <Button className="gap-2"><Send className="h-4 w-4" />Enviar</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base">Preferências de Notificação</CardTitle>
                <CardDescription>Configure quais eventos geram notificações automáticas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Novo colaborador pendente', desc: 'Quando um usuário solicita ser colaborador' },
                  { label: 'Nova empresa cadastrada', desc: 'Quando uma empresa completa o cadastro' },
                  { label: 'Curso publicado', desc: 'Quando um colaborador publica um curso' },
                  { label: 'Limite de plano', desc: 'Quando atingir 80% do limite de usuários' },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <HelpGuide
          title="Sistema de Notificações"
          description="Como funciona a central de comunicados"
          steps={[
            { title: 'Notificações automáticas', description: 'O sistema gera notificações para aprovações pendentes, alertas de limite de plano e novos cadastros.' },
            { title: 'Envie comunicados', description: 'Use a aba "Enviar" para notificar grupos específicos de usuários sobre novidades ou avisos.' },
            { title: 'Configure alertas', description: 'Na aba "Configurações", escolha quais eventos devem gerar notificações para você.' },
          ]}
          tips={[
            'Comunicados frequentes mantêm os usuários engajados com a plataforma.',
            'Configure alertas de limite de plano para evitar surpresas.',
          ]}
        />
      </div>
    </>
  );
}
