import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Play, Calendar, Clock, Video } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface EventCardProps {
  event: {
    id: string;
    title: string;
    description: string | null;
    event_type: string;
    scheduled_at: string;
    duration_minutes: number | null;
    max_attendees: number | null;
    status: string;
    event_url?: string | null;
    cover_url?: string | null;
    price?: number | null;
    creator_name?: string;
  };
}

function formatEventPrice(price: number | null | undefined): string {
  if (price === null || price === undefined) return '';
  if (price === 0) return 'Grátis';
  return `R$ ${price.toFixed(2).replace('.', ',')}`;
}

const typeLabels: Record<string, string> = {
  live: 'Live', qa: 'Q&A', workshop: 'Workshop', masterclass: 'Masterclass',
};

export function EventCard({ event }: EventCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const scheduledDate = new Date(event.scheduled_at);
  const priceLabel = formatEventPrice(event.price);

  return (
    <motion.div
      className="relative flex-shrink-0 w-[120px] sm:w-40 md:w-56 rounded-md cursor-pointer transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.05, zIndex: 10 }}
      transition={{ duration: 0.2 }}
    >
      <Link to="/auth">
        <div className="relative overflow-hidden rounded-md w-full aspect-[3/4] bg-muted/30">
          {event.cover_url ? (
            <img src={event.cover_url} alt={event.title} className="w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-primary/10 to-accent/10" />
          )}

          <div
            className={cn(
              'absolute inset-0 transition-opacity duration-300',
              isHovered
                ? 'bg-gradient-to-t from-background via-background/60 to-transparent opacity-100'
                : 'bg-gradient-to-t from-background/80 to-transparent opacity-60'
            )}
          />

          <div className="absolute top-2 left-2">
            <span className="px-2 py-0.5 text-[10px] font-bold bg-primary text-primary-foreground rounded">
              {typeLabels[event.event_type] || event.event_type}
            </span>
          </div>

          {priceLabel && event.status !== 'live' && (
            <span className="absolute top-2 right-2 px-2 py-0.5 text-[10px] font-bold bg-background/80 text-foreground rounded backdrop-blur-sm">
              {priceLabel}
            </span>
          )}

          {event.status === 'live' && (
            <Badge className="absolute top-2 right-2 bg-destructive text-destructive-foreground animate-pulse text-[10px] px-1.5 py-0.5">
              AO VIVO
            </Badge>
          )}

          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="h-12 w-12 rounded-full bg-primary/90 flex items-center justify-center backdrop-blur-sm">
              <Play className="h-5 w-5 text-primary-foreground fill-current ml-0.5" />
            </div>
          </motion.div>

          {!event.cover_url && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
              {!isHovered && (
                <div className="flex flex-col items-center gap-1">
                  <Video className="h-6 w-6 text-primary" />
                  <span className="text-lg font-bold text-foreground">
                    {scheduledDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="absolute bottom-0 left-0 right-0 p-3">
            <h3 className="text-sm font-semibold text-foreground line-clamp-2 mb-1">
              {event.title}
            </h3>
            {event.creator_name && (
              <p className="text-xs text-primary font-medium line-clamp-1">
                {event.creator_name}
              </p>
            )}

            {isHovered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                {event.description && <p className="text-xs text-muted-foreground line-clamp-1 mb-1">{event.description}</p>}
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-0.5"><Calendar className="h-3 w-3" />{scheduledDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</span>
                  <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" />{scheduledDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

