import { useTenant } from '@/contexts/TenantContext';
import { useMemo } from 'react';

export interface CustomCard {
  id: string;
  title: string;
  description?: string;
  cover_url?: string;
  link?: string;
  badge_text?: string;
  instructor_name?: string;
  video_url?: string;
  purchase_url?: string;
  price?: string;
  category?: string;
  visible: boolean;
  order: number;
}

export interface SectionConfig {
  id: string;
  title: string;
  visible: boolean;
  order: number;
  emoji?: string;
  // Per-section customization
  max_items: number;
  layout_type: 'carousel' | 'grid-2' | 'grid-3' | 'grid-4' | 'list';
  content_source: 'auto' | 'manual' | 'top-views' | 'top-rating' | 'top-enrollments' | 'recent' | 'collaborator';
  sort_by: 'newest' | 'popular' | 'rating' | 'alphabetical' | 'custom';
  show_header: boolean;
  show_view_all: boolean;
  description?: string;
  // Top 10 specific
  numbering_style?: 'large' | 'badge' | 'none';
  // Featured specific
  badge_text?: string;
  featured_ids?: string[]; // manual selection of real courses
  custom_cards?: CustomCard[]; // admin-created custom cards
}

export interface HeroConfig {
  show: boolean;
  greeting_template: string;
  subtitle: string;
  show_stats: boolean;
  background_style: 'gradient' | 'solid' | 'image';
  background_image_url?: string;
  stats_items: { label: string; key: string; visible: boolean }[];
}

export interface CardConfig {
  style: 'default' | 'rounded' | 'minimal' | 'bordered';
  show_rating: boolean;
  show_progress: boolean;
  show_duration: boolean;
  show_match: boolean;
  hover_scale: boolean;
}

export interface LayoutConfig {
  show_marketplace_separator: boolean;
  marketplace_separator_text: string;
  content_max_width: 'full' | 'xl' | '2xl';
}

export interface FeaturedConfig {
  show_collaborator_courses: boolean;
  show_collaborator_mentorships: boolean;
  max_items: number;
  badge_text: string;
}

export interface HeroSlideConfig {
  id: string; // unique slide id
  course_id: string; // references a real course
  title_override?: string;
  description_override?: string;
  cta_primary_text: string;
  cta_secondary_text: string;
  badge_text?: string;
  is_new?: boolean;
  segment_override?: string;
  instructor_override?: string;
  custom_cover_url?: string;
  custom_preview_url?: string;
  visible: boolean;
  order: number;
}

export interface HeroCarouselConfig {
  enabled: boolean;
  auto_play_interval: number; // ms
  slides: HeroSlideConfig[];
  max_slides: number;
}

export interface BrandingConfig {
  hero: HeroConfig;
  hero_carousel: HeroCarouselConfig;
  sections: SectionConfig[];
  cards: CardConfig;
  layout: LayoutConfig;
  featured: FeaturedConfig;
}

export const DEFAULT_SECTIONS: SectionConfig[] = [
  { id: 'meus-cursos', title: 'Meus Cursos Comprados', emoji: '🎯', visible: true, order: 1, max_items: 10, layout_type: 'carousel', content_source: 'auto', sort_by: 'newest', show_header: true, show_view_all: true, description: 'Cursos que o assinante já comprou' },
  { id: 'continuar-assistindo', title: 'Continuar Assistindo', emoji: '▶️', visible: true, order: 2, max_items: 8, layout_type: 'carousel', content_source: 'auto', sort_by: 'newest', show_header: true, show_view_all: true, description: 'Cursos em andamento do assinante' },
  { id: 'eventos', title: 'Próximos Eventos', emoji: '📅', visible: true, order: 3, max_items: 6, layout_type: 'carousel', content_source: 'auto', sort_by: 'newest', show_header: true, show_view_all: true, description: 'Lives e workshops programados' },
  { id: 'destaque', title: 'Em Destaque', emoji: '🔥', visible: true, order: 4, max_items: 12, layout_type: 'carousel', content_source: 'collaborator', sort_by: 'popular', show_header: true, show_view_all: true, badge_text: 'DESTAQUE', description: 'Conteúdos selecionados pela curadoria' },
  { id: 'top10', title: 'Top 10 Mais Assistidos', emoji: '🏆', visible: true, order: 5, max_items: 10, layout_type: 'carousel', content_source: 'top-views', sort_by: 'popular', show_header: true, show_view_all: false, numbering_style: 'large', description: 'Os mais populares da plataforma' },
  { id: 'em-alta', title: 'Em Alta', emoji: '📈', visible: true, order: 6, max_items: 10, layout_type: 'carousel', content_source: 'top-enrollments', sort_by: 'popular', show_header: true, show_view_all: true, description: 'Crescendo em visualizações' },
  { id: 'novos', title: 'Novos Lançamentos', emoji: '✨', visible: true, order: 7, max_items: 10, layout_type: 'carousel', content_source: 'recent', sort_by: 'newest', show_header: true, show_view_all: true, description: 'Publicados nos últimos 30 dias' },
  { id: 'recomendados', title: 'Recomendados para Você', emoji: '💡', visible: true, order: 8, max_items: 10, layout_type: 'carousel', content_source: 'auto', sort_by: 'rating', show_header: true, show_view_all: true, description: 'Baseado no perfil do assinante' },
  { id: 'mentorias-marketplace', title: 'Mentorias Disponíveis', emoji: '🎓', visible: true, order: 9, max_items: 8, layout_type: 'carousel', content_source: 'auto', sort_by: 'popular', show_header: true, show_view_all: true, description: 'Mentorias 1:1 para adquirir' },
  { id: 'produtos-marketplace', title: 'Produtos em Destaque', emoji: '🛍️', visible: true, order: 10, max_items: 8, layout_type: 'carousel', content_source: 'auto', sort_by: 'popular', show_header: true, show_view_all: true, description: 'Produtos das marcas parceiras' },
];

export const DEFAULT_HERO: HeroConfig = {
  show: true,
  greeting_template: 'Olá, {name}! 👋',
  subtitle: 'Bem-vindo ao seu painel de assinante. Aqui estão seus cursos, mentorias e novidades.',
  show_stats: true,
  background_style: 'gradient',
  stats_items: [
    { label: 'Cursos', key: 'courses', visible: true },
    { label: 'Mentorias', key: 'mentorships', visible: true },
    { label: 'Andamento', key: 'in_progress', visible: true },
    { label: 'Disponíveis', key: 'available', visible: true },
  ],
};

export const DEFAULT_CARDS: CardConfig = {
  style: 'default',
  show_rating: true,
  show_progress: true,
  show_duration: true,
  show_match: true,
  hover_scale: true,
};

export const DEFAULT_LAYOUT: LayoutConfig = {
  show_marketplace_separator: true,
  marketplace_separator_text: 'Marketplace',
  content_max_width: 'full',
};

export const DEFAULT_FEATURED: FeaturedConfig = {
  show_collaborator_courses: true,
  show_collaborator_mentorships: true,
  max_items: 8,
  badge_text: 'DESTAQUE',
};

export const DEFAULT_HERO_CAROUSEL: HeroCarouselConfig = {
  enabled: true,
  auto_play_interval: 7000,
  slides: [],
  max_slides: 999,
};

export const DEFAULT_BRANDING: BrandingConfig = {
  hero: DEFAULT_HERO,
  hero_carousel: DEFAULT_HERO_CAROUSEL,
  sections: DEFAULT_SECTIONS,
  cards: DEFAULT_CARDS,
  layout: DEFAULT_LAYOUT,
  featured: DEFAULT_FEATURED,
};

export function useTenantBranding(): BrandingConfig {
  const { currentTenant } = useTenant();

  return useMemo(() => {
    if (!currentTenant) return DEFAULT_BRANDING;

    const settings = currentTenant.settings as unknown as Record<string, unknown>;
    const branding = settings?.branding as Partial<BrandingConfig> | undefined;

    if (!branding) return DEFAULT_BRANDING;

    // Valid section IDs from DEFAULT_SECTIONS — purge any orphan/stale IDs
    const validIds = new Set(DEFAULT_SECTIONS.map(d => d.id));

    const sections = branding.sections?.length
      ? branding.sections
          .filter(s => validIds.has(s.id)) // remove orphans like 'minhas-mentorias'
          .map((s, i) => ({
            ...DEFAULT_SECTIONS.find(d => d.id === s.id) || DEFAULT_SECTIONS[0],
            ...s,
            order: s.order ?? i + 1,
          }))
      : DEFAULT_SECTIONS;

    // Ensure all default sections are present (add missing ones)
    const existingIds = new Set(sections.map(s => s.id));
    const missingSections = DEFAULT_SECTIONS.filter(d => !existingIds.has(d.id));
    const allSections = [...sections, ...missingSections.map((s, i) => ({ ...s, order: sections.length + i + 1 }))];

    return {
      hero: { ...DEFAULT_HERO, ...branding.hero },
      hero_carousel: { ...DEFAULT_HERO_CAROUSEL, ...branding.hero_carousel },
      sections: allSections.sort((a, b) => a.order - b.order),
      cards: { ...DEFAULT_CARDS, ...branding.cards },
      layout: { ...DEFAULT_LAYOUT, ...branding.layout },
      featured: { ...DEFAULT_FEATURED, ...branding.featured },
    };
  }, [currentTenant]);
}
