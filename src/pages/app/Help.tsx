import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
// Layout provided by SubscriberLayoutOutlet
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Book, HelpCircle, Mail, MessageCircle, Search, Video } from 'lucide-react';

const faqs = [
  { question: 'Como faço para cancelar minha assinatura?', answer: 'Você pode cancelar sua assinatura a qualquer momento na página de Assinatura. O acesso continuará até o final do período pago.' },
  { question: 'Posso assistir os cursos offline?', answer: 'Sim! Com os planos Premium e Profissional, você pode baixar os cursos para assistir offline no aplicativo móvel.' },
  { question: 'Como obter certificados de conclusão?', answer: 'Ao completar 100% de um curso, o certificado é gerado automaticamente e fica disponível na sua área de cursos concluídos.' },
  { question: 'Quanto tempo tenho acesso aos cursos?', answer: 'Enquanto sua assinatura estiver ativa, você tem acesso ilimitado a todos os cursos da plataforma.' },
  { question: 'Como funciona a garantia de 7 dias?', answer: 'Se você não estiver satisfeito, pode solicitar o reembolso em até 7 dias após a assinatura, sem perguntas.' },
  { question: 'Posso compartilhar minha conta?', answer: 'Cada conta é individual e intransferível. Compartilhar credenciais viola nossos termos de uso.' },
];

const categories = [
  { icon: Video, title: 'Cursos e Conteúdo', description: 'Dúvidas sobre acesso e reprodução', articles: 12 },
  { icon: Mail, title: 'Conta e Perfil', description: 'Configurações e dados pessoais', articles: 8 },
  { icon: Book, title: 'Assinatura e Pagamentos', description: 'Planos, cobranças e cancelamentos', articles: 15 },
  { icon: MessageCircle, title: 'Comunidade', description: 'Participação e interações', articles: 6 },
];

export default function Help() {
  const { t } = useTranslation();

  return (
    <>
      <div className="max-w-4xl mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-8"
        >
          {/* Hero */}
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 mb-4">
              <HelpCircle className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Como podemos ajudar?</h2>
            <p className="text-muted-foreground mb-6">Encontre respostas rápidas ou entre em contato com nosso suporte</p>
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input placeholder="Buscar artigos de ajuda..." className="pl-10 h-12" />
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-4">Categorias</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {categories.map((category, index) => {
                const Icon = category.icon;
                return (
                  <motion.div key={category.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: index * 0.1 }}>
                    <Card className="cursor-pointer hover:border-primary transition-colors">
                      <CardContent className="flex items-center gap-4 py-4">
                        <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                          <Icon className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-foreground">{category.title}</h4>
                          <p className="text-sm text-muted-foreground">{category.description}</p>
                        </div>
                        <span className="text-sm text-muted-foreground">{category.articles} artigos</span>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* FAQs */}
          <Card>
            <CardHeader>
              <CardTitle>Perguntas Frequentes</CardTitle>
              <CardDescription>As dúvidas mais comuns dos nossos assinantes</CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card className="bg-muted/50">
            <CardContent className="py-8 text-center">
              <h3 className="text-xl font-semibold text-foreground mb-2">Ainda precisa de ajuda?</h3>
              <p className="text-muted-foreground mb-4">Nossa equipe de suporte está disponível 24/7 para ajudar você</p>
              <div className="flex justify-center gap-3">
                <Button><MessageCircle className="h-4 w-4 mr-2" />Iniciar chat</Button>
                <Button variant="outline"><Mail className="h-4 w-4 mr-2" />Enviar email</Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </>
  );
}
