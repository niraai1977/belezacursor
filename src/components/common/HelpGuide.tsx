import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HelpCircle, ChevronDown, ChevronUp, BookOpen, Lightbulb, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface HelpStep {
  title: string;
  description: string;
  icon?: React.ReactNode;
}

export interface HelpGuideProps {
  title: string;
  description?: string;
  steps: HelpStep[];
  tips?: string[];
}

export function HelpGuide({ title, description, steps, tips }: HelpGuideProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card className="bg-card border-border/50 border-l-4 border-l-primary/50">
      <CardHeader className="pb-2 cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <HelpCircle className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">{title}</CardTitle>
              {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-7 w-7">
            {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <CardContent className="pt-2 space-y-4">
              {/* Steps */}
              <div className="space-y-3">
                {steps.map((step, index) => (
                  <div key={index} className="flex gap-3">
                    <div className="flex-shrink-0 h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                      {index + 1}
                    </div>
                    <div className="flex-1 pt-0.5">
                      <p className="text-sm font-medium text-foreground">{step.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tips */}
              {tips && tips.length > 0 && (
                <div className="rounded-lg bg-muted/30 p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <Lightbulb className="h-3.5 w-3.5 text-yellow-500" />
                    Dicas
                  </div>
                  {tips.map((tip, i) => (
                    <p key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                      <ArrowRight className="h-3 w-3 mt-0.5 flex-shrink-0 text-primary" />
                      {tip}
                    </p>
                  ))}
                </div>
              )}
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

export function EmptyStateWithGuide({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  guide,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  guide: HelpGuideProps;
}) {
  return (
    <div className="space-y-4">
      <Card className="bg-card border-border/50">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <Icon className="h-12 w-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
          <p className="text-sm text-muted-foreground max-w-md">{description}</p>
          {actionLabel && onAction && (
            <Button className="mt-4 gap-2" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </CardContent>
      </Card>
      <HelpGuide {...guide} />
    </div>
  );
}
