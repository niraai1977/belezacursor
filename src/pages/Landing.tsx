import { useMemo, useState, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
  Logo,
  ThemeToggle,
  LanguageSelector,
  HeroCarousel,
  CourseRow,
  MentorCard,
  ProductCard,
  ContentRow,
} from '@/components/common';
import type { Course, Mentor, Product } from '@/components/common';
import { EventCard } from '@/components/common/EventCard';
import { CoursePreviewModal } from '@/components/common/CoursePreviewModal';
import { useFeaturedCourses, formatCourseDuration } from '@/hooks/useCourses';
import { useTopCourses } from '@/hooks/useTopCourses';
import { useUpcomingEvents } from '@/hooks/useEvents';
import { useActiveMentorships } from '@/hooks/useMentorships';
import { useActiveProducts } from '@/hooks/useProducts';
import { usePublicTenantBranding } from '@/hooks/usePublicTenantBranding';
import type { CustomCard } from '@/hooks/useTenantBranding';
import { Play, Users, ShoppingBag, Award, ArrowRight, Sparkles, GraduationCap, Store, Calendar, Plus } from 'lucide-react';

const features = [
  { icon: Play, title: 'Streaming', description: 'Cursos com experts' },
  { icon: Users, title: 'Comunidade', description: 'Networking premium' },
  { icon: ShoppingBag, title: 'Marketplace', description: 'Produtos exclusivos' },
  { icon: Award, title: 'Certificados', description: 'Reconhecimento oficial' },
];

const categoryLabels: Record<string, string> = {
  coloracao: 'Coloração', cortes: 'Cortes', penteados: 'Penteados', tratamentos: 'Tratamentos', maquiagem: 'Maquiagem', unhas: 'Unhas', skincare: 'Skincare',
  barbearia: 'Barbearia', extensoes: 'Extensões', 'quimica-capilar': 'Química Capilar', visagismo: 'Visagismo', depilacao: 'Depilação', 'estetica-corporal': 'Estética Corporal',
};

function getCatLabel(cat: string): string {
  if (cat.startsWith('outros:')) return cat.replace('outros:', '');
  return categoryLabels[cat] || cat;
}

export default function Landing() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { featured, courses: realCourses } = useFeaturedCourses();
  const { topCourses } = useTopCourses();
  const { events: upcomingEvents, loading: eventsLoading } = useUpcomingEvents();
  const { data: mentorships } = useActiveMentorships();
  const { data: products } = useActiveProducts();
  const { simple, branding, loading: brandingLoading } = usePublicTenantBranding();

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewCourse, setPreviewCourse] = useState<{
    title: string;
    category: string;
    videoUrl: string | null;
    coverImage: string;
    instructor: string;
    price: number | null;
  } | null>(null);

  const sectionsMap = useMemo(() => {
    const map = new Map<string, { title: string; visible: boolean; emoji?: string; custom_cards?: CustomCard[] }>();
    (branding.sections || []).forEach((s: any) => {
      map.set(s.id, { title: s.title, visible: s.visible !== false, emoji: s.emoji, custom_cards: s.custom_cards });
    });
    return map;
  }, [branding.sections]);

  const getCustomCards = (id: string): CustomCard[] => {
    return (sectionsMap.get(id)?.custom_cards || []).filter(c => c.visible);
  };

  const isVisible = (id: string, fallback = true) => sectionsMap.get(id)?.visible ?? fallback;
  const getTitle = (id: string, fallback: string) => {
    const conf = sectionsMap.get(id);
    if (!conf?.title) return fallback;
    return `${conf.emoji ? `${conf.emoji} ` : ''}${conf.title}`;
  };

  const realCourseRows: Course[] = realCourses.map((c, i) => ({
    id: i + 1000,
    title: c.title,
    image: c.cover_url || '',
    instructor: c.creator_name || 'Instrutor(a)',
    duration: formatCourseDuration(c.total_duration_seconds) || '',
    category: getCatLabel(c.category),
    isNew: featured.some((f) => f.id === c.id),
    previewUrl: c.preview_url || undefined,
    price: c.price,
    moduleCount: c.module_count,
  }));

  const featuredRows: Course[] = featured.map((c, i) => ({
    id: i + 2000,
    title: c.title,
    image: c.cover_url || '',
    instructor: c.creator_name || 'Instrutor(a)',
    duration: formatCourseDuration(c.total_duration_seconds) || '',
    category: getCatLabel(c.category),
    isNew: true,
    previewUrl: c.preview_url || undefined,
    price: c.price,
    moduleCount: c.module_count,
  }));

  const top10Real: Course[] = topCourses.map((c, i) => ({
    id: i + 3000,
    title: c.title,
    image: c.cover_url || '',
    instructor: c.creator_name || 'Instrutor(a)',
    duration: formatCourseDuration(c.total_duration_seconds) || '',
    category: getCatLabel(c.category),
    rank: i + 1,
    previewUrl: c.preview_url || undefined,
    price: c.price,
    moduleCount: c.module_count,
  }));

  const realMentors: Mentor[] = (mentorships || []).map((m, i) => ({
    id: i + 1,
    name: m.mentor_name || 'Mentor',
    image: m.cover_url || '',
    specialty: getCatLabel(m.category),
    rating: 0,
    sessions: 0,
    price: `R$ ${m.price.toFixed(0)}/sessão`,
    availability: `${m.duration_minutes}min`,
  }));

  const realProducts: Product[] = (products || []).map((p, i) => ({
    id: i + 1,
    name: p.title,
    image: p.cover_url || '',
    brand: (p as any).company_name || p.brand || '',
    price: `R$ ${Number(p.price).toFixed(2).replace('.', ',')}`,
    originalPrice: p.original_price && p.original_price > p.price ? `R$ ${Number(p.original_price).toFixed(2).replace('.', ',')}` : undefined,
    rating: p.rating || 0,
    isNew: p.is_new || false,
    discount: p.discount || 0,
  }));

  const handlePreview = (course: Course) => {
    setPreviewCourse({
      title: course.title,
      category: course.category,
      videoUrl: (course as any).previewUrl || null,
      coverImage: course.image,
      instructor: course.instructor,
      price: course.price ?? null,
    });
    setPreviewOpen(true);
  };

  const openCardLink = (link?: string, event?: MouseEvent) => {
    event?.stopPropagation();
    if (!link) return;
    if (link.startsWith('/')) {
      navigate(link);
      return;
    }
    window.open(link, '_blank', 'noopener,noreferrer');
  };

  const renderCustomCards = (sectionId: string) => {
    const cards = getCustomCards(sectionId);
    if (cards.length === 0) return null;
    return cards.map(card => (
      <motion.div
        key={`custom-${card.id}`}
        whileHover={{ scale: 1.05, zIndex: 20 }}
        transition={{ duration: 0.15 }}
        className="flex-shrink-0 w-[200px] md:w-[240px] group cursor-pointer relative"
        onClick={(event) => openCardLink(card.link, event)}
      >
        <div className="relative aspect-[16/9] rounded overflow-hidden bg-surface-1">
          {card.cover_url ? (
            <img src={card.cover_url} alt={card.title} className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <Play className="h-8 w-8 text-muted-foreground/50" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-200" />
          {card.badge_text && (
            <div className="absolute top-2 right-2 px-2 py-0.5 bg-primary text-primary-foreground text-[10px] font-bold rounded">{card.badge_text}</div>
          )}

          <div className="absolute inset-x-0 bottom-0 p-2 transform translate-y-full group-hover:translate-y-0 transition-transform duration-200">
            <div className="flex items-center gap-1">
              <button onClick={(event) => openCardLink(card.link, event)} className="h-8 w-8 rounded-full bg-foreground flex items-center justify-center hover:bg-foreground/90 transition-colors"><Play className="h-4 w-4 text-background fill-current ml-0.5" /></button>
              <button onClick={(event) => event.stopPropagation()} className="h-8 w-8 rounded-full bg-surface-2 border-2 border-muted-foreground/50 flex items-center justify-center hover:border-foreground transition-colors"><Plus className="h-4 w-4" /></button>
              <button onClick={(event) => event.stopPropagation()} className="h-8 w-8 rounded-full bg-surface-2 border-2 border-muted-foreground/50 flex items-center justify-center hover:border-foreground transition-colors"><Users className="h-4 w-4" /></button>
              <button onClick={(event) => openCardLink(card.link, event)} className="h-8 w-8 rounded-full bg-surface-2 border-2 border-muted-foreground/50 flex items-center justify-center hover:border-foreground transition-colors ml-auto"><ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
        <div className="mt-2">
          <h3 className="font-medium text-sm text-foreground truncate">{card.title}</h3>
          {card.instructor_name && <p className="text-xs text-muted-foreground">{card.instructor_name}</p>}
          {card.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{card.description}</p>}
        </div>
      </motion.div>
    ));
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-background/90 via-background/60 to-transparent">
        <div className="container mx-auto px-3 sm:px-6 h-12 sm:h-16 flex items-center justify-between">
          <Logo size="sm" />
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="hidden sm:block"><LanguageSelector /></div>
            <ThemeToggle />
            <Link to="/auth"><Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground text-xs sm:text-sm px-2 sm:px-3">{t('common.login')}</Button></Link>
            <Link to="/auth"><Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs sm:text-sm px-3 sm:px-4">{t('common.signup')}</Button></Link>
          </div>
        </div>
      </header>

      {(simple.hero_visible ?? true) && (
        <section className="pt-12 sm:pt-16">
          <HeroCarousel
            autoPlayInterval={(branding.hero_carousel as any)?.auto_play_interval || 7000}
            realCourses={realCourses}
            featuredCourses={featured}
            heroCarouselConfig={branding.hero_carousel as any}
            isLoading={brandingLoading}
            simpleHeroFallback={{
              title: simple.hero_title,
              subtitle: simple.hero_subtitle,
              description: simple.hero_description,
              image_url: simple.hero_image_url,
              overlay_opacity: simple.hero_overlay_opacity,
              preview_url: simple.hero_preview_url,
              author_name: simple.hero_author_name,
              long_description: simple.hero_long_description,
              modules_count: simple.hero_modules_count,
              duration: simple.hero_duration,
              level: simple.hero_level,
              category: simple.hero_category,
            }}
          />
        </section>
      )}

      <section className="py-4 sm:py-8 space-y-6 sm:space-y-10 -mt-16 sm:-mt-20 relative z-10">
        {isVisible('em-alta') && (realCourseRows.length > 0 || getCustomCards('em-alta').length > 0) && (
          <div id="trending"><CourseRow title={getTitle('em-alta', '🔥 Em Alta Esta Semana')} courses={realCourseRows} onCourseClick={handlePreview} extraItems={renderCustomCards('em-alta')} /></div>
        )}

        {isVisible('eventos') && !eventsLoading && (upcomingEvents.length > 0 || getCustomCards('eventos').length > 0) && (
          <div id="events" className="container mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-2 mb-3 sm:mb-4"><Calendar className="h-5 w-5 text-primary" /><h2 className="text-base sm:text-xl md:text-2xl font-bold text-foreground">{getTitle('eventos', '📅 Próximos Eventos')}</h2></div>
            <div className="flex gap-1.5 sm:gap-2 md:gap-3 overflow-x-auto scrollbar-hide pb-4">
              {renderCustomCards('eventos')}
              {upcomingEvents.map((event) => (<EventCard key={event.id} event={event} />))}
            </div>
          </div>
        )}

        {isVisible('novos') && (featuredRows.length > 0 || getCustomCards('novos').length > 0) && (
          <div id="new"><CourseRow title={getTitle('novos', '✨ Novos Lançamentos')} courses={featuredRows} onCourseClick={handlePreview} extraItems={renderCustomCards('novos')} /></div>
        )}

        {isVisible('top10') && (top10Real.length > 0 || getCustomCards('top10').length > 0) && (
          <div id="top10"><CourseRow title={getTitle('top10', '🏆 Top 10 Mais Assistidos')} courses={top10Real} showRank onCourseClick={handlePreview} extraItems={renderCustomCards('top10')} /></div>
        )}
      </section>

      {isVisible('mentorias-marketplace') && (realMentors.length > 0 || getCustomCards('mentorias-marketplace').length > 0) && (
        <section id="mentors" className="py-12">
          <ContentRow title={getTitle('mentorias-marketplace', 'Mentorias 1:1')} icon={<GraduationCap className="h-5 w-5 text-primary" />}>
            {renderCustomCards('mentorias-marketplace')}
            {realMentors.map((mentor) => (<MentorCard key={mentor.id} mentor={mentor} />))}
          </ContentRow>
        </section>
      )}

      {isVisible('produtos-marketplace') && (realProducts.length > 0 || getCustomCards('produtos-marketplace').length > 0) && (
        <section id="marketplace" className="py-12">
          <ContentRow title={getTitle('produtos-marketplace', 'Marketplace')} icon={<Store className="h-5 w-5 text-primary" />}>
            {renderCustomCards('produtos-marketplace')}
            {realProducts.map((product) => (<ProductCard key={product.id} product={product} />))}
          </ContentRow>
        </section>
      )}

      <section className="py-8 sm:py-16 bg-surface-1/50">
        <div className="container mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-8 sm:mb-12">
            <div className="flex items-center justify-center gap-2 mb-4"><Sparkles className="h-5 w-5 text-primary" /><span className="text-xs sm:text-sm font-medium text-primary">Por que escolher a BeautyStream?</span></div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">Tudo que você precisa em <span className="text-primary">um só lugar</span></h2>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-6">
            {features.map((feature, index) => (
              <motion.div key={feature.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="flex flex-col items-center text-center p-3 sm:p-6 rounded-xl bg-card/50 border border-border/50 hover:border-primary/30 transition-colors">
                <div className="h-9 w-9 sm:h-12 sm:w-12 rounded-full bg-primary/10 flex items-center justify-center mb-2 sm:mb-4"><feature.icon className="h-4 w-4 sm:h-6 sm:w-6 text-primary" /></div>
                <h3 className="font-semibold mb-0.5 sm:mb-1 text-xs sm:text-base">{feature.title}</h3><p className="text-[10px] sm:text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {(simple.cta_visible ?? true) && (
        <section className="py-12 sm:py-20">
          <div className="container mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/20 via-primary/10 to-transparent border border-primary/20 p-6 sm:p-8 md:p-12">
              <div className="relative z-10 max-w-2xl">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">{simple.cta_title || 'Pronto para transformar sua carreira?'}</h2>
                <p className="text-base sm:text-lg text-muted-foreground mb-6 sm:mb-8">{simple.cta_subtitle || 'Junte-se aos profissionais que já elevaram suas habilidades com a BeautyStream.'}</p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
                  <Link to={simple.cta_button_link || '/auth'}><Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-bold gap-2"><Play className="h-5 w-5 fill-current" />{simple.cta_button_text || 'Começar Agora'}</Button></Link>
                  <Link to="/pricing"><Button size="lg" variant="outline" className="w-full sm:w-auto font-semibold gap-2">Conhecer Planos<ArrowRight className="h-4 w-4" /></Button></Link>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      <footer className="py-6 sm:py-8 border-t border-border/30">
        <div className="container mx-auto px-4 sm:px-6"><div className="flex flex-col sm:flex-row items-center justify-between gap-4"><div className="flex items-center gap-4"><Logo size="sm" /><p className="text-xs text-muted-foreground">© 2026 BeautyStream. Todos os direitos reservados.</p></div></div></div>
      </footer>

      {previewCourse && (
        <CoursePreviewModal
          isOpen={previewOpen}
          onClose={() => setPreviewOpen(false)}
          title={previewCourse.title}
          category={previewCourse.category}
          videoUrl={previewCourse.videoUrl}
          coverImage={previewCourse.coverImage}
          instructor={previewCourse.instructor}
          price={previewCourse.price}
        />
      )}
    </div>
  );
}
