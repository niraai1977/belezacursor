import { TenantLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Users, TrendingUp, Eye, Clock, BookOpen, ShoppingBag, DollarSign, Loader2 } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { HelpGuide } from '@/components/common/HelpGuide';

const tooltipStyle = {
  background: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '8px',
  color: 'hsl(var(--foreground))',
};

const PIE_COLORS = ['hsl(210, 80%, 55%)', 'hsl(var(--primary))', 'hsl(270, 70%, 60%)', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))'];

export default function TenantAnalytics() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['tenant-analytics-stats'],
    queryFn: async () => {
      const [{ count: userCount }, { count: courseCount }, { count: enrollCount }, { count: eventCount }] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('courses').select('id', { count: 'exact', head: true }),
        supabase.from('enrollments').select('id', { count: 'exact', head: true }),
        supabase.from('events').select('id', { count: 'exact', head: true }),
      ]);
      return { users: userCount || 0, courses: courseCount || 0, enrollments: enrollCount || 0, events: eventCount || 0 };
    },
  });

  // Fetch real category distribution from courses
  const { data: categoryData = [] } = useQuery({
    queryKey: ['tenant-analytics-categories'],
    queryFn: async () => {
      const { data: courses } = await supabase.from('courses').select('category');
      if (!courses?.length) return [];
      const catMap: Record<string, number> = {};
      courses.forEach(c => { catMap[c.category] = (catMap[c.category] || 0) + 1; });
      return Object.entries(catMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5);
    },
  });

  // Fetch real enrollment counts per course for bar chart
  const { data: courseEnrollData = [] } = useQuery({
    queryKey: ['tenant-analytics-course-enrollments'],
    queryFn: async () => {
      const { data: courses } = await supabase.from('courses').select('id, title').eq('status', 'published').limit(8);
      if (!courses?.length) return [];
      const { data: enrollments } = await supabase.from('enrollments').select('course_id').in('course_id', courses.map(c => c.id));
      return courses.map(c => ({
        name: c.title.length > 15 ? c.title.slice(0, 15) + '…' : c.title,
        matrículas: enrollments?.filter(e => e.course_id === c.id).length || 0,
      }));
    },
  });

  const hasData = (stats?.courses || 0) > 0;

  return (
    <>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-muted-foreground">Métricas e indicadores de desempenho da plataforma.</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { label: 'Usuários', value: stats?.users || 0, icon: Users },
                { label: 'Cursos', value: stats?.courses || 0, icon: BookOpen },
                { label: 'Matrículas', value: stats?.enrollments || 0, icon: TrendingUp },
                { label: 'Eventos', value: stats?.events || 0, icon: Eye },
              ].map(s => (
                <Card key={s.label} className="bg-card border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">{s.label}</p>
                        <p className="text-2xl font-bold mt-1">{s.value}</p>
                      </div>
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <s.icon className="h-5 w-5 text-primary" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {!hasData ? (
              <HelpGuide
                title="Como gerar dados de analytics"
                description="Seus gráficos aparecerão aqui quando houver dados reais"
                steps={[
                  { title: 'Aprove colaboradores', description: 'Colaboradores criam cursos que geram dados de visualizações e matrículas.' },
                  { title: 'Publique cursos', description: 'Cursos publicados geram métricas de engajamento automaticamente.' },
                  { title: 'Acompanhe matrículas', description: 'As matrículas dos assinantes alimentam os gráficos de crescimento.' },
                ]}
                tips={[
                  'Os gráficos são atualizados em tempo real com dados do banco de dados.',
                  'Quanto mais cursos publicados, mais rico será o painel de analytics.',
                ]}
              />
            ) : (
              <Tabs defaultValue="overview" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="overview">Visão Geral</TabsTrigger>
                  <TabsTrigger value="content">Conteúdo</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {categoryData.length > 0 && (
                      <Card className="bg-card border-border/50">
                        <CardHeader>
                          <CardTitle className="text-base">Cursos por Categoria</CardTitle>
                          <CardDescription>Distribuição real dos cursos</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" paddingAngle={3}>
                                {categoryData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                              </Pie>
                              <Tooltip contentStyle={tooltipStyle} />
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="space-y-2 mt-2">
                            {categoryData.map((c, i) => (
                              <div key={c.name} className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                  <div className="h-3 w-3 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                                  <span className="text-muted-foreground">{c.name}</span>
                                </div>
                                <span className="font-medium">{c.value}</span>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {courseEnrollData.length > 0 && (
                      <Card className="bg-card border-border/50">
                        <CardHeader>
                          <CardTitle className="text-base">Matrículas por Curso</CardTitle>
                          <CardDescription>Cursos publicados com mais matrículas</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={courseEnrollData}>
                              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-20} textAnchor="end" height={60} />
                              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                              <Tooltip contentStyle={tooltipStyle} />
                              <Bar dataKey="matrículas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="content">
                  <Card className="bg-card border-border/50">
                    <CardContent className="py-12 text-center">
                      <BarChart3 className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Métricas detalhadas em breve</h3>
                      <p className="text-sm text-muted-foreground max-w-md mx-auto">
                        Visualizações por dia, taxa de conclusão e tempo médio de sessão serão exibidos aqui conforme o uso da plataforma cresce.
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            )}
          </>
        )}
      </div>
    </>
  );
}
