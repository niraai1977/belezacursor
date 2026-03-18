import { useState, useEffect } from 'react';
// Layout provided by CreatorLayoutOutlet
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PlayCircle, BookOpen, Eye, Loader2, Video } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const PIE_COLORS = ['hsl(var(--primary))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

const categoryLabels: Record<string, string> = {
  coloracao: 'Coloração', cortes: 'Cortes', penteados: 'Penteados',
  tratamentos: 'Tratamentos', maquiagem: 'Maquiagem', unhas: 'Unhas',
  skincare: 'Skincare', barbearia: 'Barbearia', extensoes: 'Extensões',
  'quimica-capilar': 'Química Capilar', visagismo: 'Visagismo',
};
function getCategoryLabel(cat: string): string {
  if (cat.startsWith('outros:')) return cat.replace('outros:', '');
  return categoryLabels[cat] || cat;
}

export default function CreatorAnalytics() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [courseCount, setCourseCount] = useState(0);
  const [publishedCount, setPublishedCount] = useState(0);
  const [lessonCount, setLessonCount] = useState(0);
  const [eventCount, setEventCount] = useState(0);
  const [catData, setCatData] = useState<{ name: string; value: number }[]>([]);
  const [statusData, setStatusData] = useState<{ name: string; value: number }[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data: courses } = await supabase.from('courses').select('id, category, status').eq('creator_id', user.id);
      const courseData = courses || [];
      setCourseCount(courseData.length);
      setPublishedCount(courseData.filter(c => c.status === 'published').length);

      // Category distribution
      const catMap: Record<string, number> = {};
      const statusMap: Record<string, number> = {};
      courseData.forEach(c => {
        const label = getCategoryLabel(c.category);
        catMap[label] = (catMap[label] || 0) + 1;
        const sl = c.status === 'published' ? 'Publicado' : c.status === 'draft' ? 'Rascunho' : c.status;
        statusMap[sl] = (statusMap[sl] || 0) + 1;
      });
      setCatData(Object.entries(catMap).map(([name, value]) => ({ name, value })));
      setStatusData(Object.entries(statusMap).map(([name, value]) => ({ name, value })));

      if (courseData.length > 0) {
        const { count } = await supabase.from('lessons').select('*', { count: 'exact', head: true }).in('course_id', courseData.map(c => c.id));
        setLessonCount(count || 0);
      }

      const { count: evCount } = await supabase.from('events').select('*', { count: 'exact', head: true }).eq('creator_id', user.id);
      setEventCount(evCount || 0);

      setLoading(false);
    };
    fetch();
  }, [user]);

  const stats = [
    { icon: PlayCircle, label: 'Total de Cursos', value: courseCount },
    { icon: Eye, label: 'Publicados', value: publishedCount },
    { icon: BookOpen, label: 'Aulas Criadas', value: lessonCount },
    { icon: Video, label: 'Eventos', value: eventCount },
  ];

  return (
    <>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-muted-foreground">Métricas detalhadas da sua performance.</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((s) => (
                <Card key={s.label} className="bg-card border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">{s.label}</p>
                        <p className="text-2xl font-bold">{s.value}</p>
                      </div>
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <s.icon className="h-5 w-5 text-primary" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {catData.length > 0 && (
                <Card className="bg-card border-border/50">
                  <CardHeader>
                    <CardTitle className="text-base">Cursos por Categoria</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie data={catData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={4}>
                          {catData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-1.5 mt-2">
                      {catData.map((item, i) => (
                        <div key={item.name} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                            <span className="text-muted-foreground">{item.name}</span>
                          </div>
                          <span className="font-medium">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {statusData.length > 0 && (
                <Card className="bg-card border-border/50">
                  <CardHeader>
                    <CardTitle className="text-base">Cursos por Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={statusData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                        <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} />
                        <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Cursos" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}
            </div>

            {courseCount === 0 && (
              <Card className="bg-card border-border/50">
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <PlayCircle className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Sem dados ainda</h3>
                  <p className="text-muted-foreground">Crie seu primeiro curso para ver as métricas aqui.</p>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </>
  );
}
