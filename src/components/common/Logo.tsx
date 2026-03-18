import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showText?: boolean;
}

const sizes = {
  sm: 'h-6 w-6',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
  xl: 'h-14 w-14',
};

const textSizes = {
  sm: 'text-lg',
  md: 'text-xl',
  lg: 'text-2xl',
  xl: 'text-3xl',
};

export function Logo({ size = 'md', className, showText = true }: LogoProps) {
  return (
    <motion.div 
      className={cn('flex items-center gap-2', className)}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Logo Icon */}
      <div className={cn(
        'relative flex items-center justify-center rounded-lg bg-primary',
        sizes[size]
      )}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-2/3 w-2/3"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2L2 7l10 5 10-5-10-5z" className="text-primary-foreground" fill="currentColor" />
          <path d="M2 17l10 5 10-5" className="text-primary-foreground" />
          <path d="M2 12l10 5 10-5" className="text-primary-foreground" />
        </svg>
        
        {/* Glow effect */}
        <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-primary/20 to-transparent blur-sm" />
      </div>

      {/* Logo Text */}
      {showText && (
        <div className="flex flex-col leading-none">
          <span className={cn(
            'font-bold tracking-tight text-gradient-netflix',
            textSizes[size]
          )}>
            Beauty<span className="text-foreground">Stream</span>
          </span>
        </div>
      )}
    </motion.div>
  );
}
