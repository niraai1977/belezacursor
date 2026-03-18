import { useState, useEffect } from 'react';
// Layout provided by CreatorLayoutOutlet
import { Card, CardContent } from '@/components/ui/card';
import { Users, TrendingUp, Award, MessageSquare, Loader2, BookOpen } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { HelpGuide } from '@/components/common/HelpGuide';

export default function CreatorStudents() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [enrollmentCount, setEnrollmentCount] = useState(0);
  const [courseCount, setCourseCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      setLoading(true);
      const { data: courses } = await supabase.from('courses').select('id').eq('creator_id', user.id);
      const courseIds = (courses || []).map(c => c.id);
      setCourseCount(courseIds.length);

      if (courseIds.length > 0) {
        const { count } = await supabase
          .from('enrollments')
          .select('id', { count: 'exact', head: true })
          .in('course_id', courseIds);
        setEnrollmentCount(count || 0);
      }
      setLoading(false);
    };
    fetch();
  }, [user]);

  const stats = [
    { icon: Users, label: 'Total de Alunos', value: enrollmentCount.toString(), change: `em ${courseCount} curso(s)` },
    { icon: BookOpen, label: 'Cursos', value: courseCount.toString(), change: 'criado(s) por você' },
  ];

  return (
    <>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Alunos</h1>
          <p className="text-muted-foreground">Acompanhe seus alunos matriculados.</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        <p className="text-xs text-muted-foreground">{s.change}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {enrollmentCount === 0 && (
              <HelpGuide
                title="Como atrair alunos para seus cursos"
                description="Siga estes passos para começar a receber matrículas"
                steps={[
                  { title: 'Crie um curso completo', description: 'Vá em "Meus Cursos" e crie um curso com título atrativo, descrição detalhada e capa profissional.' },
                  { title: 'Adicione aulas de qualidade', description: 'Grave vídeos curtos e objetivos. Organize em módulos para facilitar o aprendizado.' },
                  { title: 'Publique o curso', description: 'Após adicionar as aulas, clique em "Publicar" para que o curso fique visível na plataforma.' },
                  { title: 'Compartilhe nas redes sociais', description: 'Divulgue o link do curso no Instagram, YouTube e grupos de WhatsApp.' },
                ]}
                tips={[
                  'Cursos gratuitos atraem mais alunos iniciais e geram reputação.',
                  'Responda dúvidas rapidamente para manter o engajamento alto.',
                ]}
              />
            )}
          </>
        )}
      </div>
    </>
  );
}
