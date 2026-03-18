import { useState, useEffect } from 'react';
// Layout provided by CreatorLayoutOutlet
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, TrendingUp, CreditCard, Wallet, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { HelpGuide } from '@/components/common/HelpGuide';

export default function CreatorEarnings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [courseCount, setCourseCount] = useState(0);
  const [paidCourseCount, setPaidCourseCount] = useState(0);
  const [enrollmentCount, setEnrollmentCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      setLoading(true);
      const { data: courses } = await supabase.from('courses').select('id, price').eq('creator_id', user.id);
      const allCourses = courses || [];
      setCourseCount(allCourses.length);
      setPaidCourseCount(allCourses.filter(c => c.price && c.price > 0).length);

      if (allCourses.length > 0) {
        const { count } = await supabase
          .from('enrollments')
          .select('id', { count: 'exact', head: true })
          .in('course_id', allCourses.map(c => c.id));
        setEnrollmentCount(count || 0);
      }
      setLoading(false);
    };
    fetch();
  }, [user]);

  const stats = [
    { icon: DollarSign, label: 'Cursos Pagos', value: paidCourseCount.toString() },
    { icon: TrendingUp, label: 'Total de Cursos', value: courseCount.toString() },
    { icon: CreditCard, label: 'Matrículas', value: enrollmentCount.toString() },
    { icon: Wallet, label: 'Status', value: 'Em breve' },
  ];

  return (
    <>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Ganhos</h1>
          <p className="text-muted-foreground">Acompanhe sua receita e pagamentos.</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((s) => (
                <Card key={s.label} className="bg-card border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <s.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">{s.label}</p>
                        <p className="text-xl font-bold">{s.value}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="bg-card border-border/50">
              <CardContent className="py-12 text-center">
                <DollarSign className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Sistema de pagamentos em breve</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  O sistema de ganhos e repasses será ativado em breve. Por enquanto, acompanhe seus cursos e matrículas acima.
                </p>
              </CardContent>
            </Card>

            <HelpGuide
              title="Como começar a ganhar na plataforma"
              description="Entenda o modelo de monetização"
              steps={[
                { title: 'Crie cursos pagos', description: 'Defina um preço para seus cursos. Cursos gratuitos podem servir de isca para os pagos.' },
                { title: 'Ofereça mentorias', description: 'Crie sessões de mentoria individuais com valores diferenciados.' },
                { title: 'Aumente suas matrículas', description: 'Quanto mais alunos matriculados, maior sua receita mensal.' },
                { title: 'Acompanhe os repasses', description: 'Os pagamentos são processados mensalmente conforme a política da plataforma.' },
              ]}
              tips={[
                'Mantenha uma variedade de preços para atingir diferentes públicos.',
                'Cursos com certificado tendem a converter melhor.',
              ]}
            />
          </>
        )}
      </div>
    </>
  );
}
