import { useMemo, useState, useEffect, useCallback, ReactNode, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useTenant } from '@/contexts/TenantContext';
import { supabase } from '@/integrations/supabase/client';
// Layout is provided by SubscriberLayoutOutlet in App.tsx
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Play, Plus, ChevronRight, ThumbsUp, ChevronDown, Star, Zap, Loader2,
  BookOpen, GraduationCap, ShoppingBag, Check,
} from 'lucide-react';
import { useFeaturedCourses, formatCourseDuration, type PublishedCourse } from '@/hooks/useCourses';
import { useUpcomingEvents } from '@/hooks/useEvents';
import { useActiveMentorships } from '@/hooks/useMentorships';
import { useMyEnrollments } from '@/hooks/useEnrollments';
import { useTopCourses } from '@/hooks/useTopCourses';
import { useMyMentorshipPurchases, purchaseMentorship } from '@/hooks/useMentorshipPurchases';
import { useActiveProducts, type Product } from '@/hooks/useProducts';
import { RealCourseDetailModal } from '@/components/common/RealCourseDetailModal';
import { EventCard } from '@/components/common/EventCard';
import { useTenantBranding, type SectionConfig, type CustomCard } from '@/hooks/useTenantBranding';
import { toast } from 'sonner';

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

function ContentCard({ 
  title, instructor, progress, duration, match, isNew, rank, remainingText, newText,
  coverUrl, isFeatured, onMoreInfo, avgRating, totalRatings, cardConfig, featuredBadgeText,
}: {
  title: string; instructor: string; progress?: number; duration?: string; match?: number;
  isNew?: boolean; rank?: number; remainingText?: string; newText?: string;
  coverUrl?: string | null; isFeatured?: boolean; onMoreInfo?: () => void;
  avgRating?: number; totalRatings?: number;
  cardConfig?: { show_rating?: boolean; show_progress?: boolean; show_duration?: boolean; show_match?: boolean; hover_scale?: boolean; style?: string };
  featuredBadgeText?: string;
}) {
  const cfg = cardConfig || {};
  const showRating = cfg.show_rating !== false;
  const showProgress = cfg.show_progress !== false;
  const showDuration = cfg.show_duration !== false;
  const showMatch = cfg.show_match !== false;
  const hoverScale = cfg.hover_scale !== false;

  const borderRadius = cfg.style === 'rounded' ? 'rounded-xl' : cfg.style === 'minimal' ? 'rounded-none' : 'rounded';
  const borderClass = cfg.style === 'bordered' ? 'ring-1 ring-border' : '';

  return (
    <motion.div
      whileHover={hoverScale ? { scale: 1.05, zIndex: 20 } : {}}
      transition={{ duration: 0.15 }}
      className="flex-shrink-0 w-[200px] md:w-[240px] group cursor-pointer relative"
    >
      {rank !== undefined && (
        <div className="absolute -left-8 bottom-0 z-10 pointer-events-none">
          <span className="text-[120px] font-black leading-none" style={{ WebkitTextStroke: '3px hsl(var(--muted-foreground))', color: 'transparent' }}>
            {rank}
          </span>
        </div>
      )}

      <div className={`relative aspect-[16/9] ${borderRadius} overflow-hidden bg-surface-1 ${rank ? 'ml-10' : ''} ${borderClass}`}>
        {coverUrl ? (
          <img src={coverUrl} alt={title} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-surface-2 to-surface-3 flex items-center justify-center">
            <Play className="h-8 w-8 text-muted-foreground/50 group-hover:hidden transition-opacity" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-200" />
        {showProgress && progress !== undefined && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted">
            <div className="h-full bg-primary" style={{ width: `${progress}%` }} />
          </div>
        )}
        {isNew && <div className="absolute top-2 right-2 px-2 py-0.5 bg-primary text-primary-foreground text-[10px] font-bold rounded">{newText || 'NEW'}</div>}
        {isFeatured && !isNew && <div className="absolute top-2 right-2 px-2 py-0.5 bg-primary text-primary-foreground text-[10px] font-bold rounded">{featuredBadgeText || 'DESTAQUE'}</div>}
        {showMatch && match && <div className="absolute top-2 left-2 px-2 py-0.5 bg-success text-success-foreground text-[10px] font-bold rounded">{match}% Match</div>}
        <div className="absolute inset-x-0 bottom-0 p-2 transform translate-y-full group-hover:translate-y-0 transition-transform duration-200">
          <div className="flex items-center gap-1">
            <button className="h-8 w-8 rounded-full bg-foreground flex items-center justify-center hover:bg-foreground/90 transition-colors"><Play className="h-4 w-4 text-background fill-current ml-0.5" /></button>
            <button className="h-8 w-8 rounded-full bg-surface-2 border-2 border-muted-foreground/50 flex items-center justify-center hover:border-foreground transition-colors"><Plus className="h-4 w-4" /></button>
            <button className="h-8 w-8 rounded-full bg-surface-2 border-2 border-muted-foreground/50 flex items-center justify-center hover:border-foreground transition-colors"><ThumbsUp className="h-4 w-4" /></button>
            <button className="h-8 w-8 rounded-full bg-surface-2 border-2 border-muted-foreground/50 flex items-center justify-center hover:border-foreground transition-colors ml-auto" onClick={e => { e.stopPropagation(); onMoreInfo?.(); }}><ChevronDown className="h-4 w-4" /></button>
          </div>
        </div>
      </div>
      
      <div className="mt-2 opacity-100 group-hover:opacity-0 transition-opacity duration-150">
        <h3 className="font-medium text-sm text-foreground truncate">{title}</h3>
        <p className="text-xs text-muted-foreground">{instructor}</p>
        {showRating && avgRating !== undefined && avgRating > 0 && (
          <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
            <Star className="h-3 w-3 text-primary fill-primary" />{avgRating.toFixed(1)} ({totalRatings})
          </p>
        )}
        {showDuration && duration && progress !== undefined && <p className="text-xs text-muted-foreground mt-1">{duration} {remainingText}</p>}
        {showDuration && duration && progress === undefined && <p className="text-xs text-muted-foreground mt-1">{duration}</p>}
      </div>
    </motion.div>
  );
}

function ProductCardItem({ product }: { product: Product }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      whileHover={{ scale: 1.05, zIndex: 20 }}
      transition={{ duration: 0.15 }}
      className="flex-shrink-0 w-[120px] sm:w-40 md:w-56 group cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-[3/4] rounded-md overflow-hidden bg-surface-1">
        {product.cover_url ? (
          <img src={product.cover_url} alt={product.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-300" style={{ transform: isHovered ? 'scale(1.1)' : 'scale(1)' }} />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
            <ShoppingBag className="h-8 w-8 text-primary/50" />
          </div>
        )}

        <div className={`absolute inset-0 transition-opacity duration-300 ${isHovered ? 'bg-gradient-to-t from-background via-background/60 to-transparent opacity-100' : 'bg-gradient-to-t from-background/80 to-transparent opacity-60'}`} />

        {product.is_new && <div className="absolute top-2 right-2 px-2 py-0.5 bg-primary text-primary-foreground text-[10px] font-bold rounded">NOVO</div>}
        {product.discount > 0 && <div className="absolute top-2 left-2 px-2 py-0.5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded">-{product.discount}%</div>}

        <motion.div className="absolute inset-0 flex items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: isHovered ? 1 : 0 }} transition={{ duration: 0.2 }}>
          <div className="h-12 w-12 rounded-full bg-primary/90 flex items-center justify-center backdrop-blur-sm">
            <ShoppingBag className="h-5 w-5 text-primary-foreground" />
          </div>
        </motion.div>

        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="font-medium text-sm text-foreground line-clamp-2">{product.title}</h3>
          {isHovered && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
              <p className="text-xs text-muted-foreground mt-1">{product.company_name || product.brand || 'Marca'}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm font-bold text-foreground">R$ {product.price.toFixed(2)}</span>
                {product.original_price && product.original_price > product.price && (
                  <span className="text-xs text-muted-foreground line-through">R$ {product.original_price.toFixed(2)}</span>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function MentorshipCardItem({
  mentorship,
  badgeText = 'MENTORIA',
  footerAction,
}: {
  mentorship: {
    id: string;
    title: string;
    cover_url?: string | null;
    mentor_name?: string | null;
    duration_minutes?: number | null;
    price?: number | null;
  };
  badgeText?: string;
  footerAction?: ReactNode;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      whileHover={{ scale: 1.05, zIndex: 20 }}
      transition={{ duration: 0.15 }}
      className="flex-shrink-0 w-[120px] sm:w-40 md:w-56 group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-[3/4] rounded-md overflow-hidden bg-surface-1">
        {mentorship.cover_url ? (
          <img src={mentorship.cover_url} alt={mentorship.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-300" style={{ transform: isHovered ? 'scale(1.1)' : 'scale(1)' }} />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
            <Zap className="h-8 w-8 text-primary/50" />
          </div>
        )}

        <div className={`absolute inset-0 transition-opacity duration-300 ${isHovered ? 'bg-gradient-to-t from-background via-background/60 to-transparent opacity-100' : 'bg-gradient-to-t from-background/80 to-transparent opacity-60'}`} />

        <div className="absolute top-2 left-2 px-2 py-0.5 bg-background/80 text-foreground text-[10px] font-semibold rounded">MENTORIA</div>
        <div className="absolute top-2 right-2 px-2 py-0.5 bg-primary text-primary-foreground text-[10px] font-bold rounded">{badgeText}</div>

        <motion.div className="absolute inset-0 flex items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: isHovered ? 1 : 0 }} transition={{ duration: 0.2 }}>
          <div className="h-12 w-12 rounded-full bg-primary/90 flex items-center justify-center backdrop-blur-sm">
            <Play className="h-5 w-5 text-primary-foreground fill-current ml-0.5" />
          </div>
        </motion.div>

        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="font-medium text-sm text-foreground line-clamp-2">{mentorship.title}</h3>
          {isHovered && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
              <p className="text-xs text-muted-foreground mt-1">{mentorship.mentor_name || 'Mentor(a)'}</p>
              <p className="text-xs text-muted-foreground">{mentorship.duration_minutes || 0}min • {mentorship.price ? `R$ ${Number(mentorship.price).toFixed(2)}` : 'Gratuito'}</p>
            </motion.div>
          )}
        </div>
      </div>

      {footerAction && <div className="mt-2">{footerAction}</div>}
    </motion.div>
  );
}

function CustomCardItem({ card, cardConfig }: { card: CustomCard; cardConfig?: any }) {
  const cfg = cardConfig || {};
  const hoverScale = cfg.hover_scale !== false;
  const navigate = useNavigate();

  const handleCardAction = (event?: MouseEvent) => {
    event?.stopPropagation();
    if (!card.link) return;
    if (card.link.startsWith('/')) {
      navigate(card.link);
      return;
    }
    window.open(card.link, '_blank', 'noopener,noreferrer');
  };

  return (
    <motion.div
      whileHover={hoverScale ? { scale: 1.05, zIndex: 20 } : {}}
      transition={{ duration: 0.15 }}
      className="flex-shrink-0 w-[200px] md:w-[240px] group cursor-pointer relative"
      onClick={handleCardAction}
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
            <button onClick={handleCardAction} className="h-8 w-8 rounded-full bg-foreground flex items-center justify-center hover:bg-foreground/90 transition-colors"><Play className="h-4 w-4 text-background fill-current ml-0.5" /></button>
            <button onClick={(e) => e.stopPropagation()} className="h-8 w-8 rounded-full bg-surface-2 border-2 border-muted-foreground/50 flex items-center justify-center hover:border-foreground transition-colors"><Plus className="h-4 w-4" /></button>
            <button onClick={(e) => e.stopPropagation()} className="h-8 w-8 rounded-full bg-surface-2 border-2 border-muted-foreground/50 flex items-center justify-center hover:border-foreground transition-colors"><ThumbsUp className="h-4 w-4" /></button>
            <button onClick={handleCardAction} className="h-8 w-8 rounded-full bg-surface-2 border-2 border-muted-foreground/50 flex items-center justify-center hover:border-foreground transition-colors ml-auto"><ChevronDown className="h-4 w-4" /></button>
          </div>
        </div>
      </div>
      <div className="mt-2">
        <h3 className="font-medium text-sm text-foreground truncate">{card.title}</h3>
        {card.instructor_name && <p className="text-xs text-muted-foreground">{card.instructor_name}</p>}
        {card.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{card.description}</p>}
      </div>
    </motion.div>
  );
}

function ContentRow({ title, children, showRanks = false }: { title: string; children: React.ReactNode; showRanks?: boolean }) {
  return (
    <section className="mb-8 relative group/row">
      <div className="flex items-center gap-2 mb-3 px-[4%]">
        <h2 className="text-lg font-semibold text-foreground hover:text-foreground/80 cursor-pointer transition-colors">{title}</h2>
        <ChevronRight className="h-4 w-4 text-primary opacity-0 group-hover/row:opacity-100 transition-opacity" />
      </div>
      <div className={`flex gap-2 overflow-x-auto pb-4 scrollbar-hide ${showRanks ? 'px-[6%]' : 'px-[4%]'}`}>{children}</div>
    </section>
  );
}

/* ── Helper: sort/filter courses by content_source ─────── */

function getCoursesForSection(
  sectionConfig: SectionConfig,
  allCourses: PublishedCourse[],
  topCourses: any[],
  collaboratorIds: Set<string>,
): PublishedCourse[] {
  const maxItems = sectionConfig.max_items || 10;
  let result: PublishedCourse[];

  switch (sectionConfig.content_source) {
    case 'recent':
      result = [...allCourses]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      break;
    case 'top-views':
      // Use top courses data which is sorted by views
      result = topCourses.map(tc => {
        const full = allCourses.find(c => c.id === tc.id);
        return full || { ...tc, total_duration_seconds: 0, lesson_count: 0, module_count: 0, created_at: '', published_at: null } as PublishedCourse;
      });
      break;
    case 'top-rating':
      // Sort by any available rating data, fallback to newest
      result = [...allCourses].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      break;
    case 'top-enrollments':
      // For now, approximate "trending" with a mix
      result = [...allCourses].sort(() => 0.5 - Math.random());
      break;
    case 'collaborator':
      if (collaboratorIds.size > 0) {
        result = allCourses.filter(c => collaboratorIds.has(c.creator_id));
      } else {
        result = [...allCourses];
      }
      break;
    case 'manual':
      // If manual IDs are configured, use them
      if (sectionConfig.featured_ids?.length) {
        const idSet = new Set(sectionConfig.featured_ids);
        result = allCourses.filter(c => idSet.has(c.id));
      } else {
        result = [...allCourses];
      }
      break;
    default: // 'auto'
      result = [...allCourses];
      break;
  }

  return result.slice(0, maxItems);
}

export default function AppHome() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { currentTenant } = useTenant();
  const navigate = useNavigate();
  const branding = useTenantBranding();
  const { featured, courses, loading: coursesLoading } = useFeaturedCourses();
  const { events: upcomingEvents, loading: eventsLoading } = useUpcomingEvents();
  const { data: mentorships } = useActiveMentorships();
  const { data: enrollments } = useMyEnrollments();
  const { data: mentorshipPurchases, refetch: refetchMentorshipPurchases } = useMyMentorshipPurchases();
  const { topCourses: top10Data } = useTopCourses();
  const { data: products } = useActiveProducts();
  const [selectedCourse, setSelectedCourse] = useState<PublishedCourse | null>(null);
  const [modalFeatured, setModalFeatured] = useState(false);
  const [buyingMentorshipId, setBuyingMentorshipId] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string>('');
  const [collaboratorIds, setCollaboratorIds] = useState<Set<string>>(new Set());
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  useEffect(() => {
    if (!currentTenant?.id) {
      setCollaboratorIds(new Set());
      return;
    }

    supabase
      .from('user_roles')
      .select('user_id')
      .eq('tenant_id', currentTenant.id)
      .eq('role', 'collaborator')
      .then(({ data }) => {
        setCollaboratorIds(new Set((data || []).map((item) => item.user_id)));
      });
  }, [currentTenant?.id]);

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('display_name').eq('user_id', user.id).maybeSingle()
      .then(({ data }) => { if (data?.display_name) setDisplayName(data.display_name); });
  }, [user?.id]);

  const handleSelectCourse = (course: any, feat = false) => {
    const normalized: PublishedCourse = {
      id: course.id, title: course.title, category: course.category, level: course.level,
      price: course.price ?? null, cover_url: course.cover_url ?? null, preview_url: course.preview_url ?? null,
      created_at: course.created_at || '', creator_id: course.creator_id || '', description: course.description ?? null,
      published_at: course.published_at ?? null, total_duration_seconds: course.total_duration_seconds || 0, lesson_count: course.lesson_count || 0, module_count: course.module_count || 0,
    };
    setSelectedCourse(normalized);
    setModalFeatured(feat);
  };

  const handleBuyMentorship = async (mentorshipId: string) => {
    if (!user) { navigate('/auth'); return; }
    setBuyingMentorshipId(mentorshipId);
    const { error } = await purchaseMentorship(mentorshipId, user.id);
    if (error) { toast.error('Erro ao adquirir mentoria.'); } else { toast.success('Mentoria adquirida!'); refetchMentorshipPurchases(); }
    setBuyingMentorshipId(null);
  };

  const topCourses = useMemo(() => top10Data.slice(0, 10).map((c, i) => ({ ...c, rank: i + 1 })), [top10Data]);
  const purchasedMentorshipIds = useMemo(() => new Set((mentorshipPurchases || []).map(p => p.mentorship_id)), [mentorshipPurchases]);

  /* ── Build section data using content_source & max_items ─── */

  const getSectionConfig = useCallback((id: string) => {
    return branding.sections.find(s => s.id === id) || null;
  }, [branding.sections]);

  const featuredCourses = useMemo(() => {
    const sec = getSectionConfig('destaque');
    if (!sec) return featured;
    return getCoursesForSection(sec, courses, topCourses, collaboratorIds);
  }, [courses, topCourses, collaboratorIds, getSectionConfig, featured]);

  const featuredMentorships = useMemo(() => {
    if (!branding.featured.show_collaborator_mentorships || !mentorships?.length) return [];
    if (collaboratorIds.size === 0) return mentorships;
    return mentorships.filter(item => collaboratorIds.has(item.mentor_id));
  }, [mentorships, branding.featured.show_collaborator_mentorships, collaboratorIds]);

  const trendingCourses = useMemo(() => {
    const sec = getSectionConfig('em-alta');
    if (!sec) return courses.slice(0, 6);
    return getCoursesForSection(sec, courses, topCourses, collaboratorIds);
  }, [courses, topCourses, collaboratorIds, getSectionConfig]);

  const newCourses = useMemo(() => {
    const sec = getSectionConfig('novos');
    if (!sec) return courses.slice(0, 6);
    return getCoursesForSection(sec, courses, topCourses, collaboratorIds);
  }, [courses, topCourses, collaboratorIds, getSectionConfig]);

  const recommendedCourses = useMemo(() => {
    const sec = getSectionConfig('recomendados');
    if (!sec) return courses.slice(0, 6);
    return getCoursesForSection(sec, courses, topCourses, collaboratorIds);
  }, [courses, topCourses, collaboratorIds, getSectionConfig]);

  const top10ForSection = useMemo(() => {
    const sec = getSectionConfig('top10');
    const max = sec?.max_items || 10;
    return topCourses.slice(0, max);
  }, [topCourses, getSectionConfig]);

  const enrolledCourses = useMemo(() => {
    if (!enrollments) return [];
    return enrollments.filter(e => e.course).map(e => ({
      ...e.course!, progress_percent: e.progress_percent, total_duration_seconds: 0, lesson_count: 0, module_count: 0,
      created_at: e.enrolled_at, published_at: null,
    }));
  }, [enrollments]);

  const continueWatchingCourses = useMemo(() => enrolledCourses.filter(c => (c.progress_percent ?? 0) < 100), [enrolledCourses]);
  const greeting = displayName || user?.email?.split('@')[0] || 'Assinante';

  // Read simple_home_editor settings for CTA and hero overrides
  const simpleSettings = useMemo(() => {
    if (!currentTenant) return null;
    const settings = (currentTenant.settings || {}) as Record<string, unknown>;
    return settings.simple_home_editor as {
      hero_title?: string; hero_subtitle?: string; hero_description?: string;
      hero_primary_button_text?: string; hero_primary_button_link?: string;
      hero_secondary_button_text?: string; hero_secondary_button_link?: string;
      hero_overlay_opacity?: number; hero_image_url?: string;
      cta_title?: string; cta_subtitle?: string; cta_button_text?: string;
      cta_button_link?: string; cta_visible?: boolean;
    } | null;
  }, [currentTenant]);

  useEffect(() => {
    setHeroImageFailed(false);
  }, [simpleSettings?.hero_image_url]);

  const isSectionVisible = useCallback((id: string) => {
    const sec = branding.sections.find(s => s.id === id);
    return sec ? sec.visible : true;
  }, [branding.sections]);

  const getSectionTitle = useCallback((id: string) => {
    const sec = branding.sections.find(s => s.id === id);
    return sec ? `${sec.emoji || ''} ${sec.title}`.trim() : id;
  }, [branding.sections]);

  // Build section renderers — each uses real data from the appropriate source
  const MARKETPLACE_SECTION_IDS = ['destaque', 'top10', 'em-alta', 'novos', 'recomendados', 'mentorias-marketplace', 'produtos-marketplace', 'eventos'];

  const sectionRenderers: Record<string, () => ReactNode | null> = {
    'meus-cursos': () => {
      const sec = getSectionConfig('meus-cursos');
      const customCards = (sec?.custom_cards || []).filter(c => c.visible);
      const ownedCourses = enrolledCourses.slice(0, sec?.max_items || 10);

      return (
        <ContentRow title={getSectionTitle('meus-cursos')}>
          {customCards.map(card => (
            <CustomCardItem key={`custom-${card.id}`} card={card} cardConfig={branding.cards} />
          ))}
          {ownedCourses.length > 0 ? ownedCourses.map(course => (
            <ContentCard key={`owned-${course.id}`} title={course.title} instructor={getCategoryLabel(course.category)} progress={course.progress_percent} coverUrl={course.cover_url} onMoreInfo={() => handleSelectCourse(course)} cardConfig={branding.cards} />
          )) : customCards.length === 0 ? (
            <Card className="w-full bg-surface-1 border-border"><CardContent className="py-8 text-center"><BookOpen className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" /><p className="text-sm text-muted-foreground mb-3">Você ainda não possui cursos. Explore o marketplace!</p><Link to="/app/marketplace"><Button size="sm" variant="outline" className="gap-1.5"><ShoppingBag className="h-4 w-4" />Explorar cursos</Button></Link></CardContent></Card>
          ) : null}
        </ContentRow>
      );
    },
    'continuar-assistindo': () => {
      const sec = getSectionConfig('continuar-assistindo');
      const customCards = (sec?.custom_cards || []).filter(c => c.visible);
      const watching = continueWatchingCourses.slice(0, sec?.max_items || 8);

      if (watching.length === 0 && customCards.length === 0) return null;

      return (
        <ContentRow title={getSectionTitle('continuar-assistindo')}>
          {customCards.map(card => (
            <CustomCardItem key={`custom-${card.id}`} card={card} cardConfig={branding.cards} />
          ))}
          {watching.map(course => (
            <ContentCard key={`cw-${course.id}`} title={course.title} instructor={getCategoryLabel(course.category)} progress={course.progress_percent} coverUrl={course.cover_url} onMoreInfo={() => handleSelectCourse(course)} cardConfig={branding.cards} />
          ))}
        </ContentRow>
      );
    },
    'eventos': () => {
      const sec = getSectionConfig('eventos');
      const customCards = (sec?.custom_cards || []).filter(c => c.visible);
      if (!eventsLoading && upcomingEvents.length === 0 && customCards.length === 0) return null;
      return (
        <ContentRow title={getSectionTitle('eventos')}>
          {customCards.map(card => (
            <CustomCardItem key={`custom-${card.id}`} card={card} cardConfig={branding.cards} />
          ))}
          {upcomingEvents.slice(0, sec?.max_items || 6).map(event => <EventCard key={event.id} event={event} />)}
        </ContentRow>
      );
    },
    'destaque': () => {
      const sec = getSectionConfig('destaque');
      const customCards = (sec?.custom_cards || []).filter(c => c.visible);
      const maxItems = sec?.max_items || Math.max(3, branding.featured.max_items || 8);
      const courseSlots = branding.featured.show_collaborator_mentorships ? Math.max(1, Math.ceil(maxItems * 0.6)) : maxItems;
      const selectedCourses = featuredCourses.slice(0, courseSlots);
      const selectedMentorships = featuredMentorships.slice(0, Math.max(0, maxItems - selectedCourses.length));

      if (selectedCourses.length === 0 && selectedMentorships.length === 0 && customCards.length === 0) return null;

      return (
        <ContentRow title={getSectionTitle('destaque')}>
          {customCards.map(card => (
            <CustomCardItem key={`custom-${card.id}`} card={card} cardConfig={branding.cards} />
          ))}
          {selectedCourses.map(course => (
            <ContentCard
              key={`feat-${course.id}`}
              title={course.title}
              instructor={course.creator_name || getCategoryLabel(course.category)}
              isFeatured
              featuredBadgeText={branding.featured.badge_text}
              coverUrl={course.cover_url}
              duration={formatCourseDuration(course.total_duration_seconds)}
              onMoreInfo={() => handleSelectCourse(course, true)}
              cardConfig={branding.cards}
            />
          ))}
          {selectedMentorships.map(item => (
            <MentorshipCardItem
              key={`feat-ment-${item.id}`}
              mentorship={item}
              badgeText={branding.featured.badge_text || 'DESTAQUE'}
            />
          ))}
        </ContentRow>
      );
    },
    'top10': () => {
      const sec = getSectionConfig('top10');
      const customCards = (sec?.custom_cards || []).filter(c => c.visible);
      if (top10ForSection.length === 0 && customCards.length === 0) return null;
      return (
        <ContentRow title={getSectionTitle('top10')} showRanks>
          {customCards.map(card => (
            <CustomCardItem key={`custom-${card.id}`} card={card} cardConfig={branding.cards} />
          ))}
          {top10ForSection.map(course => (
            <ContentCard key={`top-${course.id}`} title={course.title} instructor={getCategoryLabel(course.category)} rank={course.rank} coverUrl={course.cover_url} avgRating={(course as any).avg_rating} totalRatings={(course as any).total_ratings} onMoreInfo={() => handleSelectCourse(course)} cardConfig={branding.cards} />
          ))}
        </ContentRow>
      );
    },
    'em-alta': () => {
      const sec = getSectionConfig('em-alta');
      const customCards = (sec?.custom_cards || []).filter(c => c.visible);
      if (trendingCourses.length === 0 && customCards.length === 0) return null;
      return (
        <ContentRow title={getSectionTitle('em-alta')}>
          {customCards.map(card => (
            <CustomCardItem key={`custom-${card.id}`} card={card} cardConfig={branding.cards} />
          ))}
          {trendingCourses.map((course, i) => (
            <ContentCard key={`trend-${course.id}`} title={course.title} instructor={course.creator_name || getCategoryLabel(course.category)} match={[98,95,92,89,87,85][i%6]} coverUrl={course.cover_url} duration={formatCourseDuration(course.total_duration_seconds)} onMoreInfo={() => handleSelectCourse(course)} cardConfig={branding.cards} />
          ))}
        </ContentRow>
      );
    },
    'novos': () => {
      const sec = getSectionConfig('novos');
      const customCards = (sec?.custom_cards || []).filter(c => c.visible);
      if (newCourses.length === 0 && customCards.length === 0) return null;
      return (
        <ContentRow title={getSectionTitle('novos')}>
          {customCards.map(card => (
            <CustomCardItem key={`custom-${card.id}`} card={card} cardConfig={branding.cards} />
          ))}
          {newCourses.map(course => (
            <ContentCard key={`new-${course.id}`} title={course.title} instructor={course.creator_name || getCategoryLabel(course.category)} isNew newText="NEW" coverUrl={course.cover_url} duration={formatCourseDuration(course.total_duration_seconds)} onMoreInfo={() => handleSelectCourse(course)} cardConfig={branding.cards} />
          ))}
        </ContentRow>
      );
    },
    'recomendados': () => {
      const sec = getSectionConfig('recomendados');
      const customCards = (sec?.custom_cards || []).filter(c => c.visible);
      if (recommendedCourses.length === 0 && customCards.length === 0) return null;
      return (
        <ContentRow title={getSectionTitle('recomendados')}>
          {customCards.map(card => (
            <CustomCardItem key={`custom-${card.id}`} card={card} cardConfig={branding.cards} />
          ))}
          {recommendedCourses.map((course, i) => (
            <ContentCard key={`rec-${course.id}`} title={course.title} instructor={course.creator_name || getCategoryLabel(course.category)} match={[85,87,89,92,95,98][i%6]} coverUrl={course.cover_url} duration={formatCourseDuration(course.total_duration_seconds)} onMoreInfo={() => handleSelectCourse(course)} cardConfig={branding.cards} />
          ))}
        </ContentRow>
      );
    },
    'mentorias-marketplace': () => {
      const sec = getSectionConfig('mentorias-marketplace');
      const customCards = (sec?.custom_cards || []).filter(c => c.visible);
      if ((!mentorships || mentorships.length === 0) && customCards.length === 0) return null;
      return (
        <ContentRow title={getSectionTitle('mentorias-marketplace')}>
          {customCards.map(card => (
            <CustomCardItem key={`custom-${card.id}`} card={card} cardConfig={branding.cards} />
          ))}
          {(mentorships || []).slice(0, sec?.max_items || 8).map(m => {
            const alreadyPurchased = purchasedMentorshipIds.has(m.id);
            const isBuying = buyingMentorshipId === m.id;
            return (
              <MentorshipCardItem
                key={m.id}
                mentorship={m}
                badgeText="MENTORIA"
                footerAction={(
                  <Button
                    size="sm"
                    className="w-full"
                    variant={alreadyPurchased ? 'secondary' : 'default'}
                    disabled={alreadyPurchased || isBuying}
                    onClick={() => handleBuyMentorship(m.id)}
                  >
                    {isBuying ? <Loader2 className="h-4 w-4 animate-spin" /> : alreadyPurchased ? 'Disponível no dashboard' : 'Comprar mentoria'}
                  </Button>
                )}
              />
            );
          })}
        </ContentRow>
      );
    },
    'produtos-marketplace': () => {
      const sec = getSectionConfig('produtos-marketplace');
      const customCards = (sec?.custom_cards || []).filter(c => c.visible);
      const listedProducts = (products || []).slice(0, sec?.max_items || 8);

      if (listedProducts.length === 0 && customCards.length === 0) return null;

      return (
        <ContentRow title={getSectionTitle('produtos-marketplace')}>
          {customCards.map(card => (
            <CustomCardItem key={`custom-${card.id}`} card={card} cardConfig={branding.cards} />
          ))}
          {listedProducts.map(product => (
            <ProductCardItem key={product.id} product={product} />
          ))}
        </ContentRow>
      );
    },
  };

  // Render sections in branding order
  const visibleSections = branding.sections.filter(s => s.visible);
  let marketplaceSeparatorShown = false;

  return (
    <>
      <div className="p-4 lg:p-6">
        {/* Hero Banner */}
        {branding.hero.show && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
            className="rounded-xl overflow-hidden mb-6 relative"
            style={{ minHeight: simpleSettings?.hero_image_url && !heroImageFailed ? 280 : undefined }}
          >
            {/* Background */}
            {simpleSettings?.hero_image_url && !heroImageFailed ? (
              <>
                <img src={simpleSettings.hero_image_url} alt="" className="absolute inset-0 w-full h-full object-cover" onError={() => setHeroImageFailed(true)} />
                <div className="absolute inset-0" style={{ backgroundColor: `rgba(0,0,0,${(simpleSettings.hero_overlay_opacity ?? 55) / 100})` }} />
              </>
            ) : branding.hero.background_style === 'image' && branding.hero.background_image_url ? (
              <>
                <img src={branding.hero.background_image_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50" />
              </>
            ) : (
              <div className="absolute inset-0" style={{
                background: branding.hero.background_style === 'solid'
                  ? 'hsl(var(--primary) / 0.08)'
                  : 'linear-gradient(135deg, hsl(var(--primary) / 0.15), hsl(var(--primary) / 0.05), transparent)',
              }} />
            )}

            <div className="relative z-10 p-6 md:p-8">
              <h1 className={`text-2xl md:text-3xl font-bold mb-1 ${simpleSettings?.hero_image_url && !heroImageFailed ? 'text-white' : 'text-foreground'}`}>
                {simpleSettings?.hero_title
                  ? simpleSettings.hero_title
                  : branding.hero.greeting_template.replace('{name}', greeting)}
              </h1>
              <p className={simpleSettings?.hero_image_url && !heroImageFailed ? 'text-white/80' : 'text-muted-foreground'}>
                {simpleSettings?.hero_subtitle || branding.hero.subtitle}
              </p>
              {simpleSettings?.hero_description && (
                <p className={`text-sm mt-1 ${simpleSettings?.hero_image_url && !heroImageFailed ? 'text-white/70' : 'text-muted-foreground'}`}>
                  {simpleSettings.hero_description}
                </p>
              )}

              {/* Action buttons from editor */}
              {(simpleSettings?.hero_primary_button_text || simpleSettings?.hero_secondary_button_text) && (
                <div className="flex gap-3 mt-4">
                  {simpleSettings?.hero_primary_button_text && (
                    <Button onClick={() => navigate(simpleSettings?.hero_primary_button_link || '/app')} className="rounded-xl">
                      {simpleSettings.hero_primary_button_text}
                    </Button>
                  )}
                  {simpleSettings?.hero_secondary_button_text && (
                    <Button variant="outline" onClick={() => navigate(simpleSettings?.hero_secondary_button_link || '/app/marketplace')} className={`rounded-xl ${simpleSettings?.hero_image_url && !heroImageFailed ? 'border-white/40 text-white hover:bg-white/10' : ''}`}>
                      {simpleSettings.hero_secondary_button_text}
                    </Button>
                  )}
                </div>
              )}

              {branding.hero.show_stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
                  {[
                    { icon: BookOpen, label: 'Meus Cursos', val: enrolledCourses.length },
                    { icon: GraduationCap, label: 'Mentorias', val: mentorshipPurchases?.length || 0 },
                    { icon: Play, label: 'Em andamento', val: continueWatchingCourses.length },
                    { icon: ShoppingBag, label: 'Disponíveis', val: courses.length },
                  ].map(st => (
                    <div key={st.label} className="bg-background/50 backdrop-blur-sm rounded-lg p-3 border border-border/50">
                      <div className="flex items-center gap-2 mb-1">
                        <st.icon className={`h-4 w-4 ${simpleSettings?.hero_image_url && !heroImageFailed ? 'text-white' : 'text-primary'}`} />
                        <span className={`text-xs ${simpleSettings?.hero_image_url && !heroImageFailed ? 'text-white/70' : 'text-muted-foreground'}`}>{st.label}</span>
                      </div>
                      <span className={`text-xl font-bold ${simpleSettings?.hero_image_url && !heroImageFailed ? 'text-white' : 'text-foreground'}`}>{st.val}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Content Sections */}
        <div className="pb-16">
          {coursesLoading ? (
            <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : (
            visibleSections.map(section => {
              const isMarketplace = MARKETPLACE_SECTION_IDS.includes(section.id);
              let separator: ReactNode = null;

              if (isMarketplace && !marketplaceSeparatorShown && branding.layout.show_marketplace_separator) {
                marketplaceSeparatorShown = true;
                separator = (
                  <div className="px-[4%] my-8" key="marketplace-sep">
                    <div className="flex items-center gap-4">
                      <div className="h-px flex-1 bg-border" />
                      <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{branding.layout.marketplace_separator_text}</span>
                      <div className="h-px flex-1 bg-border" />
                    </div>
                  </div>
                );
              }

              const renderer = sectionRenderers[section.id];
              const content = renderer ? renderer() : null;

              return content ? (
                <div key={section.id} id={section.id}>
                  {separator}
                  {content}
                </div>
              ) : null;
            })
          )}
        </div>

        {/* CTA Section from editor */}
        {simpleSettings?.cta_visible !== false && simpleSettings?.cta_title && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="rounded-xl p-8 text-center mb-8 border border-primary/20"
            style={{ background: 'linear-gradient(135deg, hsl(var(--primary) / 0.1), hsl(var(--primary) / 0.03))' }}
          >
            <h2 className="text-xl font-bold text-foreground">{simpleSettings.cta_title}</h2>
            {simpleSettings.cta_subtitle && <p className="text-muted-foreground mt-2">{simpleSettings.cta_subtitle}</p>}
            {simpleSettings.cta_button_text && (
              <Button className="mt-4 rounded-xl" onClick={() => navigate(simpleSettings.cta_button_link || '/app')}>
                {simpleSettings.cta_button_text}
              </Button>
            )}
          </motion.div>
        )}

        <RealCourseDetailModal course={selectedCourse} isOpen={!!selectedCourse} onClose={() => setSelectedCourse(null)} isFeatured={modalFeatured} />
      </div>
    </>
  );
}
