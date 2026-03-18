import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Play, Clock, Video, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Mentor {
  id: number;
  name: string;
  image: string;
  specialty: string;
  rating: number;
  sessions: number;
  price: string;
  availability: string;
}

interface MentorCardProps {
  mentor: Mentor;
}

export function MentorCard({ mentor }: MentorCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className="relative flex-shrink-0 w-[120px] sm:w-40 md:w-56 rounded-md cursor-pointer transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.05, zIndex: 10 }}
      transition={{ duration: 0.2 }}
    >
      <Link to="/auth">
        <div className="relative overflow-hidden rounded-md w-full aspect-[3/4]">
          <img
            src={mentor.image}
            alt={mentor.name}
            className="w-full h-full object-cover transition-transform duration-300"
            style={{ transform: isHovered ? 'scale(1.1)' : 'scale(1)' }}
          />

          {/* Gradient Overlay */}
          <div className={cn(
            'absolute inset-0 transition-opacity duration-300',
            isHovered
              ? 'bg-gradient-to-t from-background via-background/60 to-transparent opacity-100'
              : 'bg-gradient-to-t from-background/80 to-transparent opacity-60'
          )} />

          {/* Badge */}
          <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold bg-primary text-primary-foreground rounded flex items-center gap-1">
            <Video className="h-3 w-3" /> 1:1
          </span>

          {/* Rating */}
          {mentor.rating > 0 && (
            <div className="absolute top-2 right-2 flex items-center gap-0.5 px-1.5 py-0.5 bg-background/80 backdrop-blur-sm rounded text-[10px] font-medium">
              <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
              {mentor.rating.toFixed(1)}
            </div>
          )}

          {/* Play Button on Hover */}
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

          {/* Content Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-3">
            <h3 className="text-sm font-semibold text-foreground line-clamp-2 mb-1">
              {mentor.name}
            </h3>

            {isHovered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <p className="text-xs text-primary font-medium mb-1">{mentor.specialty}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{mentor.availability}</span>
                  <span className="font-bold text-foreground">{mentor.price}</span>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
