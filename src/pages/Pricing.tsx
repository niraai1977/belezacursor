import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Logo, ThemeToggle, LanguageSelector } from '@/components/common';
import { 
  Check, 
  Crown, 
  Sparkles, 
  ArrowLeft,
  Play,
  Users,
  ShoppingBag,
  Award,
  Video,
  Download,
  MessageSquare,
  Star,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PlanFeature {
  text: string;
  included: boolean;
}

interface Plan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  icon: typeof Crown;
  popular?: boolean;
  features: PlanFeature[];
  buttonText: string;
  gradient: string;
}

const plans: Plan[] = [
  {
    id: 'premium',
    name: 'Premium',
    price: 'R$ 49,90',
    period: '/mês',
    description: 'Perfeito para quem está começando na jornada da beleza',
    icon: Sparkles,
    features: [
      { text: 'Acesso a todos os cursos', included: true },
      { text: 'Certificados de conclusão', included: true },
      { text: 'Downloads offline', included: true },
      { text: 'Comunidade exclusiva', included: true },
      { text: 'Mentorias 1:1', included: false },
      { text: 'Descontos no Marketplace', included: false },
      { text: 'Conteúdo exclusivo', included: false },
      { text: 'Suporte prioritário', included: false },
    ],
    buttonText: 'Escolher Premium',
    gradient: 'from-primary/20 to-primary/5',
  },
  {
    id: 'professional',
    name: 'Profissional',
    price: 'R$ 89,90',
    period: '/mês',
    description: 'Tudo que você precisa para dominar o mercado',
    icon: Crown,
    popular: true,
    features: [
      { text: 'Acesso a todos os cursos', included: true },
      { text: 'Certificados de conclusão', included: true },
      { text: 'Downloads offline', included: true },
      { text: 'Comunidade exclusiva', included: true },
      { text: '2 Mentorias 1:1 por mês', included: true },
      { text: '20% desconto no Marketplace', included: true },
      { text: 'Conteúdo exclusivo antecipado', included: true },
      { text: 'Suporte prioritário 24/7', included: true },
    ],
    buttonText: 'Escolher Profissional',
    gradient: 'from-primary/30 to-primary/10',
  },
];

const benefits = [
  { icon: Play, title: '+500 Cursos', description: 'Biblioteca completa' },
  { icon: Users, title: '+15k Membros', description: 'Comunidade ativa' },
  { icon: Award, title: 'Certificados', description: 'Reconhecimento oficial' },
  { icon: Video, title: '4K Ultra HD', description: 'Qualidade premium' },
];

export default function Pricing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/')}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
          </div>
          
          <Logo size="sm" />

          <div className="flex items-center gap-2">
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <Crown className="h-6 w-6 text-primary" />
              <span className="text-sm font-medium text-primary">Planos de Assinatura</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Escolha o plano ideal para <span className="text-primary">você</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Acesso ilimitado a cursos, comunidade exclusiva e todas as ferramentas 
              para transformar sua carreira na beleza.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Benefits Bar */}
      <section className="py-8 bg-surface-1/50 border-y border-border/50">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <benefit.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{benefit.title}</p>
                  <p className="text-xs text-muted-foreground">{benefit.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                className={cn(
                  'relative rounded-2xl border-2 p-8 transition-all duration-300',
                  plan.popular
                    ? 'border-primary bg-gradient-to-b from-primary/10 to-transparent scale-105 shadow-xl shadow-primary/10'
                    : 'border-border/50 bg-card hover:border-primary/50'
                )}
              >
                {/* Popular Badge */}
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <div className="px-4 py-1 bg-primary text-primary-foreground rounded-full text-sm font-bold flex items-center gap-1">
                      <Star className="h-3 w-3 fill-current" />
                      MAIS POPULAR
                    </div>
                  </div>
                )}

                {/* Plan Header */}
                <div className="text-center mb-8">
                  <div className={cn(
                    'inline-flex items-center justify-center h-14 w-14 rounded-xl mb-4',
                    `bg-gradient-to-br ${plan.gradient}`
                  )}>
                    <plan.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                </div>

                {/* Features List */}
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li 
                      key={featureIndex}
                      className={cn(
                        'flex items-center gap-3 text-sm',
                        !feature.included && 'text-muted-foreground/50'
                      )}
                    >
                      <div className={cn(
                        'h-5 w-5 rounded-full flex items-center justify-center',
                        feature.included 
                          ? 'bg-primary/20 text-primary' 
                          : 'bg-muted text-muted-foreground/50'
                      )}>
                        <Check className="h-3 w-3" />
                      </div>
                      <span className={feature.included ? '' : 'line-through'}>
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <Link to="/auth">
                  <Button 
                    size="lg" 
                    className={cn(
                      'w-full font-bold',
                      plan.popular 
                        ? 'bg-primary hover:bg-primary/90 text-primary-foreground' 
                        : 'bg-card hover:bg-muted border border-border'
                    )}
                  >
                    {plan.buttonText}
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ or Additional Info */}
      <section className="py-16 bg-surface-1/30">
        <div className="container mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto"
          >
            <h2 className="text-2xl font-bold mb-4">Garantia de 7 dias</h2>
            <p className="text-muted-foreground mb-6">
              Experimente sem compromisso. Se não ficar satisfeito nos primeiros 7 dias, 
              devolvemos 100% do seu investimento.
            </p>
            <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Cancele quando quiser
              </div>
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Suporte humanizado
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border/50">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} BeautyStream. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
