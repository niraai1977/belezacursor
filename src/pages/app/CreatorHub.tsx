import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
// Layout provided by CreatorLayoutOutlet
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  PlayCircle, Users, DollarSign, TrendingUp, Plus, Video, BookOpen, Calendar,
  Eye, Clock, Star, MoreVertical, Edit, Trash2, Copy, Upload, MessageSquare,
  Award, Target, Sparkles, ArrowUpRight, BarChart3, Zap, Loader2, Send,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CreateCourseModal } from '@/components/creator/CreateCourseModal';
import { EditCourseModal } from '@/components/creator/EditCourseModal';
import { ScheduleEventModal } from '@/components/creator/ScheduleEventModal';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Line,
} from 'recharts';

const PIE_COLORS = ['hsl(var(--primary))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

const categoryLabels: Record<string, string> = {
  coloracao: 'Coloração', cortes: 'Cortes', penteados: 'Penteados',
  tratamentos: 'Tratamentos', maquiagem: 'Maquiagem', unhas: 'Unhas',
  skincare: 'Skincare', barbearia: 'Barbearia', extensoes: 'Extensões',
  'quimica-capilar': 'Química Capilar', visagismo: 'Visagismo',
  'design-sobrancelhas': 'Design de Sobrancelhas', cilios: 'Cílios',
  depilacao: 'Depilação', 'estetica-corporal': 'Estética Corporal',
  micropigmentacao: 'Micropigmentação', tricologia: 'Tricologia',
  'gestao-salao': 'Gestão de Salão', marketing: 'Marketing para Profissionais',
  'fotografia-beauty': 'Fotografia Beauty',
};
function getCategoryLabel(cat: string): string {
  if (cat.startsWith('outros:')) return cat.replace('outros:', '');
  return categoryLabels[cat] || cat;
}

interface DBCourse {
  id: string;
  title: string;
  status: string;
  category: string;
  level: string;
  price: number | null;
  cover_url: string | null;
  preview_url: string | null;
  description: string | null;
  created_at: string;
  published_at: string | null;
}

interface DBEvent {
  id: string;
  title: string;
  scheduled_at: string;
  status: string;
  event_type: string;
}

export default function CreatorHub() {
  const { user } = useAuth();
  const [createCourseOpen, setCreateCourseOpen] = useState(false);
  const [scheduleEventOpen, setScheduleEventOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<DBCourse | null>(null);
  const [courses, setCourses] = useState<DBCourse[]>([]);
  const [events, setEvents] = useState<DBEvent[]>([]);
  const [lessonCount, setLessonCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);

    const [coursesRes, eventsRes] = await Promise.all([
      supabase.from('courses').select('*').eq('creator_id', user.id).order('created_at', { ascending: false }),
      supabase.from('events').select('*').eq('creator_id', user.id).order('scheduled_at', { ascending: true }),
    ]);

    const courseData = coursesRes.data || [];
    setCourses(courseData);
    setEvents(eventsRes.data || []);

    // Count lessons
    if (courseData.length > 0) {
      const { count } = await supabase
        .from('lessons')
        .select('*', { count: 'exact', head: true })
        .in('course_id', courseData.map(c => c.id));
      setLessonCount(count || 0);
    }

    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [user]);

  const publishedCourses = courses.filter(c => c.status === 'published');
  const draftCourses = courses.filter(c => c.status === 'draft');
  const upcomingEvents = events.filter(e => e.status === 'scheduled' && new Date(e.scheduled_at) > new Date());

  // Category distribution for pie chart
  const catDistribution = courses.reduce<Record<string, number>>((acc, c) => {
    const label = getCategoryLabel(c.category);
    acc[label] = (acc[label] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.entries(catDistribution).map(([name, value]) => ({ name, value }));

  const stats = [
    { icon: PlayCircle, label: 'Total de Cursos', value: courses.length.toString(), change: `${publishedCourses.length} publicado(s)`, trend: ArrowUpRight },
    { icon: BookOpen, label: 'Total de Aulas', value: lessonCount.toString(), change: `em ${courses.length} curso(s)`, trend: ArrowUpRight },
    { icon: Video, label: 'Eventos Agendados', value: upcomingEvents.length.toString(), change: `${events.length} total`, trend: ArrowUpRight },
    { icon: TrendingUp, label: 'Rascunhos', value: draftCourses.length.toString(), change: 'aguardando publicação', trend: ArrowUpRight },
  ];

  const handlePublish = async (id: string, title: string) => {
    const { error } = await supabase.from('courses').update({ status: 'review' }).eq('id', id);
    if (error) toast.error('Erro ao enviar para revisão.');
    else { toast.success(`"${title}" enviado para aprovação do administrador!`); fetchData(); }
  };

  const handleDelete = async (id: string, title: string) => {
    const { error } = await supabase.from('courses').delete().eq('id', id);
    if (error) toast.error('Erro ao excluir.');
    else { toast.success(`"${title}" excluído.`); fetchData(); }
  };

  const handleQuickAction = (title: string) => {
    if (title === 'Criar Curso') setCreateCourseOpen(true);
    else if (title === 'Agendar Live') setScheduleEventOpen(true);
    else toast.info(`${title} — em breve.`);
  };

  const statusColors: Record<string, string> = {
    published: 'bg-green-500/10 text-green-500 border-green-500/30',
    draft: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30',
    review: 'bg-blue-500/10 text-blue-500 border-blue-500/30',
    rejected: 'bg-red-500/10 text-red-500 border-red-500/30',
    archived: 'bg-muted text-muted-foreground border-border',
  };
  const statusLabels: Record<string, string> = { published: 'Publicado', draft: 'Rascunho', review: 'Em Revisão', archived: 'Arquivado', rejected: 'Rejeitado' };

  return (
    <>
      <div className="p-6 space-y-6">
        <CreateCourseModal open={createCourseOpen} onOpenChange={(v) => { setCreateCourseOpen(v); if (!v) fetchData(); }} />
        <ScheduleEventModal open={scheduleEventOpen} onOpenChange={(v) => { setScheduleEventOpen(v); if (!v) fetchData(); }} />
        <EditCourseModal 
          open={editOpen} 
          onOpenChange={(v) => { setEditOpen(v); if (!v) { setEditingCourse(null); fetchData(); } }} 
          course={editingCourse ? { ...editingCourse, price: editingCourse.price ?? 0 } : null} 
          initialTab="modules" 
        />

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Dashboard do Criador</h1>
            <p className="text-muted-foreground">Visão geral da sua performance e conteúdo.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2" onClick={() => setScheduleEventOpen(true)}><Calendar className="h-4 w-4" />Agendar</Button>
            <Button className="gap-2" onClick={() => setCreateCourseOpen(true)}><Plus className="h-4 w-4" />Novo Curso</Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, index) => (
                <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}>
                  <Card className="bg-card border-border/50 hover:border-primary/30 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <stat.icon className="h-4 w-4 text-primary" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Category Distribution */}
            {pieData.length > 0 && (
              <Card className="bg-card border-border/50">
                <CardHeader>
                  <CardTitle className="text-base">Distribuição por Categoria</CardTitle>
                  <CardDescription>Seus cursos por área</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-8">
                    <ResponsiveContainer width="50%" height={200}>
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={4}>
                          {pieData.map((_, index) => (
                            <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2">
                      {pieData.map((item, i) => (
                        <div key={item.name} className="flex items-center gap-2 text-sm">
                          <div className="h-3 w-3 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                          <span className="text-muted-foreground">{item.name}</span>
                          <span className="font-medium ml-auto">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { icon: Video, title: 'Criar Curso', description: 'Novo curso na plataforma', color: 'bg-primary/10 text-primary' },
                { icon: Calendar, title: 'Agendar Live', description: 'Transmissão ao vivo', color: 'bg-blue-500/10 text-blue-500' },
                { icon: BookOpen, title: 'Material Extra', description: 'PDFs e recursos', color: 'bg-purple-500/10 text-purple-500' },
                { icon: Sparkles, title: 'Mentoria', description: 'Sessões 1:1', color: 'bg-amber-500/10 text-amber-500' },
              ].map((action, index) => (
                <motion.div key={action.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + index * 0.08 }}>
                  <Card className="bg-card border-border/50 hover:border-primary/50 transition-all cursor-pointer group hover:shadow-md" onClick={() => handleQuickAction(action.title)}>
                    <CardContent className="flex items-center gap-4 p-5">
                      <div className={`h-11 w-11 rounded-xl ${action.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <action.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{action.title}</h3>
                        <p className="text-xs text-muted-foreground">{action.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Courses + Events Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Courses list */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Meus Cursos ({courses.length})</h2>
                </div>
                {courses.length === 0 ? (
                  <Card className="bg-card border-border/50">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                      <BookOpen className="h-10 w-10 text-muted-foreground mb-3" />
                      <p className="text-muted-foreground">Nenhum curso criado ainda.</p>
                      <Button className="mt-3 gap-2" size="sm" onClick={() => setCreateCourseOpen(true)}><Plus className="h-4 w-4" />Criar Curso</Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {courses.slice(0, 5).map((course) => (
                      <Card key={course.id} className="bg-card border-border/50 hover:border-primary/30 transition-all hover:shadow-md">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex gap-3 flex-1 min-w-0">
                              {course.cover_url ? (
                                <img src={course.cover_url} alt="" className="h-14 w-24 rounded-lg object-cover flex-shrink-0" />
                              ) : (
                                <div className="h-14 w-24 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                                  <BookOpen className="h-5 w-5 text-muted-foreground" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-semibold text-sm truncate">{course.title}</h3>
                                  <Badge variant="outline" className={statusColors[course.status]}>{statusLabels[course.status] || course.status}</Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">{getCategoryLabel(course.category)} • {course.level}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
              {(course.status === 'draft' || course.status === 'rejected') && (
                                <Button size="sm" variant="outline" className="gap-1 text-xs h-7" onClick={() => handlePublish(course.id, course.title)}>
                                  <Send className="h-3 w-3" />{course.status === 'rejected' ? 'Reenviar' : 'Enviar p/ Aprovação'}
                                </Button>
                              )}
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-7 w-7"><MoreVertical className="h-4 w-4" /></Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => { setEditingCourse(course); setEditOpen(true); }}><Edit className="h-4 w-4 mr-2" />Editar</DropdownMenuItem>
                                  <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(course.id, course.title)}><Trash2 className="h-4 w-4 mr-2" />Excluir</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Sidebar: Events */}
              <div className="space-y-6">
                <Card className="bg-card border-border/50">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" />Próximos Eventos</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {upcomingEvents.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">Nenhum evento agendado.</p>
                    ) : (
                      upcomingEvents.slice(0, 5).map((event) => (
                        <div key={event.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                          <div>
                            <p className="font-medium text-sm">{event.title}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(event.scheduled_at).toLocaleDateString('pt-BR')} {new Date(event.scheduled_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                          <Badge variant="secondary">{event.event_type}</Badge>
                        </div>
                      ))
                    )}
                    <Button variant="outline" className="w-full" size="sm" onClick={() => setScheduleEventOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />Agendar Evento
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
