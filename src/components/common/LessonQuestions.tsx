import { useState, useEffect } from 'react';
import { MessageCircle, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Question {
  id: string;
  question: string;
  answer: string | null;
  answered_at: string | null;
  created_at: string;
  user_id: string;
  user_name?: string;
}

interface LessonQuestionsProps {
  lessonId: string;
  isCreator?: boolean;
}

export function LessonQuestions({ lessonId, isCreator = false }: LessonQuestionsProps) {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [answeringId, setAnsweringId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchQuestions = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('lesson_questions')
      .select('id, question, answer, answered_at, created_at, user_id')
      .eq('lesson_id', lessonId)
      .order('created_at', { ascending: false });

    if (data) {
      // Fetch display names
      const userIds = [...new Set(data.map((q: any) => q.user_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, display_name')
        .in('user_id', userIds);

      const nameMap: Record<string, string> = {};
      (profiles || []).forEach((p: any) => {
        nameMap[p.user_id] = p.display_name || 'Aluno';
      });

      setQuestions(
        data.map((q: any) => ({
          ...q,
          user_name: nameMap[q.user_id] || 'Aluno',
        }))
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    if (lessonId) fetchQuestions();
  }, [lessonId]);

  const handleAskQuestion = async () => {
    if (!user || !newQuestion.trim()) return;
    setSubmitting(true);
    const { error } = await supabase
      .from('lesson_questions')
      .insert({ lesson_id: lessonId, user_id: user.id, question: newQuestion.trim() });

    if (error) {
      toast.error('Erro ao enviar pergunta.');
    } else {
      toast.success('Pergunta enviada!');
      setNewQuestion('');
      fetchQuestions();
    }
    setSubmitting(false);
  };

  const handleAnswer = async (questionId: string) => {
    if (!user || !answerText.trim()) return;
    setSubmitting(true);
    const { error } = await supabase
      .from('lesson_questions')
      .update({ answer: answerText.trim(), answered_by: user.id, answered_at: new Date().toISOString() })
      .eq('id', questionId);

    if (error) {
      toast.error('Erro ao responder.');
    } else {
      toast.success('Resposta enviada!');
      setAnsweringId(null);
      setAnswerText('');
      fetchQuestions();
    }
    setSubmitting(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <MessageCircle className="h-4 w-4 text-primary" />
        <h4 className="text-sm font-semibold text-foreground">
          Perguntas ({questions.length})
        </h4>
      </div>

      {/* Ask a question (subscriber) */}
      {!isCreator && user && (
        <div className="flex gap-2">
          <Textarea
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Faça uma pergunta sobre esta aula..."
            className="min-h-[50px] text-sm flex-1"
          />
          <Button
            size="icon"
            onClick={handleAskQuestion}
            disabled={!newQuestion.trim() || submitting}
            className="h-auto"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Questions list */}
      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
          <Loader2 className="h-4 w-4 animate-spin" />
          Carregando perguntas...
        </div>
      ) : questions.length === 0 ? (
        <p className="text-sm text-muted-foreground py-2">
          Nenhuma pergunta ainda. Seja o primeiro a perguntar!
        </p>
      ) : (
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
          {questions.map((q) => (
            <div key={q.id} className="rounded-lg border border-border bg-muted/20 p-3 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-medium text-foreground">{q.user_name}</span>
                  <span className="text-xs text-muted-foreground ml-2">
                    {format(new Date(q.created_at), "dd MMM yyyy", { locale: ptBR })}
                  </span>
                </div>
                {q.answer && (
                  <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                )}
              </div>
              <p className="text-sm text-foreground">{q.question}</p>

              {q.answer ? (
                <div className="ml-4 pl-3 border-l-2 border-primary/30">
                  <span className="text-xs font-medium text-primary">Resposta do criador</span>
                  <p className="text-sm text-muted-foreground mt-0.5">{q.answer}</p>
                </div>
              ) : isCreator ? (
                answeringId === q.id ? (
                  <div className="ml-4 space-y-2">
                    <Textarea
                      value={answerText}
                      onChange={(e) => setAnswerText(e.target.value)}
                      placeholder="Escreva sua resposta..."
                      className="min-h-[50px] text-sm"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleAnswer(q.id)} disabled={submitting}>
                        Responder
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => { setAnsweringId(null); setAnswerText(''); }}>
                        Cancelar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { setAnsweringId(q.id); setAnswerText(''); }}
                    className="ml-4"
                  >
                    Responder
                  </Button>
                )
              ) : (
                !q.answer && (
                  <p className="text-xs text-muted-foreground ml-4 italic">Aguardando resposta do criador...</p>
                )
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
