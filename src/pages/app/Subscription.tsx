import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
// Layout provided by SubscriberLayoutOutlet
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Star, Zap, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const plans = [
  {
    id: 'free',
    name: 'Gratuito',
    price: 'R$ 0',
    period: '/mês',
    description: 'Acesso básico à plataforma',
    features: ['Acesso a cursos gratuitos', 'Comunidade básica', 'Suporte por email'],
    icon: Star,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 'R$ 49,90',
    period: '/mês',
    description: 'Acesso completo aos cursos',
    features: ['Acesso ilimitado a cursos', 'Downloads offline', 'Certificados'],
    icon: Crown,
    popular: true,
  },
  {
    id: 'professional',
    name: 'Profissional',
    price: 'R$ 89,90',
    period: '/mês',
    description: 'Para profissionais da beleza',
    features: ['Tudo do Premium', 'Mentorias exclusivas', 'Networking'],
    icon: Zap,
  },
];

export default function Subscription() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentPlan, setCurrentPlan] = useState<string>('free');
  const [loadingCurrent, setLoadingCurrent] = useState(true);
  const [savingPlan, setSavingPlan] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    supabase
      .from('user_subscriptions' as any)
      .select('plan')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        const typedData = data as unknown as { plan?: string } | null;
        setCurrentPlan(typedData?.plan || 'free');
        setLoadingCurrent(false);
      });
  }, [user?.id]);

  const handleChoosePlan = async (planId: string) => {
    if (!user) {
      navigate('/auth');
      return;
    }

    setSavingPlan(planId);

    const { error } = await supabase
      .from('user_subscriptions' as any)
      .upsert(
        {
          user_id: user.id,
          plan: planId,
          status: 'active',
          started_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' },
      );

    if (error) {
      toast.error('Erro ao atualizar assinatura.');
      setSavingPlan(null);
      return;
    }

    setCurrentPlan(planId);
    toast.success('Assinatura atualizada! Redirecionando para seu dashboard...');
    navigate('/app');
  };

  return (
    <>
      <div className="max-w-5xl mx-auto px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          <Card className="border-primary">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Crown className="h-5 w-5 text-primary" />
                    Seu Plano Atual
                  </CardTitle>
                  <CardDescription>{loadingCurrent ? 'Carregando...' : `Você está no plano ${currentPlan}`}</CardDescription>
                </div>
                <Badge className="bg-primary text-primary-foreground">Ativo</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Ao trocar de plano, você volta automaticamente para o dashboard do assinante.</p>
            </CardContent>
          </Card>

          <div>
            <h2 className="text-2xl font-bold text-foreground mb-6">Escolha seu plano</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {plans.map((plan, index) => {
                const Icon = plan.icon;
                const isCurrent = currentPlan === plan.id;
                const isSavingThis = savingPlan === plan.id;

                return (
                  <motion.div key={plan.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                    <Card className={`relative h-full ${isCurrent ? 'border-primary ring-2 ring-primary/20' : ''}`}>
                      {plan.popular && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                          <Badge className="bg-primary text-primary-foreground">Mais popular</Badge>
                        </div>
                      )}
                      <CardHeader className="pt-8">
                        <div className="flex items-center gap-2 mb-2">
                          <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${isCurrent ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <CardTitle>{plan.name}</CardTitle>
                        </div>
                        <div className="mt-2">
                          <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                          <span className="text-muted-foreground">{plan.period}</span>
                        </div>
                        <CardDescription>{plan.description}</CardDescription>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <ul className="space-y-3">
                          {plan.features.map((feature, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                              <span className="text-sm text-muted-foreground">{feature}</span>
                            </li>
                          ))}
                        </ul>

                        <Button
                          className="w-full"
                          variant={isCurrent ? 'outline' : 'default'}
                          disabled={isCurrent || !!savingPlan}
                          onClick={() => handleChoosePlan(plan.id)}
                        >
                          {isSavingThis ? (
                            <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Processando...</>
                          ) : isCurrent ? (
                            'Plano atual'
                          ) : (
                            'Assinar e ir para meu dashboard'
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <Card className="bg-muted/50">
            <CardContent className="py-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
                  <Check className="h-6 w-6 text-success" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Garantia de 7 dias</h3>
                  <p className="text-sm text-muted-foreground">Teste sem riscos. Caso não goste, solicite reembolso em até 7 dias.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </>
  );
}
