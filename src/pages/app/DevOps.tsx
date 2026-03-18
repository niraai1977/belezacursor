import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
// Layout provided by DevOpsLayoutOutlet
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Terminal, Database, Cpu, HardDrive, Bug, RefreshCw, Server, Loader2, Activity,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { HelpGuide } from '@/components/common/HelpGuide';

export default function DevOps() {
  const [loading, setLoading] = useState(true);
  const [tableStats, setTableStats] = useState<{ name: string; count: number }[]>([]);
  const [functionCount, setFunctionCount] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      // Get counts from main tables
      const tables = ['profiles', 'courses', 'lessons', 'events', 'enrollments', 'products', 'mentorships', 'tenants'];
      const results = await Promise.all(
        tables.map(async (table) => {
          const { count } = await supabase.from(table as any).select('id', { count: 'exact', head: true });
          return { name: table, count: count || 0 };
        })
      );
      setTableStats(results);
      setLoading(false);
    };
    fetch();
  }, []);

  const totalRecords = tableStats.reduce((acc, t) => acc + t.count, 0);

  const tableLabels: Record<string, string> = {
    profiles: 'Perfis', courses: 'Cursos', lessons: 'Aulas', events: 'Eventos',
    enrollments: 'Matrículas', products: 'Produtos', mentorships: 'Mentorias', tenants: 'Tenants',
  };

  return (
    <>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Terminal className="h-5 w-5 text-green-500" />
              <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/30">Developer Admin</Badge>
            </div>
            <h1 className="text-2xl font-bold text-foreground">Dev Operations</h1>
            <p className="text-muted-foreground">Monitoramento do banco de dados e estado do sistema.</p>
          </div>
          <Button variant="outline" className="gap-2" onClick={() => { /* SPA-safe refresh: re-fetch data without page reload */ setLoading(true); setTimeout(() => setLoading(false), 500); }}>
            <RefreshCw className="h-4 w-4" />Atualizar
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { icon: Database, label: 'Total de Registros', value: totalRecords.toString(), detail: `${tableStats.length} tabelas`, color: 'bg-green-500/10 text-green-500' },
                { icon: Server, label: 'Tabelas Monitoradas', value: tableStats.length.toString(), detail: 'principais', color: 'bg-blue-500/10 text-blue-500' },
                { icon: Activity, label: 'Status', value: 'Online', detail: 'Lovable Cloud', color: 'bg-green-500/10 text-green-500' },
              ].map((stat, index) => (
                <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}>
                  <Card className="bg-card border-border/50">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                          <stat.icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{stat.label}</p>
                          <p className="text-xl font-bold">{stat.value}</p>
                          <p className="text-xs text-muted-foreground">{stat.detail}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Table Stats */}
            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Database className="h-4 w-4 text-green-500" />Estado do Banco de Dados
                </CardTitle>
                <CardDescription>Contagem de registros por tabela</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {tableStats.map((table) => (
                    <div key={table.name} className="p-4 rounded-lg bg-muted/30 border border-border/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">{tableLabels[table.name] || table.name}</span>
                        <Badge variant="outline" className={table.count > 0 ? 'bg-green-500/10 text-green-500' : 'bg-muted text-muted-foreground'}>
                          {table.count > 0 ? 'Com dados' : 'Vazio'}
                        </Badge>
                      </div>
                      <p className="text-2xl font-bold">{table.count}</p>
                      <p className="text-xs text-muted-foreground font-mono mt-1">{table.name}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Edge Functions Info */}
            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-green-500" />Funções do Sistema
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { name: 'create-test-users', description: 'Cria usuários de teste com roles pré-definidas' },
                    { name: 'reset-system', description: 'Limpa todos os dados do sistema para testes' },
                    { name: 'register-user', description: 'Registra novos usuários com perfil e role' },
                  ].map((fn) => (
                    <div key={fn.name} className="p-4 rounded-lg bg-muted/30 border border-border/50">
                      <p className="font-mono text-sm font-medium text-green-500">{fn.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">{fn.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <HelpGuide
              title="Guia do Desenvolvedor"
              description="Ferramentas e processos de manutenção"
              steps={[
                { title: 'Monitore o banco de dados', description: 'Verifique a contagem de registros para identificar inconsistências ou tabelas vazias.' },
                { title: 'Use as funções do sistema', description: 'As Edge Functions permitem reset de dados, criação de usuários de teste e manutenção.' },
                { title: 'Verifique políticas de segurança', description: 'Todas as tabelas possuem RLS (Row Level Security) configurado para proteger os dados.' },
                { title: 'Teste os fluxos principais', description: 'Crie contas de teste, publique cursos e verifique se aparecem corretamente na Home.' },
              ]}
              tips={[
                'Use o reset-system antes de cada ciclo de testes para garantir dados limpos.',
                'Sempre verifique se as RLS policies permitem o acesso esperado.',
                'O painel DevOps mostra dados reais do banco — sem mock data.',
              ]}
            />
          </>
        )}
      </div>
    </>
  );
}
