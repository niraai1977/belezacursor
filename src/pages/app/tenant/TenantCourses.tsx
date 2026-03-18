import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, BookOpen, MoreVertical, Edit, Trash2, Copy, Loader2, Video, Eye, Archive, Send } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CreateCourseModal } from '@/components/creator/CreateCourseModal';
import { EditCourseModal } from '@/components/creator/EditCourseModal';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface Course {
  id: string;
  title: string;
  category: string;
  level: string;
  price: number;
  status: string;
  cover_url: string | null;
  created_at: string;
  published_at: string | null;
  description: string | null;
  lesson_count?: number;
  creator_name?: string;
  creator_id: string;
}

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

export default function TenantCourses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editInitialTab, setEditInitialTab] = useState<'info' | 'lessons'>('info');

  const fetchCourses = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    // Tenant admin can see all courses (RLS allows it)
    const { data, error } = await supabase
      .from('courses')
      .select('*, lessons(count)')
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Erro ao carregar cursos.');
      setLoading(false);
      return;
    }

    const courseData = (data || []).map((c: any) => ({
      ...c,
      lesson_count: c.lessons?.[0]?.count || 0,
    }));

    // Fetch creator names
    const creatorIds = [...new Set(courseData.map((c: any) => c.creator_id))];
    let nameMap: Record<string, string> = {};
    if (creatorIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, display_name')
        .in('user_id', creatorIds);
      if (profiles) profiles.forEach((p: any) => { nameMap[p.user_id] = p.display_name || 'Usuário'; });
    }

    setCourses(courseData.map((c: any) => ({
      ...c,
      creator_name: nameMap[c.creator_id] || 'Criador',
    })));
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  const handleEdit = (course: Course, tab: 'info' | 'lessons' = 'info') => {
    setEditingCourse(course);
    setEditInitialTab(tab);
    setEditOpen(true);
  };

  const handleDelete = async (id: string, title: string) => {
    const { error } = await supabase.from('courses').delete().eq('id', id);
    if (error) toast.error('Erro ao excluir curso.');
    else { toast.success(`"${title}" excluído.`); fetchCourses(); }
  };

  const handleDuplicate = async (course: Course) => {
    if (!user) return;
    const { error } = await supabase.from('courses').insert({
      creator_id: user.id,
      title: `${course.title} (cópia)`,
      category: course.category,
      level: course.level,
      price: course.price,
      description: course.description,
      status: 'draft',
    });
    if (error) toast.error('Erro ao duplicar.');
    else { toast.success('Curso duplicado!'); fetchCourses(); }
  };

  const handlePublishDirect = async (id: string, title: string) => {
    const { error } = await supabase.from('courses').update({
      status: 'published',
      published_at: new Date().toISOString(),
    }).eq('id', id);
    if (error) toast.error('Erro ao publicar.');
    else { toast.success(`"${title}" publicado!`); fetchCourses(); }
  };

  const handleUnpublish = async (id: string, title: string) => {
    const { error } = await supabase.from('courses').update({ status: 'draft' }).eq('id', id);
    if (error) toast.error('Erro ao despublicar.');
    else { toast.success(`"${title}" voltou para rascunho.`); fetchCourses(); }
  };

  const handleArchive = async (id: string, title: string) => {
    const { error } = await supabase.from('courses').update({ status: 'archived' }).eq('id', id);
    if (error) toast.error('Erro ao arquivar.');
    else { toast.success(`"${title}" arquivado.`); fetchCourses(); }
  };

  const statusColors: Record<string, string> = {
    published: 'bg-green-500/10 text-green-500 border-green-500/30',
    draft: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30',
    review: 'bg-blue-500/10 text-blue-500 border-blue-500/30',
    archived: 'bg-muted text-muted-foreground border-border',
    rejected: 'bg-red-500/10 text-red-500 border-red-500/30',
  };
  const statusLabels: Record<string, string> = {
    published: 'Publicado', draft: 'Rascunho', review: 'Em Revisão',
    archived: 'Arquivado', rejected: 'Rejeitado',
  };

  const publishedCount = courses.filter(c => c.status === 'published').length;
  const draftCount = courses.filter(c => c.status === 'draft').length;
  const totalLessons = courses.reduce((acc, c) => acc + (c.lesson_count || 0), 0);

  return (
    <div className="p-6 space-y-6">
      <CreateCourseModal open={createOpen} onOpenChange={(v) => { setCreateOpen(v); if (!v) fetchCourses(); }} />
      <EditCourseModal open={editOpen} onOpenChange={(v) => { setEditOpen(v); if (!v) { setEditingCourse(null); fetchCourses(); } }} course={editingCourse} initialTab={editInitialTab} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Cursos</h1>
          <p className="text-muted-foreground">
            {courses.length} curso(s) — {publishedCount} publicado(s), {draftCount} rascunho(s), {totalLessons} aula(s)
          </p>
        </div>
        <Button className="gap-2" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />Novo Curso
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total de Cursos', value: courses.length, icon: BookOpen, color: 'text-blue-500 bg-blue-500/10' },
          { label: 'Publicados', value: publishedCount, icon: Eye, color: 'text-green-500 bg-green-500/10' },
          { label: 'Rascunhos', value: draftCount, icon: Edit, color: 'text-yellow-500 bg-yellow-500/10' },
          { label: 'Total de Aulas', value: totalLessons, icon: Video, color: 'text-purple-500 bg-purple-500/10' },
        ].map(s => (
          <Card key={s.label} className="bg-card border-border/50">
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`h-11 w-11 rounded-xl ${s.color} flex items-center justify-center`}>
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : courses.length === 0 ? (
        <Card className="bg-card border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhum curso cadastrado</h3>
            <p className="text-muted-foreground mb-4">Comece criando o primeiro curso da plataforma.</p>
            <Button onClick={() => setCreateOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />Criar Primeiro Curso
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {courses.map((course) => (
            <Card key={course.id} className="bg-card border-border/50 hover:border-primary/30 transition-all hover:shadow-md">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-4 flex-1 min-w-0">
                    {course.cover_url ? (
                      <img src={course.cover_url} alt="" className="h-16 w-28 rounded-lg object-cover flex-shrink-0" />
                    ) : (
                      <div className="h-16 w-28 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <BookOpen className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold truncate">{course.title}</h3>
                        <Badge variant="outline" className={statusColors[course.status] || 'bg-muted text-muted-foreground border-border'}>
                          {statusLabels[course.status] || course.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="truncate">Criador: {course.creator_name}</span>
                        <span>•</span>
                        <span>{getCategoryLabel(course.category)}</span>
                        <span>•</span>
                        <span className="capitalize">{course.level}</span>
                        <span>•</span>
                        <span>{course.price > 0 ? `R$ ${course.price.toFixed(2)}` : 'Gratuito'}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><Video className="h-3 w-3" />{course.lesson_count || 0} aula(s)</span>
                      </div>
                      {course.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{course.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {(course.status === 'draft' || course.status === 'review' || course.status === 'rejected') && (
                      <Button size="sm" className="gap-1.5" onClick={() => handlePublishDirect(course.id, course.title)}>
                        <Send className="h-3.5 w-3.5" />Publicar
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="gap-1.5" onClick={() => handleEdit(course, 'lessons')}>
                      <Video className="h-3.5 w-3.5" />Aulas
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => handleEdit(course)}><Edit className="h-4 w-4 mr-2" />Editar</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => handleDuplicate(course)}><Copy className="h-4 w-4 mr-2" />Duplicar</DropdownMenuItem>
                        {(course.status === 'draft' || course.status === 'review' || course.status === 'rejected') && (
                          <DropdownMenuItem onSelect={() => handlePublishDirect(course.id, course.title)}><Send className="h-4 w-4 mr-2" />Publicar Direto</DropdownMenuItem>
                        )}
                        {course.status === 'published' && (
                          <DropdownMenuItem onSelect={() => handleUnpublish(course.id, course.title)}><Eye className="h-4 w-4 mr-2" />Despublicar</DropdownMenuItem>
                        )}
                        {course.status !== 'archived' && (
                          <DropdownMenuItem onSelect={() => handleArchive(course.id, course.title)}><Archive className="h-4 w-4 mr-2" />Arquivar</DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onSelect={() => handleDelete(course.id, course.title)}><Trash2 className="h-4 w-4 mr-2" />Excluir</DropdownMenuItem>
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
  );
}
