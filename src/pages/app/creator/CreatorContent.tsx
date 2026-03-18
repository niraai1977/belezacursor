import { useState, useEffect } from 'react';
// Layout provided by CreatorLayoutOutlet
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Video, FileText, Loader2, Clock, Layers, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface CourseData {
  id: string;
  title: string;
  cover_url: string | null;
  status: string;
}

interface ModuleData {
  id: string;
  title: string;
  cover_url: string | null;
  sort_order: number;
  course_id: string;
}

interface LessonData {
  id: string;
  title: string;
  video_url: string | null;
  video_filename: string | null;
  video_size: number | null;
  duration_seconds: number | null;
  sort_order: number;
  status: string;
  course_id: string;
  module_id: string | null;
}

function formatSize(bytes: number | null): string {
  if (!bytes) return '--';
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return '--';
  const m = Math.floor(seconds / 60);
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}min` : `${m}min`;
}

export default function CreatorContent() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<CourseData[]>([]);
  const [modules, setModules] = useState<ModuleData[]>([]);
  const [lessons, setLessons] = useState<LessonData[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set());
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) return;
    const fetchAll = async () => {
      const { data: coursesData } = await supabase
        .from('courses')
        .select('id, title, cover_url, status')
        .eq('creator_id', user.id)
        .order('created_at', { ascending: false });

      if (!coursesData || coursesData.length === 0) {
        setLoading(false);
        return;
      }

      setCourses(coursesData);
      const courseIds = coursesData.map(c => c.id);

      // Expand all courses by default
      setExpandedCourses(new Set(courseIds));

      const [lessonsRes, modulesRes] = await Promise.all([
        supabase.from('lessons').select('id, title, video_url, video_filename, video_size, duration_seconds, sort_order, status, course_id, module_id').in('course_id', courseIds).order('sort_order'),
        supabase.from('course_modules').select('id, title, cover_url, sort_order, course_id').in('course_id', courseIds).order('sort_order'),
      ]);

      setLessons((lessonsRes.data as any) || []);
      const mods = (modulesRes.data as any) || [];
      setModules(mods);
      setExpandedModules(new Set(mods.map((m: any) => m.id)));
      setLoading(false);
    };
    fetchAll();
  }, [user]);

  const totalVideos = lessons.filter(l => l.video_url).length;
  const totalSize = lessons.reduce((a, l) => a + (l.video_size || 0), 0);
  const totalDuration = lessons.reduce((a, l) => a + (l.duration_seconds || 0), 0);

  const getLessonsForCourse = (courseId: string) => lessons.filter(l => l.course_id === courseId);
  const getModulesForCourse = (courseId: string) => modules.filter(m => m.course_id === courseId);
  const getLessonsForModule = (moduleId: string) => lessons.filter(l => l.module_id === moduleId);
  const getUnassignedLessons = (courseId: string) => lessons.filter(l => l.course_id === courseId && !l.module_id);

  const toggleCourse = (id: string) => {
    setExpandedCourses(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleModule = (id: string) => {
    setExpandedModules(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const renderLesson = (lesson: LessonData, index: number) => (
    <div key={lesson.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/50">
      <div className="flex items-center gap-3">
        <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">{index + 1}</div>
        <div>
          <p className="font-medium text-sm">{lesson.title}</p>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {lesson.video_filename && <span>{lesson.video_filename}</span>}
            {lesson.video_size ? <span>{formatSize(lesson.video_size)}</span> : null}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {lesson.duration_seconds ? (
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" />{formatDuration(lesson.duration_seconds)}
          </span>
        ) : null}
        <Badge variant="outline" className={lesson.status === 'ready' ? 'text-green-500 border-green-500/30' : 'text-yellow-500 border-yellow-500/30'}>
          {lesson.status === 'ready' ? 'Pronto' : lesson.status}
        </Badge>
      </div>
    </div>
  );

  return (
    <>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Conteúdo</h1>
          <p className="text-muted-foreground">Gerencie todos os materiais dos seus cursos.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { icon: Video, label: 'Videoaulas', value: totalVideos.toString() },
            { icon: BookOpen, label: 'Total de Aulas', value: lessons.length.toString() },
            { icon: FileText, label: 'Tamanho Total', value: formatSize(totalSize) },
            { icon: Clock, label: 'Duração Total', value: formatDuration(totalDuration) },
          ].map((s) => (
            <Card key={s.label} className="bg-card border-border/50">
              <CardContent className="flex items-center gap-3 p-5">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <s.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <p className="text-xl font-bold">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : courses.length === 0 ? (
          <Card className="bg-card border-border/50">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <Video className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhum conteúdo ainda</h3>
              <p className="text-muted-foreground">Crie um curso e adicione videoaulas para vê-las aqui.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {courses.map((course) => {
              const courseLessons = getLessonsForCourse(course.id);
              const courseModules = getModulesForCourse(course.id);
              const unassigned = getUnassignedLessons(course.id);
              const isExpanded = expandedCourses.has(course.id);
              const courseDuration = courseLessons.reduce((a, l) => a + (l.duration_seconds || 0), 0);
              const courseSize = courseLessons.reduce((a, l) => a + (l.video_size || 0), 0);

              return (
                <Card key={course.id} className="bg-card border-border/50 overflow-hidden">
                  {/* Course header - clickable */}
                  <button
                    className="w-full flex items-center gap-4 p-5 hover:bg-muted/20 transition-colors text-left"
                    onClick={() => toggleCourse(course.id)}
                  >
                    {course.cover_url && (
                      <img src={course.cover_url} alt={course.title} className="h-14 w-20 rounded-lg object-cover flex-shrink-0 border border-border/50" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <BookOpen className="h-4 w-4 text-primary flex-shrink-0" />
                        <h3 className="font-semibold truncate">{course.title}</h3>
                        <Badge variant="outline" className="text-[10px] flex-shrink-0">
                          {course.status === 'published' ? 'Publicado' : 'Rascunho'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{courseLessons.length} aula(s)</span>
                        {courseModules.length > 0 && <span>{courseModules.length} módulo(s)</span>}
                        <span>{formatSize(courseSize)}</span>
                        <span>{formatDuration(courseDuration)}</span>
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp className="h-5 w-5 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0" />}
                  </button>

                  {/* Expanded content */}
                  {isExpanded && (
                    <CardContent className="pt-0 pb-5 px-5 space-y-4">
                      {courseLessons.length === 0 ? (
                        <div className="text-center py-6 text-sm text-muted-foreground">
                          Nenhuma aula neste curso ainda.
                        </div>
                      ) : courseModules.length > 0 ? (
                        <>
                          {/* Render modules */}
                          {courseModules.map((mod) => {
                            const modLessons = getLessonsForModule(mod.id);
                            const isModExpanded = expandedModules.has(mod.id);
                            return (
                              <div key={mod.id} className="rounded-xl border border-border overflow-hidden">
                                <button
                                  className="w-full flex items-center gap-3 p-3 hover:bg-muted/20 transition-colors text-left"
                                  onClick={() => toggleModule(mod.id)}
                                >
                                  {mod.cover_url ? (
                                    <img src={mod.cover_url} alt={mod.title} className="h-10 w-16 rounded-md object-cover flex-shrink-0 border border-border/50" />
                                  ) : (
                                    <div className="h-10 w-16 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                                      <Layers className="h-4 w-4 text-primary" />
                                    </div>
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold truncate">{mod.title}</p>
                                    <p className="text-xs text-muted-foreground">{modLessons.length} aula(s)</p>
                                  </div>
                                  <Badge variant="secondary" className="text-[10px] flex-shrink-0">{modLessons.length} aula(s)</Badge>
                                  {isModExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
                                </button>
                                {isModExpanded && modLessons.length > 0 && (
                                  <div className="px-3 pb-3 space-y-2">
                                    {modLessons.map((l, i) => renderLesson(l, i))}
                                  </div>
                                )}
                              </div>
                            );
                          })}

                          {/* Unassigned lessons */}
                          {unassigned.length > 0 && (
                            <div className="space-y-2">
                              <p className="text-xs font-semibold text-muted-foreground px-1">Aulas sem módulo</p>
                              {unassigned.map((l, i) => renderLesson(l, i))}
                            </div>
                          )}
                        </>
                      ) : (
                        /* No modules - flat list */
                        <div className="space-y-2">
                          {courseLessons.map((l, i) => renderLesson(l, i))}
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
