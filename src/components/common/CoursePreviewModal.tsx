import { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Volume2, VolumeX, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

interface CoursePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  category: string;
  videoUrl: string | null;
  coverImage: string;
  instructor?: string;
  price?: number | null;
  maxDuration?: number; // seconds, default 45
}

function formatPrice(price?: number | null): string {
  if (price === null || price === undefined) return '';
  if (price === 0) return 'Grátis';
  return `R$ ${price.toFixed(2).replace('.', ',')}`;
}

function isDirectVideoUrl(url?: string | null): boolean {
  if (!url) return false;
  const cleanUrl = url.split('?')[0].toLowerCase();
  return /\.(mp4|webm|ogg|mov|m3u8)$/i.test(cleanUrl);
}

export function CoursePreviewModal({
  isOpen,
  onClose,
  title,
  category,
  videoUrl,
  coverImage,
  instructor,
  price,
  maxDuration = 45,
}: CoursePreviewModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(maxDuration);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const priceLabel = formatPrice(price);
  const canPlayVideo = useMemo(() => isDirectVideoUrl(videoUrl), [videoUrl]);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleAutoClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      onClose();
    }, 3000);
  }, [clearCloseTimer, onClose]);

  const handleTimeUpdate = useCallback(() => {
    if (videoRef.current) {
      const currentTime = videoRef.current.currentTime;
      const remaining = Math.max(0, maxDuration - currentTime);
      setTimeLeft(Math.ceil(remaining));

      if (currentTime >= maxDuration) {
        videoRef.current.pause();
        setIsPlaying(false);
        scheduleAutoClose();
      }
    }
  }, [maxDuration, scheduleAutoClose]);

  useEffect(() => {
    const video = videoRef.current;

    const attemptAutoplayWithAudio = async () => {
      if (!video || !canPlayVideo || !isOpen || videoError) return;

      video.currentTime = 0;
      video.muted = false;
      video.volume = 1;
      setIsMuted(false);
      setTimeLeft(maxDuration);

      try {
        await video.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    };

    if (isOpen) {
      clearCloseTimer();
      attemptAutoplayWithAudio();
    } else if (video) {
      clearCloseTimer();
      video.pause();
      setIsPlaying(false);
    }
  }, [isOpen, canPlayVideo, maxDuration, clearCloseTimer, videoError]);

  useEffect(() => {
    if (!isOpen) return;
    setVideoError(false);
    setTimeLeft(maxDuration);
  }, [isOpen, videoUrl, maxDuration]);

  // Close on Escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // Cleanup auto-close timer on unmount
  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-background/80 backdrop-blur-sm p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative w-full sm:max-w-3xl max-h-[100dvh] sm:max-h-[90dvh] overflow-y-auto rounded-t-xl sm:rounded-xl bg-card border border-border shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Video or Cover */}
            <div className="relative aspect-video bg-black">
              {canPlayVideo && !videoError ? (
              <video
                  ref={videoRef}
                  src={videoUrl || undefined}
                  className="w-full h-full object-cover"
                  muted={isMuted}
                  autoPlay
                  playsInline
                  preload="auto"
                  onLoadedData={async () => {
                    if (!videoRef.current || !isOpen || isPlaying) return;
                    try {
                      videoRef.current.muted = false;
                      videoRef.current.volume = 1;
                      setIsMuted(false);
                      await videoRef.current.play();
                      setIsPlaying(true);
                    } catch {
                      setIsPlaying(false);
                    }
                  }}
                  onError={() => {
                    setVideoError(true);
                    setIsPlaying(false);
                  }}
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={() => {
                    setIsPlaying(false);
                    scheduleAutoClose();
                  }}
                  poster={coverImage}
                />
              ) : (
                <div className="relative w-full h-full">
                  <img src={coverImage} alt={title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-background/60 flex flex-col items-center justify-center gap-3 px-4">
                    <Play className="h-12 w-12 sm:h-16 sm:w-16 text-primary fill-current" />
                    <p className="text-xs sm:text-sm text-muted-foreground text-center">A prévia em vídeo não está disponível no momento.</p>
                    <p className="text-[10px] sm:text-xs text-muted-foreground text-center">Crie sua conta para acessar o conteúdo completo!</p>
                  </div>
                </div>
              )}

              {/* Controls overlay */}
              <div className="absolute top-0 left-0 right-0 p-3 sm:p-4 flex items-start justify-between bg-gradient-to-b from-black/60 to-transparent">
                <div>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-primary text-primary-foreground rounded">
                    PRÉVIA
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full bg-background/30 hover:bg-background/50 text-white"
                  onClick={onClose}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Bottom controls */}
              {canPlayVideo && !videoError && (
                <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 flex items-end justify-between bg-gradient-to-t from-black/70 to-transparent">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full bg-background/30 hover:bg-background/50 text-white"
                    onClick={() => {
                      const next = !isMuted;
                      setIsMuted(next);
                      if (videoRef.current) videoRef.current.muted = next;
                    }}
                  >
                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>

                  <div className="flex items-center gap-2 text-white text-sm">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{formatTime(timeLeft)} restantes</span>
                  </div>
                </div>
              )}

            </div>

            {/* Info */}
            <div className="p-4 sm:p-5">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="px-2 py-0.5 text-[10px] font-medium bg-muted text-foreground rounded">
                  {category}
                </span>
                {priceLabel && (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-primary/15 text-foreground rounded">
                    {priceLabel}
                  </span>
                )}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-foreground mb-1 sm:mb-2">{title}</h3>
              {instructor && (
                <p className="text-xs sm:text-sm text-primary font-medium mb-2 sm:mb-3">
                  {instructor}
                </p>
              )}
              <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                Gostou do que viu? Crie sua conta gratuitamente e tenha acesso ao conteúdo completo!
              </p>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <Link to="/auth" className="flex-1">
                  <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold gap-2 text-sm sm:text-base">
                    <Play className="h-4 w-4 fill-current" />
                    Criar conta / Entrar
                  </Button>
                </Link>
                <Button variant="outline" onClick={onClose} className="px-6 text-sm sm:text-base">
                  Continuar explorando
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
