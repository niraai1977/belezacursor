import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
// Layout provided by SubscriberLayoutOutlet
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  BookOpen,
  Play,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useMyEnrollments } from '@/hooks/useEnrollments';
import { RealCourseDetailModal } from '@/components/common/RealCourseDetailModal';
import { type PublishedCourse } from '@/hooks/useCourses';

const categoryLabels: Record<string, string> = {
  coloracao: 'Coloração', cortes: 'Cortes', penteados: 'Penteados',
  tratamentos: 'Tratamentos', maquiagem: 'Maquiagem', unhas: 'Unhas',
  skincare: 'Skincare', barbearia: 'Barbearia', extensoes: 'Extensões',
  'quimica-capilar': 'Química Capilar', visagismo: 'Visagismo',
  'design-sobrancelhas': 'Design de Sobrancelhas', cilios: 'Cílios',
  depilacao: 'Depilação', 'estetica-corporal': 'Estética Corporal',
  micropigmentacao: 'Micropigmentação', tricologia: 'Tricologia',
  'gestao-salao': 'Gestão de Salão', marketing: 'Marketing para Profissionais',
  'fotografia-beauty': 'Fotografia Beauty', gestao: 'Gestão', makeup: 'Makeup', nailart: 'Nail Art',
};

function getCategoryLabel(cat: string): string {
  if (cat.startsWith('outros:')) return cat.replace('outros:', '');
  return categoryLabels[cat] || cat;
}

export default function MyCourses() {
  const navigate = useNavigate();
  const { data: enrollments, isLoading } = useMyEnrollments();
  const [selectedCourse, setSelectedCourse] = useState<PublishedCourse | null>(null);

  const enrolledCourses = useMemo(() => {
    if (!enrollments) return [];
    return enrollments
      .filter((e) => e.course)
      .map((e) => ({
        ...e.course!,
        progress_percent: e.progress_percent,
        enrolled_at: e.enrolled_at,
        total_duration_seconds: 0,
        lesson_count: 0,
        module_count: 0,
        created_at: e.enrolled_at,
        published_at: null,
        preview_url: null,
      }));
  }, [enrollments]);

  const inProgress = useMemo(() => enrolledCourses.filter(c => (c.progress_percent ?? 0) > 0 && (c.progress_percent ?? 0) < 100), [enrolledCourses]);
  const completed = useMemo(() => enrolledCourses.filter(c => (c.progress_percent ?? 0) >= 100), [enrolledCourses]);
  const notStarted = useMemo(() => enrolledCourses.filter(c => (c.progress_percent ?? 0) === 0), [enrolledCourses]);

  const handleSelectCourse = (course: any) => {
    setSelectedCourse({
      id: course.id,
      title: course.title,
      category: course.category,
      level: course.level,
      price: course.price ?? null,
      cover_url: course.cover_url ?? null,
      preview_url: course.preview_url ?? null,
      created_at: course.created_at || '',
      creator_id: course.creator_id || '',
      description: course.description ?? null,
      published_at: course.published_at ?? null,
      total_duration_seconds: course.total_duration_seconds || 0,
      lesson_count: course.lesson_count || 0,
      module_count: course.module_count || 0,
    });
  };

  return (
    <>
      <div className="p-4 lg:p-6 space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-foreground mb-1">Meus Cursos</h1>
          <p className="text-muted-foreground">Todos os cursos que você adquiriu</p>
        </motion.div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : enrolledCourses.length === 0 ? (
          <Card className="bg-surface-1 border-border">
            <CardContent className="py-12 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Nenhum curso adquirido</h3>
              <p className="text-sm text-muted-foreground mb-4 max-w-md mx-auto">
                Você ainda não possui nenhum curso. Explore o marketplace e comece sua jornada de aprendizado!
              </p>
              <Link to="/app/marketplace">
                <Button className="gap-2">
                  <ShoppingBag className="h-4 w-4" />
                  Explorar Marketplace
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* In Progress */}
            {inProgress.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Play className="h-5 w-5 text-primary" />
                  Em Andamento ({inProgress.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {inProgress.map((course) => (
                    <CourseCard key={course.id} course={course} onSelect={handleSelectCourse} onPlay={() => navigate(`/app/course/${course.id}`)} />
                  ))}
                </div>
              </section>
            )}

            {/* Not Started */}
            {notStarted.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  Não Iniciados ({notStarted.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {notStarted.map((course) => (
                    <CourseCard key={course.id} course={course} onSelect={handleSelectCourse} onPlay={() => navigate(`/app/course/${course.id}`)} />
                  ))}
                </div>
              </section>
            )}

            {/* Completed */}
            {completed.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  Concluídos ({completed.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {completed.map((course) => (
                    <CourseCard key={course.id} course={course} onSelect={handleSelectCourse} onPlay={() => navigate(`/app/course/${course.id}`)} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      <RealCourseDetailModal
        course={selectedCourse}
        isOpen={!!selectedCourse}
        onClose={() => setSelectedCourse(null)}
        isFeatured={false}
      />
    </>
  );
}

function CourseCard({ course, onSelect, onPlay }: { course: any; onSelect: (c: any) => void; onPlay: () => void }) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.15 }}>
      <Card className="bg-surface-1 border-border overflow-hidden group cursor-pointer" onClick={() => onSelect(course)}>
        <div className="relative aspect-video">
          {course.cover_url ? (
            <img src={course.cover_url} alt={course.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <BookOpen className="h-8 w-8 text-primary/50" />
            </div>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); onPlay(); }}
            className="absolute inset-0 flex items-center justify-center bg-background/40 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center">
              <Play className="h-5 w-5 text-primary-foreground ml-0.5" />
            </div>
          </button>
          {(course.progress_percent ?? 0) >= 100 && (
            <Badge className="absolute top-2 right-2 bg-green-500 text-white border-0">Concluído</Badge>
          )}
        </div>
        <CardContent className="p-3 space-y-2">
          <h3 className="font-semibold text-sm text-foreground line-clamp-2">{course.title}</h3>
          <p className="text-xs text-muted-foreground">{getCategoryLabel(course.category)} • {course.level}</p>
          {course.progress_percent !== undefined && course.progress_percent > 0 && course.progress_percent < 100 && (
            <div className="space-y-1">
              <Progress value={course.progress_percent} className="h-1.5" />
              <p className="text-xs text-muted-foreground">{course.progress_percent}% concluído</p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
