import { TenantLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Download, Calendar, Users, BookOpen, DollarSign, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { HelpGuide } from '@/components/common/HelpGuide';

const reportTypes = [
  { id: 'users', name: 'Relatório de Usuários', description: 'Lista de usuários com roles e status', icon: Users, format: 'CSV' },
  { id: 'courses', name: 'Relatório de Cursos', description: 'Cursos publicados, matrículas e categorias', icon: BookOpen, format: 'CSV' },
  { id: 'enrollments', name: 'Relatório de Matrículas', description: 'Matrículas por curso e progresso dos alunos', icon: TrendingUp, format: 'CSV' },
];

async function generateReport(type: string) {
  try {
    let csv = '';
    if (type === 'users') {
      const { data } = await supabase.from('profiles').select('user_id, display_name, phone, created_at');
      const headers = 'ID,Nome,Contato,Cadastro';
      const rows = (data || []).map(u => `${u.user_id},"${u.display_name || ''}","${u.phone || ''}",${new Date(u.created_at).toLocaleDateString('pt-BR')}`);
      csv = [headers, ...rows].join('\n');
    } else if (type === 'courses') {
      const { data } = await supabase.from('courses').select('id, title, category, level, status, price, created_at');
      const headers = 'ID,Título,Categoria,Nível,Status,Preço,Criado em';
      const rows = (data || []).map(c => `${c.id},"${c.title}",${c.category},${c.level},${c.status},${c.price || 0},${new Date(c.created_at).toLocaleDateString('pt-BR')}`);
      csv = [headers, ...rows].join('\n');
    } else if (type === 'enrollments') {
      const { data } = await supabase.from('enrollments').select('id, user_id, course_id, progress_percent, enrolled_at');
      const headers = 'ID,Usuário,Curso,Progresso %,Matriculado em';
      const rows = (data || []).map(e => `${e.id},${e.user_id},${e.course_id},${e.progress_percent},${new Date(e.enrolled_at).toLocaleDateString('pt-BR')}`);
      csv = [headers, ...rows].join('\n');
    }

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-${type}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Relatório gerado com sucesso!');
  } catch {
    toast.error('Erro ao gerar relatório.');
  }
}

export default function TenantReports() {
  return (
    <>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Relatórios</h1>
            <p className="text-muted-foreground">Gere relatórios detalhados com dados reais da plataforma.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {reportTypes.map(report => (
            <Card key={report.id} className="bg-card border-border/50 hover:border-primary/30 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <report.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{report.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{report.description}</p>
                    <div className="flex items-center justify-between mt-3">
                      <Badge variant="outline" className="text-xs">{report.format}</Badge>
                      <Button variant="outline" size="sm" className="gap-1 h-7" onClick={() => generateReport(report.id)}>
                        <Download className="h-3.5 w-3.5" />Gerar
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <HelpGuide
          title="Como usar os Relatórios"
          description="Guia para geração de relatórios"
          steps={[
            { title: 'Escolha o tipo de relatório', description: 'Selecione entre Usuários, Cursos ou Matrículas conforme sua necessidade.' },
            { title: 'Clique em Gerar', description: 'O sistema exporta os dados reais do banco em formato CSV para download.' },
            { title: 'Abra no Excel ou Google Sheets', description: 'O arquivo CSV pode ser importado em qualquer planilha para análise detalhada.' },
          ]}
          tips={[
            'Relatórios são gerados com dados em tempo real do banco de dados.',
            'Use filtros nas planilhas para segmentar os dados conforme necessário.',
          ]}
        />
      </div>
    </>
  );
}
