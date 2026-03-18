import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Play, Clock, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface Course {
  id: number;
  title: string;
  image: string;
  instructor: string;
  duration: string;
  category: string;
  isNew?: boolean;
  rank?: number;
  previewUrl?: string;
  price?: number | null;
  moduleCount?: number;
}

interface CourseRowProps {
  title: string;
  courses: Course[];
  showRank?: boolean;
  className?: string;
  onCourseClick?: (course: Course) => void;
  extraItems?: React.ReactNode;
}

export function CourseRow({ title, courses, showRank = false, className, onCourseClick, extraItems }: CourseRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth * 0.8;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className={cn('relative group', className)}>
      {/* Title */}
      <div className="container mx-auto px-4 sm:px-6 mb-3 sm:mb-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-xl md:text-2xl font-bold text-foreground">{title}</h2>
          <span className="text-sm text-muted-foreground hover:text-primary transition-colors cursor-pointer">
            Ver todos →
          </span>
        </div>
      </div>

      {/* Carousel Container */}
      <div className="relative">
        {showLeftArrow && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 h-full w-12 rounded-none bg-gradient-to-r from-background to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => scroll('left')}
          >
            <ChevronLeft className="h-8 w-8" />
          </Button>
        )}

        {showRightArrow && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 h-full w-12 rounded-none bg-gradient-to-l from-background to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => scroll('right')}
          >
            <ChevronRight className="h-8 w-8" />
          </Button>
        )}

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex gap-1.5 sm:gap-2 md:gap-3 overflow-x-auto scrollbar-hide px-4 sm:px-6 pb-4"
        >
          {extraItems}
          {courses.map((course, index) => (
            <CourseCard 
              key={course.id} 
              course={course} 
              rank={showRank ? index + 1 : undefined}
              onClick={onCourseClick ? () => onCourseClick(course) : undefined}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface CourseCardProps {
  course: Course;
  rank?: number;
  onClick?: () => void;
}

function formatPrice(price: number | null | undefined): string {
  if (price === null || price === undefined) return '';
  if (price === 0) return 'Grátis';
  return `R$ ${price.toFixed(2).replace('.', ',')}`;
}

function CourseCard({ course, rank, onClick }: CourseCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const priceLabel = formatPrice(course.price);

  return (
    <motion.div
      className={cn(
        'relative flex-shrink-0 rounded-md cursor-pointer transition-all duration-300',
        rank ? 'w-[130px] sm:w-44 md:w-52' : 'w-[120px] sm:w-40 md:w-56'
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.05, zIndex: 10 }}
      transition={{ duration: 0.2 }}
    >
      <div onClick={onClick} className="cursor-pointer">
        <div className={cn('flex items-end', rank && 'gap-0')}>
          {rank && (
            <div className="relative flex-shrink-0 w-14 md:w-16 flex items-end justify-center pb-2">
              <span 
                className="text-6xl md:text-7xl font-black leading-none select-none"
                style={{ 
                  color: 'transparent',
                  WebkitTextStroke: '2px hsl(var(--primary))',
                  textShadow: '2px 2px 0 hsl(var(--background)), -1px -1px 0 hsl(var(--background))',
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                }}
              >
                {rank}
              </span>
            </div>
          )}

          <div className={cn(
            'relative overflow-hidden rounded-md',
            rank ? 'w-28 md:w-36 aspect-[3/4]' : 'w-full aspect-[3/4]'
          )}>
            <img
              src={course.image}
              alt={course.title}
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

            {/* NEW Badge */}
            {course.isNew && (
              <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold bg-primary text-primary-foreground rounded">
                NOVO
              </span>
            )}

            {/* Price Badge */}
            {priceLabel && (
              <span className="absolute top-2 right-2 px-2 py-0.5 text-[10px] font-bold bg-background/80 text-foreground rounded backdrop-blur-sm">
                {priceLabel}
              </span>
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

            {/* Content Overlay - always visible */}
            <div className="absolute bottom-0 left-0 right-0 p-3">
              <h3 className="text-sm font-semibold text-foreground line-clamp-2 mb-1">
                {course.title}
              </h3>
              <p className="text-xs text-primary font-medium line-clamp-1">
                {course.instructor}
              </p>
              
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-1 flex-wrap">
                {course.moduleCount != null && course.moduleCount > 0 && (
                  <span className="flex items-center gap-0.5">
                    <BookOpen className="h-2.5 w-2.5" />
                    {course.moduleCount} mód.
                  </span>
                )}
                {course.duration && (
                  <span className="flex items-center gap-0.5">
                    <Clock className="h-2.5 w-2.5" />
                    {course.duration}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
