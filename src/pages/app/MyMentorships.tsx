import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
// Layout provided by SubscriberLayoutOutlet
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  GraduationCap,
  ShoppingBag,
  Zap,
  Loader2,
  Clock,
  Calendar,
} from 'lucide-react';
import { useMyMentorshipPurchases } from '@/hooks/useMentorshipPurchases';

export default function MyMentorships() {
  const { data: purchases, isLoading } = useMyMentorshipPurchases();

  const activePurchases = useMemo(
    () => (purchases || []).filter(p => p.mentorship && p.status === 'active'),
    [purchases],
  );

  const completedPurchases = useMemo(
    () => (purchases || []).filter(p => p.mentorship && p.status === 'completed'),
    [purchases],
  );

  return (
    <>
      <div className="p-4 lg:p-6 space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-foreground mb-1">Minhas Mentorias</h1>
          <p className="text-muted-foreground">Todas as mentorias que você adquiriu</p>
        </motion.div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (!purchases || purchases.length === 0) ? (
          <Card className="bg-surface-1 border-border">
            <CardContent className="py-12 text-center">
              <GraduationCap className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Nenhuma mentoria adquirida</h3>
              <p className="text-sm text-muted-foreground mb-4 max-w-md mx-auto">
                Você ainda não comprou nenhuma mentoria. Explore o marketplace para encontrar mentores incríveis!
              </p>
              <Link to="/app/marketplace">
                <Button className="gap-2">
                  <ShoppingBag className="h-4 w-4" />
                  Explorar Marketplace
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* Active Mentorships */}
            {activePurchases.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  Ativas ({activePurchases.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activePurchases.map((purchase) => (
                    <MentorshipCard key={purchase.id} purchase={purchase} />
                  ))}
                </div>
              </section>
            )}

            {/* Completed */}
            {completedPurchases.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  Concluídas ({completedPurchases.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {completedPurchases.map((purchase) => (
                    <MentorshipCard key={purchase.id} purchase={purchase} />
                  ))}
                </div>
              </section>
            )}

            {/* If all have unknown status, show them all */}
            {activePurchases.length === 0 && completedPurchases.length === 0 && purchases.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-primary" />
                  Todas as Mentorias ({purchases.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {purchases.filter(p => p.mentorship).map((purchase) => (
                    <MentorshipCard key={purchase.id} purchase={purchase} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function MentorshipCard({ purchase }: { purchase: any }) {
  const m = purchase.mentorship;
  if (!m) return null;

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.15 }}>
      <Card className="bg-surface-1 border-border overflow-hidden">
        <div className="relative aspect-video">
          {m.cover_url ? (
            <img src={m.cover_url} alt={m.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <Zap className="h-8 w-8 text-primary/50" />
            </div>
          )}
          <Badge className="absolute top-2 right-2 bg-primary text-primary-foreground border-0">
            {purchase.status === 'completed' ? 'Concluída' : 'Ativa'}
          </Badge>
        </div>
        <CardContent className="p-4 space-y-2">
          <h3 className="font-semibold text-foreground">{m.title}</h3>
          {m.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">{m.description}</p>
          )}
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {m.duration_minutes}min
            </span>
            <span>R$ {Number(m.price).toFixed(2)}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            Adquirida em {new Date(purchase.purchased_at).toLocaleDateString('pt-BR')}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
