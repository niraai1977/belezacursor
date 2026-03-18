import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { updateEnrollmentProgress } from '@/hooks/useEnrollments';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  ArrowLeft,
  Play,
  CheckCircle2,
  Clock,
  Lock,
  ChevronDown,
  ChevronUp,
  Loader2,
  BookOpen,
} from 'lucide-react';
import { LessonRating } from '@/components/common/LessonRating';
import { LessonQuestions } from '@/components/common/LessonQuestions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Lesson {
  id: string;
  title: string;
  description: string | null;
  sort_order: number;
  duration_seconds: number | null;
  module_id: string | null;
  video_url: string | null;
  panda_video_id: string | null;
  video_provider: string | null;
  status: string;
}

interface CourseModule {
  id: string;
  title: string;
  description: string | null;
  sort_order: number;
}

interface CourseInfo {
  id: string;
  title: string;
  category: string;
  level: string;
  cover_url: string | null;
  creator_id: string;
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return '';
  const m = Math.floor(seconds / 60);
  if (m >= 60) return `${Math.floor(m / 60)}h${m % 60 > 0 ? `${m % 60}min` : ''}`;
  return `${m}min`;
}

export default function CoursePlayer() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [course, setCourse] = useState<CourseInfo | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [pandaEmbedUrl, setPandaEmbedUrl] = useState<string | null>(null);

  // Load course, lessons, modules, enrollment status
  useEffect(() => {
    if (!courseId || !user) return;

    const load = async () => {
      setLoading(true);

      // Fetch course info
      const { data: courseData } = await supabase
        .from('courses')
        .select('id, title, category, level, cover_url, creator_id')
        .eq('id', courseId)
        .single();

      if (!courseData) {
        navigate('/app');
        return;
      }
      setCourse(courseData);

      // Fetch enrollment
      const { data: enrollment } = await supabase
        .from('enrollments')
        .select('id')
        .eq('course_id', courseId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (!enrollment) {
        setIsEnrolled(false);
        setLoading(false);
        return;
      }
      setIsEnrolled(true);

      // Fetch lessons
      const { data: lessonsData } = await supabase
        .from('lessons')
        .select('id, title, description, sort_order, duration_seconds, module_id, video_url, panda_video_id, video_provider, status')
        .eq('course_id', courseId)
        .order('sort_order');

      const fetchedLessons = (lessonsData || []) as Lesson[];
      setLessons(fetchedLessons);

      // Fetch modules
      const { data: modulesData } = await supabase
        .from('course_modules')
        .select('id, title, description, sort_order')
        .eq('course_id', courseId)
        .order('sort_order');

      const fetchedModules = (modulesData || []) as CourseModule[];
      setModules(fetchedModules);
      setExpandedModules(new Set(fetchedModules.map((m) => m.id)));

      // Set first lesson as current
      if (fetchedLessons.length > 0) {
        setCurrentLesson(fetchedLessons[0]);
      }

      setLoading(false);
    };

    load();
  }, [courseId, user]);

  // Resolve Panda Video embed URL when lesson changes
  useEffect(() => {
    if (!currentLesson) {
      setPandaEmbedUrl(null);
      return;
    }

    if (currentLesson.panda_video_id) {
      // Panda Video embed
      setPandaEmbedUrl(`https://player-vz-7b95be00-d0e.tv.pandavideo.com.br/embed/?v=${currentLesson.panda_video_id}`);
    } else {
      setPandaEmbedUrl(null);
    }
  }, [currentLesson]);

  const toggleModule = (id: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const markComplete = (lessonId: string) => {
    setCompletedLessons((prev) => {
      const next = new Set(prev);
      next.add(lessonId);
      return next;
    });
    // Update progress
    if (user && courseId && lessons.length > 0) {
      const newCompleted = completedLessons.size + 1;
      const percent = Math.round((newCompleted / lessons.length) * 100);
      updateEnrollmentProgress(courseId, user.id, percent);
    }
  };

  const selectLesson = (lesson: Lesson) => {
    setCurrentLesson(lesson);
  };

  const goToNextLesson = () => {
    if (!currentLesson) return;
    const idx = lessons.findIndex((l) => l.id === currentLesson.id);
    if (idx < lessons.length - 1) {
      markComplete(currentLesson.id);
      setCurrentLesson(lessons[idx + 1]);
    }
  };

  const progressPercent = useMemo(() => {
    if (lessons.length === 0) return 0;
    return Math.round((completedLessons.size / lessons.length) * 100);
  }, [completedLessons, lessons]);

  const hasModules = modules.length > 0;
  const getLessonsForModule = (moduleId: string) => lessons.filter((l) => l.module_id === moduleId);
  const unassignedLessons = lessons.filter((l) => !l.module_id);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isEnrolled) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 p-8">
        <Lock className="h-16 w-16 text-muted-foreground" />
        <h1 className="text-2xl font-bold text-foreground">Acesso Restrito</h1>
        <p className="text-muted-foreground text-center max-w-md">
          Você precisa estar matriculado neste curso para acessar as aulas.
        </p>
        <Button onClick={() => navigate('/app')} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar ao Início
        </Button>
      </div>
    );
  }

  const renderLessonItem = (lesson: Lesson, index: number) => {
    const isActive = currentLesson?.id === lesson.id;
    const isCompleted = completedLessons.has(lesson.id);

    return (
      <button
        key={lesson.id}
        onClick={() => selectLesson(lesson)}
        className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
          isActive
            ? 'bg-primary/15 border border-primary/30'
            : 'hover:bg-muted/50 border border-transparent'
        }`}
      >
        <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
          isCompleted
            ? 'bg-green-500/20 text-green-500'
            : isActive
            ? 'bg-primary/20 text-primary'
            : 'bg-muted text-muted-foreground'
        }`}>
          {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium truncate ${isActive ? 'text-primary' : 'text-foreground'}`}>
            {lesson.title}
          </p>
          {lesson.duration_seconds && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <Clock className="h-3 w-3" />
              {formatDuration(lesson.duration_seconds)}
            </p>
          )}
        </div>
        {isActive && !isCompleted && (
          <Play className="h-4 w-4 text-primary flex-shrink-0" />
        )}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Bar */}
      <header className="h-14 border-b border-border bg-background/95 backdrop-blur flex items-center px-4 gap-4 z-50">
        <Button variant="ghost" size="sm" onClick={() => navigate('/app')} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Voltar</span>
        </Button>
        <Separator orientation="vertical" className="h-6" />
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-semibold truncate">{course?.title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
            <span>{progressPercent}% concluído</span>
          </div>
          <Progress value={progressPercent} className="w-24 h-2" />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Video Area */}
        <div className="flex-1 flex flex-col">
          <div className="relative w-full bg-black" style={{ aspectRatio: '16/9' }}>
            {currentLesson ? (
              <>
                {/* Panda Video iframe */}
                {pandaEmbedUrl ? (
                  <iframe
                    src={pandaEmbedUrl}
                    className="absolute inset-0 w-full h-full"
                    allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : currentLesson.video_url ? (
                  <video
                    key={currentLesson.id}
                    src={currentLesson.video_url}
                    className="absolute inset-0 w-full h-full"
                    controls
                    autoPlay
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-muted-foreground">
                    <Play className="h-16 w-16" />
                    <p className="text-sm">Vídeo será disponibilizado em breve</p>
                    <p className="text-xs">Integração Panda Vídeos pendente</p>
                  </div>
                )}
              </>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                <p>Selecione uma aula para começar</p>
              </div>
            )}
          </div>

          {/* Lesson Info below video */}
          {currentLesson && (
            <motion.div
              key={currentLesson.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 border-t border-border"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <h2 className="text-xl font-bold text-foreground">{currentLesson.title}</h2>
                <div className="flex gap-2 flex-shrink-0">
                  {!completedLessons.has(currentLesson.id) && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => markComplete(currentLesson.id)}
                      className="gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Concluir
                    </Button>
                  )}
                  <Button size="sm" onClick={goToNextLesson} className="gap-2">
                    Próxima Aula
                    <Play className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <Tabs defaultValue="description" className="w-full">
                <TabsList className="bg-muted/50">
                  <TabsTrigger value="description">Sobre</TabsTrigger>
                  <TabsTrigger value="rating">⭐ Avaliar</TabsTrigger>
                  <TabsTrigger value="questions">💬 Perguntas</TabsTrigger>
                </TabsList>
                <TabsContent value="description" className="mt-4">
                  {currentLesson.description ? (
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {currentLesson.description}
                    </p>
                  ) : (
                    <p className="text-muted-foreground text-sm italic">Sem descrição para esta aula.</p>
                  )}
                </TabsContent>
                <TabsContent value="rating" className="mt-4">
                  <LessonRating lessonId={currentLesson.id} />
                </TabsContent>
                <TabsContent value="questions" className="mt-4">
                  <LessonQuestions
                    lessonId={currentLesson.id}
                    isCreator={course?.creator_id === user?.id}
                  />
                </TabsContent>
              </Tabs>
            </motion.div>
          )}
        </div>

        {/* Sidebar - Lesson List */}
        <aside className="hidden lg:flex flex-col w-80 xl:w-96 border-l border-border bg-card">
          <div className="p-4 border-b border-border">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              Conteúdo do Curso
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              {completedLessons.size}/{lessons.length} aulas concluídas
            </p>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-3 space-y-1">
              {hasModules ? (
                <>
                  {modules.map((mod) => {
                    const modLessons = getLessonsForModule(mod.id);
                    const isExpanded = expandedModules.has(mod.id);
                    const modCompleted = modLessons.filter((l) => completedLessons.has(l.id)).length;

                    return (
                      <div key={mod.id} className="mb-2">
                        <button
                          onClick={() => toggleModule(mod.id)}
                          className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-muted/50 transition-colors text-left"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-foreground truncate">{mod.title}</p>
                            <p className="text-[10px] text-muted-foreground">
                              {modCompleted}/{modLessons.length} aulas
                            </p>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                          )}
                        </button>
                        {isExpanded && (
                          <div className="ml-2 space-y-0.5">
                            {modLessons.map((l, i) => renderLessonItem(l, i))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {unassignedLessons.length > 0 && (
                    <div className="space-y-0.5">
                      {unassignedLessons.map((l, i) => renderLessonItem(l, i))}
                    </div>
                  )}
                </>
              ) : (
                lessons.map((l, i) => renderLessonItem(l, i))
              )}
            </div>
          </ScrollArea>
        </aside>
      </div>
    </div>
  );
}
