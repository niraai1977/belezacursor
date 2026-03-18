import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface LessonRatingProps {
  lessonId: string;
}

export function LessonRating({ lessonId }: LessonRatingProps) {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [existingId, setExistingId] = useState<string | null>(null);
  const [avgRating, setAvgRating] = useState(0);
  const [totalRatings, setTotalRatings] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!lessonId) return;

    // Fetch user's existing rating
    if (user) {
      supabase
        .from('lesson_ratings')
        .select('id, rating, comment')
        .eq('lesson_id', lessonId)
        .eq('user_id', user.id)
        .maybeSingle()
        .then(({ data }) => {
          if (data) {
            setRating(data.rating);
            setComment(data.comment || '');
            setExistingId(data.id);
          } else {
            setRating(0);
            setComment('');
            setExistingId(null);
          }
        });
    }

    // Fetch average
    supabase
      .from('lesson_ratings')
      .select('rating')
      .eq('lesson_id', lessonId)
      .then(({ data }) => {
        if (data && data.length > 0) {
          const avg = data.reduce((sum, r) => sum + r.rating, 0) / data.length;
          setAvgRating(avg);
          setTotalRatings(data.length);
        } else {
          setAvgRating(0);
          setTotalRatings(0);
        }
      });
  }, [lessonId, user?.id]);

  const handleSubmit = async () => {
    if (!user || rating === 0) return;
    setSubmitting(true);

    if (existingId) {
      await supabase
        .from('lesson_ratings')
        .update({ rating, comment: comment || null })
        .eq('id', existingId);
      toast.success('Avaliação atualizada!');
    } else {
      const { data, error } = await supabase
        .from('lesson_ratings')
        .insert({ lesson_id: lessonId, user_id: user.id, rating, comment: comment || null })
        .select('id')
        .single();
      if (error) {
        toast.error('Erro ao salvar avaliação.');
      } else {
        setExistingId(data.id);
        toast.success('Avaliação enviada!');
      }
    }
    setSubmitting(false);
  };

  const displayRating = hoverRating || rating;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-foreground">Avaliar esta aula</h4>
        {totalRatings > 0 && (
          <span className="text-xs text-muted-foreground">
            ⭐ {avgRating.toFixed(1)} ({totalRatings} avaliações)
          </span>
        )}
      </div>

      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            onClick={() => setRating(star)}
            className="p-0.5 transition-transform hover:scale-110"
          >
            <Star
              className={cn(
                'h-6 w-6 transition-colors',
                star <= displayRating
                  ? 'text-primary fill-primary'
                  : 'text-muted-foreground/30'
              )}
            />
          </button>
        ))}
        {rating > 0 && (
          <span className="ml-2 text-sm text-muted-foreground">
            {rating === 1 && 'Fraco'}
            {rating === 2 && 'Regular'}
            {rating === 3 && 'Bom'}
            {rating === 4 && 'Muito bom'}
            {rating === 5 && 'Excelente'}
          </span>
        )}
      </div>

      <Textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Deixe um comentário sobre esta aula (opcional)"
        className="min-h-[60px] text-sm"
      />

      <Button
        size="sm"
        onClick={handleSubmit}
        disabled={rating === 0 || submitting}
        className="gap-1.5"
      >
        <Star className="h-3.5 w-3.5" />
        {existingId ? 'Atualizar Avaliação' : 'Enviar Avaliação'}
      </Button>
    </div>
  );
}
