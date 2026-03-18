import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { motion } from 'framer-motion';
import { 
  Play, 
  Clock, 
  Users, 
  Star, 
  Award, 
  BookOpen, 
  Target, 
  CheckCircle2,
  Calendar,
  GraduationCap,
  BarChart3,
  FileText,
  X
} from 'lucide-react';
import { Link } from 'react-router-dom';

export interface CourseDetail {
  id: number;
  title: string;
  image: string;
  instructor: string;
  duration: string;
  category: string;
  isNew?: boolean;
  description: string;
  longDescription: string;
  modules: { title: string; duration: string; lessons: number }[];
  objectives: string[];
  requirements: string[];
  rating: number;
  students: number;
  level: 'Iniciante' | 'Intermediário' | 'Avançado';
  certificate: boolean;
  lastUpdated: string;
  language: string;
}

interface CourseDetailModalProps {
  course: CourseDetail | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CourseDetailModal({ course, isOpen, onClose }: CourseDetailModalProps) {
  if (!course) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 gap-0 bg-card border-border">
        {/* Hero Section */}
        <div className="relative h-64 md:h-80 overflow-hidden">
          <img 
            src={course.image} 
            alt={course.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/60 to-transparent" />
          
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 h-10 w-10 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors z-10"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Badges */}
          <div className="absolute top-4 left-4 flex gap-2">
            {course.isNew && (
              <Badge className="bg-primary text-primary-foreground font-bold">
                NOVO
              </Badge>
            )}
            <Badge variant="secondary" className="backdrop-blur-sm">
              {course.category}
            </Badge>
            <Badge variant="secondary" className="backdrop-blur-sm">
              {course.level}
            </Badge>
          </div>

          {/* Title Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              {course.title}
            </h2>
            <p className="text-primary font-semibold">
              com {course.instructor}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Clock className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Duração</p>
                <p className="font-semibold">{course.duration}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Users className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Alunos</p>
                <p className="font-semibold">{course.students.toLocaleString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Star className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Avaliação</p>
                <p className="font-semibold">{course.rating.toFixed(1)}/5.0</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <BarChart3 className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Nível</p>
                <p className="font-semibold">{course.level}</p>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-3">
            <Link to="/auth" className="flex-1 min-w-[200px]">
              <Button size="lg" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold gap-2">
                <Play className="h-5 w-5 fill-current" />
                Assistir Agora
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="font-semibold gap-2">
              <FileText className="h-5 w-5" />
              Adicionar à Lista
            </Button>
          </div>

          <Separator />

          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Sobre o Curso
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              {course.longDescription}
            </p>
          </div>

          <Separator />

          {/* Learning Objectives */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              O que você vai aprender
            </h3>
            <div className="grid md:grid-cols-2 gap-3">
              {course.objectives.map((objective, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-2"
                >
                  <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm">{objective}</span>
                </motion.div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Course Modules */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              Conteúdo do Curso
            </h3>
            <div className="space-y-3">
              {course.modules.map((module, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border/50 hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{module.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {module.lessons} aulas
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    {module.duration}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Requirements */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Pré-requisitos
            </h3>
            <ul className="space-y-2">
              {course.requirements.map((requirement, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="text-primary mt-1">•</span>
                  {requirement}
                </li>
              ))}
            </ul>
          </div>

          <Separator />

          {/* Additional Info */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Última Atualização</span>
              </div>
              <p className="text-muted-foreground text-sm">{course.lastUpdated}</p>
            </div>
            <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Idioma</span>
              </div>
              <p className="text-muted-foreground text-sm">{course.language}</p>
            </div>
            {course.certificate && (
              <div className="p-4 rounded-lg bg-primary/10 border border-primary/30">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Certificado</span>
                </div>
                <p className="text-sm">Certificado incluso ao concluir</p>
              </div>
            )}
          </div>

          {/* Final CTA */}
          <div className="pt-4">
            <Link to="/auth">
              <Button size="lg" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold gap-2">
                <Play className="h-5 w-5 fill-current" />
                Começar Este Curso
              </Button>
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
