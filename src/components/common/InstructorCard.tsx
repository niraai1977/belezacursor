import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Play, Users, Star, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface Instructor {
  id: number;
  name: string;
  image: string;
  specialty: string;
  courses: number;
  students: string;
  rating: number;
  isFeatured?: boolean;
}

interface InstructorCardProps {
  instructor: Instructor;
}

export function InstructorCard({ instructor }: InstructorCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className="relative flex-shrink-0 w-48 md:w-56 rounded-xl overflow-hidden cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.03 }}
      transition={{ duration: 0.2 }}
    >
      <Link to="/auth">
        {/* Image */}
        <div className="relative aspect-[3/4] overflow-hidden rounded-xl">
          <img
            src={instructor.image}
            alt={instructor.name}
            className="w-full h-full object-cover transition-transform duration-300"
            style={{ transform: isHovered ? 'scale(1.05)' : 'scale(1)' }}
          />
          
          {/* Gradient Overlay */}
          <div className={cn(
            'absolute inset-0 transition-opacity duration-300',
            isHovered 
              ? 'bg-gradient-to-t from-background via-background/70 to-transparent opacity-100' 
              : 'bg-gradient-to-t from-background/90 to-transparent opacity-80'
          )} />

          {/* Featured Badge */}
          {instructor.isFeatured && (
            <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-1 bg-primary/90 text-primary-foreground rounded-full text-xs font-semibold">
              <Award className="h-3 w-3" />
              Destaque
            </div>
          )}

          {/* Content */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="font-semibold text-foreground mb-1">{instructor.name}</h3>
            <p className="text-sm text-primary font-medium mb-3">{instructor.specialty}</p>
            
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Play className="h-3 w-3" />
                {instructor.courses} cursos
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                {instructor.students}
              </div>
              <div className="flex items-center gap-1">
                <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                {instructor.rating.toFixed(1)}
              </div>
            </div>

            {/* Follow Button on Hover */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
              transition={{ duration: 0.2 }}
              className="mt-3"
            >
              <Button 
                size="sm" 
                variant="secondary"
                className="w-full font-medium"
              >
                Ver Perfil
              </Button>
            </motion.div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
