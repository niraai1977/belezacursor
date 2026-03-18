import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

/**
 * Returns an array of login image URLs and the current active index
 * that rotates automatically every 6 seconds.
 */
export function useLoginImages(): { images: string[]; currentIndex: number } {
  const [images, setImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchLoginImages = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('public-tenant-branding', { body: {} });
        if (error || !data) return;
        const simple = data?.simple_home_editor as Record<string, unknown> | undefined;
        
        // Support both new array format and legacy single URL
        const loginImages = simple?.login_images as string[] | undefined;
        const legacyUrl = simple?.login_image_url as string | undefined;

        if (loginImages && loginImages.length > 0) {
          setImages(loginImages.filter(Boolean));
        } else if (legacyUrl) {
          setImages([legacyUrl]);
        }
      } catch {
        // fallback silently
      }
    };

    fetchLoginImages();
  }, []);

  // Auto-rotate every 6s when multiple images
  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [images.length]);

  return { images, currentIndex };
}

/** @deprecated Use useLoginImages instead */
export function useLoginImage(): string | null {
  const { images, currentIndex } = useLoginImages();
  return images[currentIndex] || null;
}
