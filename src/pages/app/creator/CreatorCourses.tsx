import { useState, useEffect, useMemo, useCallback } from 'react';
// Layout provided by CreatorLayoutOutlet
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Plus, BookOpen, MoreVertical, Edit, Trash2, Copy, Loader2, Send, Archive, Eye, Video, Home, TrendingUp, Star, Sparkles, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CreateCourseModal } from '@/components/creator/CreateCourseModal';
import { EditCourseModal } from '@/components/creator/EditCourseModal';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useTenant } from '@/contexts/TenantContext';
import { useTenantBranding, type SectionConfig } from '@/hooks/useTenantBranding';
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

export default function CreatorCourses() {
  const { user } = useAuth();
  const { currentTenant } = useTenant();
  const branding = useTenantBranding();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editInitialTab, setEditInitialTab] = useState<'info' | 'lessons'>('info');
  const [activeTab, setActiveTab] = useState<'courses' | 'visibility'>('courses');

  const fetchCourses = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('courses')
      .select('*, lessons(count)')
      .eq('creator_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Erro ao carregar cursos.');
    } else {
      setCourses((data || []).map((c: any) => ({
        ...c,
        lesson_count: c.lessons?.[0]?.count || 0,
      })));
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchCourses();

    if (!user) return;

    const channel = supabase
      .channel(`creator-courses-sync-${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'courses', filter: `creator_id=eq.${user.id}` }, fetchCourses)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchCourses]);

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

  const handlePublish = async (id: string, title: string) => {
    const { error } = await supabase.from('courses').update({
      status: 'review',
      published_at: null,
    }).eq('id', id);
    if (error) toast.error('Erro ao enviar para revisão.');
    else { toast.success(`"${title}" enviado para aprovação!`); fetchCourses(); }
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
  };
  const statusLabels: Record<string, string> = { published: 'Publicado', draft: 'Rascunho', review: 'Em Revisão', archived: 'Arquivado' };

  const publishedCount = courses.filter(c => c.status === 'published').length;
  const draftCount = courses.filter(c => c.status === 'draft').length;

  // Visibility analysis: check which sections feature creator's courses
  const visibilityData = useMemo(() => {
    const publishedCourses = courses.filter(c => c.status === 'published');
    const courseIds = new Set(publishedCourses.map(c => c.id));
    
    const sectionStatus: { section: SectionConfig; featured: boolean; reason: string }[] = [];
    
    for (const section of branding.sections) {
      if (!section.visible) continue;
      
      let featured = false;
      let reason = '';
      
      if (section.content_source === 'manual') {
        const manualIds = new Set(section.featured_ids || []);
        featured = publishedCourses.some(c => manualIds.has(c.id));
        reason = featured ? 'Selecionado pelo administrador' : 'Não selecionado (seleção manual do admin)';
      } else if (section.content_source === 'recent') {
        featured = publishedCourses.length > 0;
        reason = featured ? 'Aparece automaticamente por ser recente' : 'Publique um curso para aparecer';
      } else if (section.content_source === 'collaborator') {
        featured = publishedCourses.length > 0;
        reason = featured ? 'Aparece por ser colaborador do tenant' : 'Publique um curso para aparecer';
      } else {
        featured = publishedCourses.length > 0;
        reason = featured ? 'Aparece automaticamente pelo algoritmo' : 'Publique um curso para aparecer';
      }
      
      sectionStatus.push({ section, featured, reason });
    }
    
    return { sectionStatus, publishedCourses };
  }, [courses, branding.sections]);

  const renderCoursesTab = () => (
    <>
      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : courses.length === 0 ? (
        <Card className="bg-card border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhum curso criado</h3>
            <p className="text-muted-foreground mb-4">Comece criando seu primeiro curso para compartilhar seu conhecimento.</p>
            <Button onClick={() => setCreateOpen(true)} className="gap-2"><Plus className="h-4 w-4" />Criar Primeiro Curso</Button>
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
                        <Badge variant="outline" className={statusColors[course.status]}>{statusLabels[course.status] || course.status}</Badge>
                        {course.published_at && course.status === 'published' && (() => {
                          const daysAgo = Math.floor((Date.now() - new Date(course.published_at).getTime()) / (1000 * 60 * 60 * 24));
                          return daysAgo <= 30 ? <Badge className="bg-primary/10 text-primary border-primary/30 text-[10px]">DESTAQUE ({30 - daysAgo}d restantes)</Badge> : null;
                        })()}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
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
                     {course.status === 'draft' && (
                       <Button size="sm" className="gap-1.5" onClick={() => handlePublish(course.id, course.title)}>
                         <Send className="h-3.5 w-3.5" />Enviar p/ Aprovação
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
                        {course.status === 'draft' && (
                          <DropdownMenuItem onSelect={() => handlePublish(course.id, course.title)}><Send className="h-4 w-4 mr-2" />Enviar p/ Aprovação</DropdownMenuItem>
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
    </>
  );

  const renderVisibilityTab = () => (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card border-border/50">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{publishedCount}</p>
            <p className="text-xs text-muted-foreground">Cursos publicados</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border/50">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-primary">{visibilityData.sectionStatus.filter(s => s.featured).length}</p>
            <p className="text-xs text-muted-foreground">Seções onde você aparece</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border/50">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-muted-foreground">{visibilityData.sectionStatus.filter(s => !s.featured).length}</p>
            <p className="text-xs text-muted-foreground">Seções sem seus cursos</p>
          </CardContent>
        </Card>
      </div>

      {/* Section-by-section visibility */}
      <Card className="bg-card border-border/50">
        <CardContent className="p-4">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Home className="h-4 w-4 text-primary" />
            Visibilidade na Home
          </h3>
          <p className="text-xs text-muted-foreground mb-4">
            Veja em quais seções da Home seus cursos estão aparecendo. Cursos publicados são exibidos automaticamente nas seções configuradas pelo administrador.
          </p>
          
          <div className="space-y-3">
            {visibilityData.sectionStatus.map(({ section, featured, reason }) => (
              <div key={section.id} className="flex items-center justify-between p-3 rounded-lg border border-border/40 hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${featured ? 'bg-primary/10' : 'bg-muted'}`}>
                    {featured ? (
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    ) : (
                      <XCircle className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{section.emoji} {section.title}</p>
                    <p className="text-[10px] text-muted-foreground">{reason}</p>
                  </div>
                </div>
                <Badge variant="outline" className={featured ? 'bg-primary/10 text-primary border-primary/30' : 'bg-muted text-muted-foreground border-border'}>
                  {featured ? 'Visível' : 'Oculto'}
                </Badge>
              </div>
            ))}
          </div>

          {publishedCount === 0 && (
            <div className="mt-4 p-4 rounded-lg bg-muted/30 border border-border/40 text-center">
              <Sparkles className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm font-medium">Publique seu primeiro curso!</p>
              <p className="text-xs text-muted-foreground mt-1">
                Cursos publicados aparecem automaticamente nas seções da Home configuradas pelo administrador.
              </p>
              <Button size="sm" className="mt-3 gap-2" onClick={() => { setActiveTab('courses'); setCreateOpen(true); }}>
                <Plus className="h-4 w-4" />Criar Curso
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Per-course visibility detail */}
      {visibilityData.publishedCourses.length > 0 && (
        <Card className="bg-card border-border/50">
          <CardContent className="p-4">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Seus cursos publicados
            </h3>
            <div className="space-y-3">
              {visibilityData.publishedCourses.map(course => {
                const featuredSections = visibilityData.sectionStatus.filter(s => {
                  if (!s.featured) return false;
                  if (s.section.content_source === 'manual') {
                    return (s.section.featured_ids || []).includes(course.id);
                  }
                  return true; // auto sections include all published
                });

                return (
                  <div key={course.id} className="flex items-center gap-3 p-3 rounded-lg border border-border/40">
                    {course.cover_url ? (
                      <img src={course.cover_url} alt="" className="h-10 w-16 rounded object-cover flex-shrink-0" />
                    ) : (
                      <div className="h-10 w-16 rounded bg-muted flex-shrink-0 flex items-center justify-center">
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{course.title}</p>
                      <p className="text-[10px] text-muted-foreground">
                        Aparece em {featuredSections.length} seção(ões)
                        {featuredSections.length > 0 && ': '}
                        {featuredSections.map(s => s.section.title).join(', ')}
                      </p>
                    </div>
                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30 text-[10px]">
                      <Eye className="h-3 w-3 mr-1" />Ativo
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  return (
    <>
      <div className="p-6 space-y-6">
        <CreateCourseModal open={createOpen} onOpenChange={(v) => { setCreateOpen(v); if (!v) fetchCourses(); }} />
        <EditCourseModal open={editOpen} onOpenChange={(v) => { setEditOpen(v); if (!v) { setEditingCourse(null); fetchCourses(); } }} course={editingCourse} initialTab={editInitialTab} />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Meus Cursos</h1>
            <p className="text-muted-foreground">
              {courses.length} curso(s) — {publishedCount} publicado(s), {draftCount} rascunho(s)
            </p>
          </div>
          <Button className="gap-2" onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />Novo Curso</Button>
        </div>

        <Tabs value={activeTab} onValueChange={v => setActiveTab(v as 'courses' | 'visibility')}>
          <TabsList>
            <TabsTrigger value="courses" className="gap-2"><BookOpen className="h-4 w-4" />Cursos</TabsTrigger>
            <TabsTrigger value="visibility" className="gap-2"><Home className="h-4 w-4" />Visibilidade na Home</TabsTrigger>
          </TabsList>
          <TabsContent value="courses" className="mt-4">{renderCoursesTab()}</TabsContent>
          <TabsContent value="visibility" className="mt-4">{renderVisibilityTab()}</TabsContent>
        </Tabs>
      </div>
    </>
  );
}
