import { useState, useEffect, useCallback } from 'react';

export interface GoogleFont {
  family: string;
  variants: string[];
  category: string;
}

const POPULAR_FONTS: GoogleFont[] = [
  { family: 'Inter', variants: ['300', '400', '500', '600', '700', '800', '900'], category: 'sans-serif' },
  { family: 'Roboto', variants: ['300', '400', '500', '700', '900'], category: 'sans-serif' },
  { family: 'Open Sans', variants: ['300', '400', '500', '600', '700', '800'], category: 'sans-serif' },
  { family: 'Montserrat', variants: ['300', '400', '500', '600', '700', '800', '900'], category: 'sans-serif' },
  { family: 'Poppins', variants: ['300', '400', '500', '600', '700', '800', '900'], category: 'sans-serif' },
  { family: 'Lato', variants: ['300', '400', '700', '900'], category: 'sans-serif' },
  { family: 'Oswald', variants: ['300', '400', '500', '600', '700'], category: 'sans-serif' },
  { family: 'Raleway', variants: ['300', '400', '500', '600', '700', '800', '900'], category: 'sans-serif' },
  { family: 'Nunito', variants: ['300', '400', '500', '600', '700', '800', '900'], category: 'sans-serif' },
  { family: 'Playfair Display', variants: ['400', '500', '600', '700', '800', '900'], category: 'serif' },
  { family: 'Merriweather', variants: ['300', '400', '700', '900'], category: 'serif' },
  { family: 'Lora', variants: ['400', '500', '600', '700'], category: 'serif' },
  { family: 'PT Serif', variants: ['400', '700'], category: 'serif' },
  { family: 'Libre Baskerville', variants: ['400', '700'], category: 'serif' },
  { family: 'DM Sans', variants: ['400', '500', '600', '700'], category: 'sans-serif' },
  { family: 'Space Grotesk', variants: ['300', '400', '500', '600', '700'], category: 'sans-serif' },
  { family: 'Sora', variants: ['300', '400', '500', '600', '700', '800'], category: 'sans-serif' },
  { family: 'Manrope', variants: ['300', '400', '500', '600', '700', '800'], category: 'sans-serif' },
  { family: 'Plus Jakarta Sans', variants: ['300', '400', '500', '600', '700', '800'], category: 'sans-serif' },
  { family: 'Outfit', variants: ['300', '400', '500', '600', '700', '800', '900'], category: 'sans-serif' },
  { family: 'Bebas Neue', variants: ['400'], category: 'sans-serif' },
  { family: 'Barlow', variants: ['300', '400', '500', '600', '700', '800', '900'], category: 'sans-serif' },
  { family: 'Rubik', variants: ['300', '400', '500', '600', '700', '800', '900'], category: 'sans-serif' },
  { family: 'Work Sans', variants: ['300', '400', '500', '600', '700', '800', '900'], category: 'sans-serif' },
  { family: 'Quicksand', variants: ['300', '400', '500', '600', '700'], category: 'sans-serif' },
  { family: 'Mulish', variants: ['300', '400', '500', '600', '700', '800', '900'], category: 'sans-serif' },
  { family: 'Josefin Sans', variants: ['300', '400', '500', '600', '700'], category: 'sans-serif' },
  { family: 'Crimson Text', variants: ['400', '600', '700'], category: 'serif' },
  { family: 'Source Serif Pro', variants: ['300', '400', '600', '700', '900'], category: 'serif' },
  { family: 'IBM Plex Sans', variants: ['300', '400', '500', '600', '700'], category: 'sans-serif' },
  { family: 'Fira Sans', variants: ['300', '400', '500', '600', '700', '800', '900'], category: 'sans-serif' },
  { family: 'Archivo', variants: ['300', '400', '500', '600', '700', '800', '900'], category: 'sans-serif' },
  { family: 'JetBrains Mono', variants: ['400', '500', '600', '700', '800'], category: 'monospace' },
  { family: 'Fira Code', variants: ['300', '400', '500', '600', '700'], category: 'monospace' },
  { family: 'Space Mono', variants: ['400', '700'], category: 'monospace' },
];

const loadedFonts = new Set<string>();

export function loadGoogleFont(family: string, weights: string[] = ['400', '700']) {
  if (loadedFonts.has(family)) return;
  loadedFonts.add(family);

  const weightsStr = weights.join(';');
  const encodedFamily = family.replace(/ /g, '+');
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodedFamily}:wght@${weightsStr}&display=swap`;
  document.head.appendChild(link);
}

export function useGoogleFonts() {
  const [fonts] = useState<GoogleFont[]>(POPULAR_FONTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filteredFonts = fonts.filter(f => {
    const matchesSearch = f.family.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || f.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const previewFont = useCallback((family: string) => {
    loadGoogleFont(family);
  }, []);

  return {
    fonts: filteredFonts,
    allFonts: fonts,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    previewFont,
    loadFont: loadGoogleFont,
  };
}
