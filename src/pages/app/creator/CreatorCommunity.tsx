import { useState, useEffect } from 'react';
// Layout provided by CreatorLayoutOutlet
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare, Users, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { HelpGuide } from '@/components/common/HelpGuide';

export default function CreatorCommunity() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [questionCount, setQuestionCount] = useState(0);
  const [unansweredCount, setUnansweredCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      setLoading(true);
      // Get questions on lessons of creator's courses
      const { data: courses } = await supabase.from('courses').select('id').eq('creator_id', user.id);
      const courseIds = (courses || []).map(c => c.id);

      if (courseIds.length > 0) {
        const { data: lessons } = await supabase.from('lessons').select('id').in('course_id', courseIds);
        const lessonIds = (lessons || []).map(l => l.id);

        if (lessonIds.length > 0) {
          const { count: total } = await supabase
            .from('lesson_questions')
            .select('id', { count: 'exact', head: true })
            .in('lesson_id', lessonIds);
          setQuestionCount(total || 0);

          const { count: unanswered } = await supabase
            .from('lesson_questions')
            .select('id', { count: 'exact', head: true })
            .in('lesson_id', lessonIds)
            .is('answer', null);
          setUnansweredCount(unanswered || 0);
        }
      }
      setLoading(false);
    };
    fetch();
  }, [user]);

  return (
    <>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Comunidade</h1>
          <p className="text-muted-foreground">Interaja com seus alunos e responda perguntas.</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="bg-card border-border/50">
                <CardContent className="flex items-center gap-3 p-5">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <MessageSquare className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Perguntas Recebidas</p>
                    <p className="text-xl font-bold">{questionCount}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card border-border/50">
                <CardContent className="flex items-center gap-3 p-5">
                  <div className="h-10 w-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                    <MessageSquare className="h-5 w-5 text-yellow-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Aguardando Resposta</p>
                    <p className="text-xl font-bold">{unansweredCount}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {questionCount === 0 && (
              <Card className="bg-card border-border/50">
                <CardContent className="py-12 text-center">
                  <MessageSquare className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Nenhuma pergunta ainda</h3>
                  <p className="text-sm text-muted-foreground">
                    Quando seus alunos fizerem perguntas nas aulas, elas aparecerão aqui.
                  </p>
                </CardContent>
              </Card>
            )}

            <HelpGuide
              title="Como engajar sua comunidade"
              description="Dicas para manter seus alunos ativos"
              steps={[
                { title: 'Responda perguntas rapidamente', description: 'Alunos que recebem respostas rápidas têm maior taxa de conclusão dos cursos.' },
                { title: 'Incentive discussões nas aulas', description: 'Ao final de cada aula, proponha uma reflexão ou exercício para gerar interação.' },
                { title: 'Agende Lives periódicas', description: 'Transmissões ao vivo criam conexão direta com seus alunos e tiram dúvidas em tempo real.' },
              ]}
              tips={[
                'Responda pelo menos uma vez ao dia para manter o engajamento.',
                'Use as perguntas recorrentes como inspiração para novas aulas.',
              ]}
            />
          </>
        )}
      </div>
    </>
  );
}
