import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MessageSquare, Heart, Share2, TrendingUp, Calendar, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface CommunityPost {
  id: number;
  author: string;
  avatar: string;
  content: string;
  likes: number;
  comments: number;
  timeAgo: string;
  topic: string;
}

export interface CommunityEvent {
  id: number;
  title: string;
  image: string;
  date: string;
  attendees: number;
  type: 'live' | 'workshop' | 'meetup';
}

interface CommunityHighlightProps {
  posts: CommunityPost[];
  events: CommunityEvent[];
  communityImage: string;
}

export function CommunityHighlight({ posts, events, communityImage }: CommunityHighlightProps) {
  return (
    <section className="py-16 bg-surface-1/30">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Users className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">Comunidade</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold">Conecte-se com Profissionais</h2>
          </div>
          <Link to="/auth">
            <Button variant="outline" className="hidden md:flex">
              Explorar Comunidade
            </Button>
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Community Image */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative h-full min-h-[300px] rounded-2xl overflow-hidden"
            >
              <img
                src={communityImage}
                alt="Comunidade BeautyStream"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="text-xl font-bold mb-2">Faça parte da nossa comunidade</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  +15.000 profissionais compartilhando conhecimento
                </p>
                <Link to="/auth">
                  <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    Participar Agora
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Trending Topics */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-2xl border border-border/50 p-6 h-full">
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Discussões em Alta</h3>
              </div>
              
              <div className="space-y-4">
                {posts.slice(0, 4).map((post, index) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link 
                      to="/auth"
                      className="block p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <img 
                          src={post.avatar} 
                          alt={post.author}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground line-clamp-2">
                            {post.content}
                          </p>
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <span className="text-primary">#{post.topic}</span>
                            <span className="flex items-center gap-1">
                              <Heart className="h-3 w-3" /> {post.likes}
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="h-3 w-3" /> {post.comments}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-2xl border border-border/50 p-6 h-full">
              <div className="flex items-center gap-2 mb-6">
                <Calendar className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Próximos Eventos</h3>
              </div>
              
              <div className="space-y-4">
                {events.map((event, index) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link 
                      to="/auth"
                      className="flex gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                        <img 
                          src={event.image} 
                          alt={event.title}
                          className="w-full h-full object-cover"
                        />
                        <div className={cn(
                          'absolute top-1 left-1 px-1.5 py-0.5 rounded text-[10px] font-bold',
                          event.type === 'live' && 'bg-destructive text-destructive-foreground',
                          event.type === 'workshop' && 'bg-primary text-primary-foreground',
                          event.type === 'meetup' && 'bg-secondary text-secondary-foreground'
                        )}>
                          {event.type === 'live' && 'LIVE'}
                          {event.type === 'workshop' && 'WORKSHOP'}
                          {event.type === 'meetup' && 'MEETUP'}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-foreground line-clamp-2 mb-1">
                          {event.title}
                        </h4>
                        <p className="text-xs text-muted-foreground">{event.date}</p>
                        <p className="text-xs text-primary mt-1">
                          {event.attendees} participantes
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
