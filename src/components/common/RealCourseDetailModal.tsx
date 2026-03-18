import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Play, Clock, BookOpen, Target, X, GraduationCap, Award, Layers, ChevronDown, ChevronUp, Loader2,
  CheckCircle2, ListChecks,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { enrollInCourse } from '@/hooks/useEnrollments';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { PublishedCourse } from '@/hooks/useCourses';

interface Lesson {
  id: string;
  title: string;
  sort_order: number;
  duration_seconds: number | null;
  module_id: string | null;
}

interface CourseModule {
  id: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  sort_order: number;
}

interface RealCourseDetailModalProps {
  course: PublishedCourse | null;
  isOpen: boolean;
  onClose: () => void;
  isFeatured?: boolean;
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

function formatDuration(seconds: number | null): string {
  if (!seconds) return '--';
  const m = Math.floor(seconds / 60);
  return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 > 0 ? ` ${m % 60}min` : ''}` : `${m}min`;
}

export function RealCourseDetailModal({ course, isOpen, onClose, isFeatured }: RealCourseDetailModalProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [objectives, setObjectives] = useState<string[]>([]);
  const [purchaseUrl, setPurchaseUrl] = useState<string | null>(null);
  const [requirements, setRequirements] = useState<string[]>([]);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [checkingEnrollment, setCheckingEnrollment] = useState(false);

  useEffect(() => {
    if (!course) return;
    supabase
      .from('lessons')
      .select('id, title, sort_order, duration_seconds, module_id')
      .eq('course_id', course.id)
      .order('sort_order')
      .then(({ data }) => setLessons((data as any) || []));

    supabase
      .from('course_modules')
      .select('id, title, description, cover_url, sort_order')
      .eq('course_id', course.id)
      .order('sort_order')
      .then(({ data }) => {
        const mods = (data as any) || [];
        setModules(mods);
        setExpandedModules(new Set(mods.map((m: any) => m.id)));
      });

    // Fetch objectives, requirements and purchase_url
    supabase
      .from('courses')
      .select('objectives, requirements, purchase_url')
      .eq('id', course.id)
      .maybeSingle()
      .then(({ data }) => {
        setObjectives((data as any)?.objectives || []);
        setRequirements((data as any)?.requirements || []);
        setPurchaseUrl((data as any)?.purchase_url || null);
      });
  }, [course?.id]);

  // Check enrollment status
  useEffect(() => {
    if (!course || !user) {
      setIsEnrolled(false);
      return;
    }
    setCheckingEnrollment(true);
    supabase
      .from('enrollments')
      .select('id')
      .eq('course_id', course.id)
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        setIsEnrolled(!!data);
        setCheckingEnrollment(false);
      });
  }, [course?.id, user?.id]);

  const handleEnroll = async () => {
    if (!course || !user) {
      navigate('/auth');
      return;
    }
    setEnrolling(true);
    const { error } = await enrollInCourse(course.id, user.id);
    if (error) {
      toast.error('Erro ao se matricular. Tente novamente.');
    } else {
      setIsEnrolled(true);
      queryClient.invalidateQueries({ queryKey: ['my-enrollments'] });
      toast.success('Matrícula realizada com sucesso!');
    }
    setEnrolling(false);
  };

  const handleWatch = () => {
    if (course) {
      onClose();
      navigate(`/app/course/${course.id}`);
    }
  };

  if (!course) return null;

  const levelLabels: Record<string, string> = {
    iniciante: 'Iniciante', intermediario: 'Intermediário', avancado: 'Avançado', todos: 'Todos os Níveis',
  };

  const toggleModule = (id: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const hasModules = modules.length > 0;
  const unassignedLessons = lessons.filter((l) => !l.module_id);
  const getLessonsForModule = (moduleId: string) => lessons.filter((l) => l.module_id === moduleId);

  const renderLessonRow = (lesson: Lesson, index: number) => (
    <div key={lesson.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/50">
      <div className="flex items-center gap-3">
        <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">{index + 1}</div>
        <p className="font-medium text-sm">{lesson.title}</p>
      </div>
      {lesson.duration_seconds && (
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />{formatDuration(lesson.duration_seconds)}
        </div>
      )}
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-0 gap-0 bg-card border-border">
        {/* Hero */}
        <div className="relative h-56 md:h-72 overflow-hidden">
          {course.cover_url ? (
            <img src={course.cover_url} alt={course.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/60 to-transparent" />
          <button onClick={onClose} className="absolute top-4 right-4 h-10 w-10 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors z-10">
            <X className="h-5 w-5" />
          </button>
          <div className="absolute top-4 left-4 flex gap-2">
            {isFeatured && <Badge className="bg-primary text-primary-foreground font-bold">DESTAQUE</Badge>}
            <Badge variant="secondary" className="backdrop-blur-sm">{getCategoryLabel(course.category)}</Badge>
            <Badge variant="secondary" className="backdrop-blur-sm">{levelLabels[course.level] || course.level}</Badge>
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-1">{course.title}</h2>
            {course.price && course.price > 0 && <p className="text-primary font-semibold">R$ {course.price.toFixed(2)}</p>}
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Layers className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Módulos</p>
                <p className="font-semibold">{modules.length > 0 ? modules.length : lessons.length > 0 ? '1' : '0'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Clock className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Duração Total</p>
                <p className="font-semibold">{formatDuration(lessons.reduce((a, l) => a + (l.duration_seconds || 0), 0)) || '--'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Target className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Nível</p>
                <p className="font-semibold">{levelLabels[course.level] || course.level}</p>
              </div>
            </div>
          </div>

          {/* Lessons count detail */}
          {lessons.length > 0 && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
              <BookOpen className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Aulas</p>
                <p className="font-semibold">{lessons.length}</p>
              </div>
            </div>
          )}

          {checkingEnrollment ? (
            <Button size="lg" className="w-full" disabled>
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              Verificando...
            </Button>
          ) : isEnrolled ? (
            <Button size="lg" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold gap-2" onClick={handleWatch}>
              <Play className="h-5 w-5 fill-current" />
              Assistir Agora
            </Button>
          ) : purchaseUrl ? (
            <Button size="lg" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold gap-2" onClick={() => window.open(purchaseUrl, '_blank')}>
              <Play className="h-5 w-5 fill-current mr-2" />
              Inscreva-se
            </Button>
          ) : (
            <Button size="lg" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold gap-2" onClick={handleEnroll} disabled={enrolling}>
              {enrolling ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Play className="h-5 w-5 fill-current mr-2" />}
              Inscreva-se
            </Button>
          )}

          {course.description && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" />Sobre o Curso
                </h3>
                <p className="text-muted-foreground leading-relaxed">{course.description}</p>
              </div>
            </>
          )}

          {/* Objectives */}
          {objectives.length > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />O que você vai aprender
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {objectives.map((obj, i) => (
                    <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-primary/5 border border-primary/10">
                      <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{obj}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Requirements */}
          {requirements.length > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <ListChecks className="h-5 w-5 text-primary" />Pré-requisitos
                </h3>
                <div className="space-y-2">
                  {requirements.map((req, i) => (
                    <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-muted/30 border border-border/50">
                      <span className="text-xs text-muted-foreground font-bold mt-0.5">•</span>
                      <span className="text-sm">{req}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Content - Modules or flat lessons */}
          {(lessons.length > 0 || modules.length > 0) && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-primary" />Conteúdo do Curso
                </h3>

                {hasModules ? (
                  <div className="space-y-4">
                    {modules.map((mod) => {
                      const modLessons = getLessonsForModule(mod.id);
                      const isExpanded = expandedModules.has(mod.id);
                      return (
                        <div key={mod.id} className="rounded-xl border border-border overflow-hidden">
                          <button
                            className="w-full flex items-center gap-3 p-4 hover:bg-muted/30 transition-colors text-left"
                            onClick={() => toggleModule(mod.id)}
                          >
                            {mod.cover_url && (
                              <img src={mod.cover_url} alt={mod.title} className="h-12 w-18 rounded-md object-cover flex-shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-sm">{mod.title}</p>
                              {mod.description && <p className="text-xs text-muted-foreground truncate">{mod.description}</p>}
                              <p className="text-xs text-muted-foreground mt-0.5">{modLessons.length} aula(s) • {formatDuration(modLessons.reduce((a, l) => a + (l.duration_seconds || 0), 0))}</p>
                            </div>
                            {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
                          </button>
                          {isExpanded && modLessons.length > 0 && (
                            <div className="px-4 pb-4 space-y-2">
                              {modLessons.map((l, i) => renderLessonRow(l, i))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {/* Unassigned */}
                    {unassignedLessons.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-muted-foreground px-1">Aulas avulsas</p>
                        {unassignedLessons.map((l, i) => renderLessonRow(l, i))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {lessons.map((lesson, i) => renderLessonRow(lesson, i))}
                  </div>
                )}
              </div>
            </>
          )}

          {isFeatured && course.published_at && (
            <>
              <Separator />
              <div className="p-4 rounded-lg bg-primary/10 border border-primary/30">
                <div className="flex items-center gap-2 mb-1">
                  <Award className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Curso em Destaque</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Publicado em {new Date(course.published_at).toLocaleDateString('pt-BR')} — em destaque por 60 dias.
                </p>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
