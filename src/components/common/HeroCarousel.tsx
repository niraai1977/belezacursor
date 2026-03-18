import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Info, ChevronLeft, ChevronRight, Sparkles, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CourseDetailModal, type CourseDetail } from './CourseDetailModal';
import { RealCourseDetailModal } from './RealCourseDetailModal';
import { CoursePreviewModal } from './CoursePreviewModal';
import { type PublishedCourse, formatCourseDuration } from '@/hooks/useCourses';
import { type HeroCarouselConfig, type HeroSlideConfig } from '@/hooks/useTenantBranding';

interface HeroSlide {
  id: string;
  image: string;
  title: string;
  instructor: string;
  description: string;
  category: string;
  isNew?: boolean;
  duration: string;
  isReal?: boolean;
  previewUrl?: string | null;
  price?: number | null;
  courseDetail?: CourseDetail;
  realCourse?: PublishedCourse;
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

function getCatLabel(cat: string): string {
  if (cat.startsWith('outros:')) return cat.replace('outros:', '');
  return categoryLabels[cat] || cat;
}

function realCourseToSlide(course: PublishedCourse, isFeatured: boolean): HeroSlide {
  return {
    id: course.id,
    image: course.cover_url || '',
    title: course.title,
    instructor: course.creator_name || 'Instrutor(a)',
    description: course.description || `Curso de ${getCatLabel(course.category)} • ${course.level}`,
    category: getCatLabel(course.category),
    isNew: isFeatured,
    duration: formatCourseDuration(course.total_duration_seconds) || '',
    isReal: true,
    previewUrl: course.preview_url,
    price: course.price,
    realCourse: course,
  };
}

/* ── Empty state component ── */

function HeroEmptyState({ className }: { className?: string }) {
  return (
    <div className={cn('relative w-full h-[70vh] min-h-[480px] sm:h-[70vh] sm:min-h-[450px] md:h-[75vh] md:min-h-[550px] lg:h-[85vh] lg:min-h-[600px] overflow-hidden', className)}>
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.08),transparent_60%)]" />

      {/* Subtle pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--foreground)) 1px, transparent 0)',
        backgroundSize: '40px 40px',
      }} />

      <div className="relative z-10 h-full flex items-center justify-center">
        <div className="text-center max-w-lg px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="mx-auto w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-10 w-10 text-primary" />
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl md:text-5xl font-black tracking-tight text-foreground">
                Em breve, novos conteúdos
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-md mx-auto">
                Estamos preparando uma seleção exclusiva de cursos para você. Volte em breve para conferir as novidades!
              </p>
            </div>

            <div className="flex items-center justify-center gap-3">
              <Button size="lg" variant="secondary" className="gap-2 font-semibold" asChild>
                <Link to="/app/marketplace">
                  <BookOpen className="h-5 w-5" />
                  Explorar Marketplace
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/* ── Main component ── */

interface SimpleHeroFallback {
  title?: string;
  subtitle?: string;
  description?: string;
  image_url?: string;
  overlay_opacity?: number;
  preview_url?: string;
  author_name?: string;
  long_description?: string;
  modules_count?: number;
  duration?: string;
  level?: string;
  category?: string;
}

interface HeroCarouselProps {
  autoPlayInterval?: number;
  className?: string;
  realCourses?: PublishedCourse[];
  featuredCourses?: PublishedCourse[];
  heroCarouselConfig?: HeroCarouselConfig;
  simpleHeroFallback?: SimpleHeroFallback;
  isLoading?: boolean;
}

export function HeroCarousel({ 
  autoPlayInterval: defaultInterval = 7000,
  className,
  realCourses = [],
  featuredCourses = [],
  heroCarouselConfig,
  simpleHeroFallback,
  isLoading = false,
}: HeroCarouselProps) {
  const autoPlayInterval = heroCarouselConfig?.auto_play_interval || defaultInterval;

  const slides = useMemo(() => {
    const realSlides = featuredCourses.length > 0
      ? featuredCourses.map((c) => realCourseToSlide(c, true))
      : realCourses.slice(0, 5).map((c) => realCourseToSlide(c, false));

    // If tenant has configured hero slides, prioritize them and merge with automáticos when needed
    if (heroCarouselConfig?.slides?.length) {
      const configuredSlides = heroCarouselConfig.slides
        .filter(s => s.visible)
        .sort((a, b) => a.order - b.order)
        .map(slideConfig => {
          const course = realCourses.find(c => c.id === slideConfig.course_id);

          // Allow custom slides even when the linked course is missing
          const baseSlide: HeroSlide = course
            ? realCourseToSlide(course, true)
            : {
                id: slideConfig.id,
                image: slideConfig.custom_cover_url || '',
                title: slideConfig.title_override || 'Conteúdo em destaque',
                instructor: slideConfig.instructor_override || 'Instrutor(a)',
                description: slideConfig.description_override || 'Novo conteúdo em breve.',
                category: slideConfig.segment_override || '',
                isNew: slideConfig.is_new ?? !!slideConfig.badge_text,
                duration: '',
                isReal: false,
                previewUrl: slideConfig.custom_preview_url || simpleHeroFallback?.preview_url || null,
              };

          return {
            ...baseSlide,
            id: course?.id || slideConfig.id,
            image: slideConfig.custom_cover_url || baseSlide.image,
            previewUrl: slideConfig.custom_preview_url || baseSlide.previewUrl || simpleHeroFallback?.preview_url || null,
            title: slideConfig.title_override || baseSlide.title,
            description: slideConfig.description_override || baseSlide.description,
            instructor: slideConfig.instructor_override || baseSlide.instructor,
            category: slideConfig.segment_override || baseSlide.category,
            isNew: slideConfig.is_new ?? !!slideConfig.badge_text,
            badgeText: slideConfig.badge_text || ((slideConfig.is_new ?? false) ? 'NOVO' : 'DESTAQUE'),
            ctaPrimaryText: slideConfig.cta_primary_text || 'Assistir',
            ctaSecondaryText: slideConfig.cta_secondary_text || 'Mais Info',
            realCourse: course || undefined,
          };
        })
        .filter(slide => Boolean(slide.image || slide.title)) as (HeroSlide & { ctaPrimaryText?: string; ctaSecondaryText?: string })[];

      // ALWAYS merge: manual slides first, then automatic (no duplicates)
      const configuredIds = new Set(configuredSlides.map(s => s.id));
      const automaticSlides = realSlides.filter(s => !configuredIds.has(s.id));
      const mergedSlides = [...configuredSlides, ...automaticSlides];
      const maxSlides = heroCarouselConfig.max_slides || 20;

      if (mergedSlides.length > 0) return mergedSlides.slice(0, maxSlides);
    }

    // If no courses at all, use simple hero fallback from tenant settings
    if (realSlides.length === 0 && simpleHeroFallback?.title) {
      const fallbackModules: { title: string; duration: string; lessons: number }[] = [];
      if (simpleHeroFallback.modules_count && simpleHeroFallback.modules_count > 0) {
        for (let i = 1; i <= simpleHeroFallback.modules_count; i++) {
          fallbackModules.push({ title: `Módulo ${i}`, duration: '', lessons: 0 });
        }
      }
      return [{
        id: 'simple-hero-fallback',
        image: simpleHeroFallback.image_url || '',
        title: simpleHeroFallback.title,
        instructor: simpleHeroFallback.author_name || '',
        description: simpleHeroFallback.subtitle || simpleHeroFallback.description || '',
        category: simpleHeroFallback.category || '',
        isNew: false,
        duration: simpleHeroFallback.duration || '',
        isReal: false,
        previewUrl: simpleHeroFallback.preview_url || null,
        courseDetail: {
          id: 0,
          title: simpleHeroFallback.title,
          image: simpleHeroFallback.image_url || '',
          instructor: simpleHeroFallback.author_name || '',
          duration: simpleHeroFallback.duration || '',
          category: simpleHeroFallback.category || '',
          description: simpleHeroFallback.subtitle || simpleHeroFallback.description || '',
          longDescription: simpleHeroFallback.long_description || simpleHeroFallback.description || '',
          modules: fallbackModules,
          objectives: [],
          requirements: [],
          rating: 0,
          students: 0,
          level: (simpleHeroFallback.level as any) || 'Iniciante',
          certificate: false,
          lastUpdated: new Date().toISOString().split('T')[0],
          language: 'Português',
        },
      }];
    }

    return realSlides;
  }, [realCourses, featuredCourses, heroCarouselConfig, simpleHeroFallback]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<CourseDetail | null>(null);
  const [selectedRealCourse, setSelectedRealCourse] = useState<PublishedCourse | null>(null);
  const [isRealModalOpen, setIsRealModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState<{ title: string; category: string; videoUrl: string | null; coverImage: string; instructor?: string; price?: number | null } | null>(null);
  const [imageLoadFailed, setImageLoadFailed] = useState<Record<string, boolean>>({});
  const isPausedRef = useRef(false);

  const safeCurrentIndex = currentIndex >= slides.length ? 0 : currentIndex;

  useEffect(() => {
    if (slides.length === 0) {
      setCurrentIndex(0);
      return;
    }

    if (currentIndex > slides.length - 1) {
      setCurrentIndex(slides.length - 1);
    }
  }, [currentIndex, slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;

    const timer = window.setInterval(() => {
      if (!isPausedRef.current) {
        setDirection(1);
        setCurrentIndex((prev) => (prev >= slides.length - 1 ? 0 : prev + 1));
      }
    }, autoPlayInterval);

    return () => window.clearInterval(timer);
  }, [slides.length, autoPlayInterval]);

  // Show nothing while loading to prevent flash of empty state
  if (isLoading) {
    return (
      <div className={cn('relative w-full h-[70vh] min-h-[480px] sm:h-[70vh] sm:min-h-[450px] md:h-[75vh] md:min-h-[550px] lg:h-[85vh] lg:min-h-[600px] overflow-hidden bg-background', className)}>
        <div className="h-full flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  // Show empty state when no slides
  if (slides.length === 0) {
    return <HeroEmptyState className={className} />;
  }

  const openCourseModal = (course?: CourseDetail) => {
    if (!course) return;
    setSelectedCourse(course);
    setIsModalOpen(true);
    isPausedRef.current = true;
  };

  const openPreview = (slide: HeroSlide) => {
    setPreviewData({
      title: slide.title,
      category: slide.category,
      videoUrl: slide.previewUrl || null,
      coverImage: slide.image,
      instructor: slide.instructor,
      price: slide.price ?? null,
    });
    setIsPreviewOpen(true);
    isPausedRef.current = true;
  };

  const goToSlide = (index: number) => {
    setDirection(index > safeCurrentIndex ? 1 : -1);
    setCurrentIndex(index);
  };

  const goToPrevious = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const slideVariants = {
    enter: (direction: number) => ({ x: direction > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { zIndex: 1, x: 0, opacity: 1 },
    exit: (direction: number) => ({ zIndex: 0, x: direction < 0 ? '100%' : '-100%', opacity: 0 }),
  };

  const currentSlide = slides[safeCurrentIndex];

  return (
    <div className={cn('relative w-full h-[70vh] min-h-[480px] sm:h-[70vh] sm:min-h-[450px] md:h-[75vh] md:min-h-[550px] lg:h-[85vh] lg:min-h-[600px] overflow-hidden', className)}>
      {/* Background Image Carousel */}
      <AnimatePresence initial={false} custom={direction} mode="sync">
        <motion.div
          key={safeCurrentIndex}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: 'tween', duration: 0.6, ease: 'easeInOut' },
            opacity: { duration: 0.4 },
          }}
          className="absolute inset-0"
        >
          {currentSlide.image && !imageLoadFailed[currentSlide.id] ? (
            <img
              src={currentSlide.image}
              alt={currentSlide.title}
              className="h-full w-full object-cover object-center md:object-top"
              onError={() => setImageLoadFailed((prev) => ({ ...prev, [currentSlide.id]: true }))}
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-primary/20 via-background to-background" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 h-full flex items-end pb-20 sm:pb-28 md:items-center md:pb-0">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={safeCurrentIndex}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                {/* Badges */}
                <div className="flex items-center gap-3 mb-4">
                  {currentSlide.isNew && (
                    <span className="px-3 py-1 text-xs font-bold bg-primary text-primary-foreground rounded">
                      {(currentSlide as any).badgeText || 'DESTAQUE'}
                    </span>
                  )}
                  {currentSlide.category && currentSlide.category.toLowerCase() !== ((currentSlide as any).badgeText || 'destaque').toLowerCase() && (
                    <span className="px-3 py-1 text-xs font-medium bg-muted/80 text-foreground rounded backdrop-blur-sm">
                      {currentSlide.category}
                    </span>
                  )}
                  {currentSlide.duration && (
                    <span className="text-sm text-muted-foreground">
                      {currentSlide.duration}
                    </span>
                  )}
                </div>

                <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-2 leading-tight tracking-tight text-foreground line-clamp-2">
                  {currentSlide.title}
                </h1>

                {currentSlide.instructor && (
                  <p className="text-lg text-primary font-semibold mb-4">
                    com {currentSlide.instructor}
                  </p>
                )}

                <p className="text-xs sm:text-base md:text-lg text-muted-foreground mb-5 sm:mb-8 max-w-xl leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {currentSlide.description}
                </p>

                <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
                  <Button 
                    size="default"
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold gap-2 px-5 sm:px-8 text-sm sm:text-base"
                    onClick={() => openPreview(currentSlide)}
                  >
                    <Play className="h-4 w-4 sm:h-5 sm:w-5 fill-current" />
                    {(currentSlide as any).ctaPrimaryText || 'Assistir'}
                  </Button>
                  <Button
                    size="default"
                    variant="secondary"
                    className="font-semibold gap-2 bg-muted/80 backdrop-blur-sm hover:bg-muted text-sm sm:text-base"
                    onClick={() => {
                      const slide = currentSlide as HeroSlide;
                      if (slide.realCourse) {
                        setSelectedRealCourse(slide.realCourse);
                        setIsRealModalOpen(true);
                        isPausedRef.current = true;
                      } else if (slide.isReal && slide.id) {
                        // Build a minimal PublishedCourse from slide data for the detail modal
                        const minimalCourse: PublishedCourse = {
                          id: slide.id,
                          title: slide.title,
                          category: slide.category || '',
                          level: '',
                          price: null,
                          cover_url: slide.image || null,
                          preview_url: slide.previewUrl || null,
                          created_at: '',
                          creator_id: '',
                          creator_name: slide.instructor,
                          description: slide.description || null,
                          published_at: null,
                          total_duration_seconds: 0,
                          lesson_count: 0,
                          module_count: 0,
                        };
                        setSelectedRealCourse(minimalCourse);
                        setIsRealModalOpen(true);
                        isPausedRef.current = true;
                      } else if (slide.courseDetail) {
                        openCourseModal(slide.courseDetail);
                      } else {
                        // Last resort: build minimal course from any slide
                        const fallbackCourse: PublishedCourse = {
                          id: slide.id,
                          title: slide.title,
                          category: slide.category || '',
                          level: '',
                          price: null,
                          cover_url: slide.image || null,
                          preview_url: slide.previewUrl || null,
                          created_at: '',
                          creator_id: '',
                          creator_name: slide.instructor,
                          description: slide.description || null,
                          published_at: null,
                          total_duration_seconds: 0,
                          lesson_count: 0,
                          module_count: 0,
                        };
                        setSelectedRealCourse(fallbackCourse);
                        setIsRealModalOpen(true);
                        isPausedRef.current = true;
                      }
                    }}
                  >
                    <Info className="h-4 w-4 sm:h-5 sm:w-5" />
                    {(currentSlide as any).ctaSecondaryText || 'Mais Info'}
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      {slides.length > 1 && (
        <div className="absolute right-4 sm:right-6 bottom-20 sm:bottom-24 flex items-center gap-2 sm:gap-3 z-20">
          <Button variant="ghost" size="icon" className="h-9 w-9 sm:h-11 sm:w-11 rounded-full bg-background/30 hover:bg-background/50 text-foreground backdrop-blur-sm border border-foreground/10" onClick={goToPrevious}>
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 sm:h-11 sm:w-11 rounded-full bg-background/30 hover:bg-background/50 text-foreground backdrop-blur-sm border border-foreground/10" onClick={goToNext}>
            <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </div>
      )}

      {/* Dots Indicator */}
      {slides.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={cn(
                'transition-all duration-300 rounded-full',
                index === safeCurrentIndex ? 'w-8 h-2 bg-primary' : 'w-2 h-2 bg-foreground/40 hover:bg-foreground/60'
              )}
              aria-label={`Ir para slide ${index + 1}`}
            />
          ))}
        </div>
      )}


      {/* Course Detail Modal */}
      <CourseDetailModal 
        course={selectedCourse} 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); isPausedRef.current = false; }} 
      />

      {/* Real Course Detail Modal */}
      <RealCourseDetailModal
        course={selectedRealCourse}
        isOpen={isRealModalOpen}
        onClose={() => { setIsRealModalOpen(false); isPausedRef.current = false; }}
      />

      {/* Course Preview Modal */}
      {previewData && (
        <CoursePreviewModal
          isOpen={isPreviewOpen}
          onClose={() => { setIsPreviewOpen(false); isPausedRef.current = false; }}
          title={previewData.title}
          category={previewData.category}
          videoUrl={previewData.videoUrl}
          coverImage={previewData.coverImage}
          instructor={previewData.instructor}
          price={previewData.price}
        />
      )}
    </div>
  );
}
