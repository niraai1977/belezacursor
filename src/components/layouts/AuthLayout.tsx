import { ReactNode, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Logo, ThemeToggle, LanguageSelector } from '@/components/common';
import { useLoginImages } from '@/hooks/useLoginImage';

interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  const { images, currentIndex } = useLoginImages();
  const hasImages = images.length > 0;

  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding / Image Carousel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-background via-surface-2 to-background">
        {hasImages ? (
          <>
            <AnimatePresence mode="wait">
              <motion.img
                key={currentIndex}
                src={images[currentIndex]}
                alt="Login visual"
                className="absolute inset-0 w-full h-full object-cover"
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.8 }}
              />
            </AnimatePresence>
            {/* Overlay gradient for readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

            {/* Dots indicator */}
            {images.length > 1 && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                {images.map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      'w-2 h-2 rounded-full transition-all duration-300',
                      i === currentIndex ? 'bg-white w-6' : 'bg-white/40'
                    )}
                  />
                ))}
              </div>
            )}

            {/* Logo over image */}
            <div className="relative z-10 flex flex-col justify-end w-full p-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Logo size="xl" className="justify-start mb-4" />
              </motion.div>
            </div>
          </>
        ) : (
          <>
            {/* Fallback: original gradient design */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d4a853' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              }} />
            </div>
            <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/20 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />

            <div className="relative z-10 flex flex-col justify-center items-center w-full p-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-center"
              >
                <Logo size="xl" className="justify-center mb-8" />
                <h1 className="text-4xl font-bold mb-4 text-gradient-netflix">
                  A Nova Era da Beleza
                </h1>
                <p className="text-lg text-muted-foreground max-w-md">
                  Streaming educacional, comunidade e marketplace reunidos em uma única plataforma premium.
                </p>
                <div className="mt-12 grid grid-cols-3 gap-6 text-center">
                  {[
                    { icon: '🎬', label: 'Streaming' },
                    { icon: '💬', label: 'Comunidade' },
                    { icon: '🛍️', label: 'Marketplace' },
                  ].map((feature, index) => (
                    <motion.div
                      key={feature.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + index * 0.1 }}
                      className="p-4 rounded-xl bg-card/50 border border-border/50"
                    >
                      <span className="text-3xl mb-2 block">{feature.icon}</span>
                      <span className="text-sm font-medium">{feature.label}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </>
        )}
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex flex-col">
        <header className="flex items-center justify-between p-4 lg:p-6">
          <div className="lg:hidden">
            <Logo size="sm" />
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md"
          >
            {(title || subtitle) && (
              <div className="text-center mb-8">
                {title && <h2 className="text-2xl font-bold tracking-tight">{title}</h2>}
                {subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
              </div>
            )}
            {children}
          </motion.div>
        </div>

        <footer className="p-4 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} BeautyStream. Todos os direitos reservados.</p>
        </footer>
      </div>
    </div>
  );
}
