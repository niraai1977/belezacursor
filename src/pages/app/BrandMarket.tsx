import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
// Layout provided by BrandLayoutOutlet
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Package, ShoppingCart, DollarSign, Plus, Star, MoreVertical,
  Edit, Trash2, Loader2, Eye,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { HelpGuide } from '@/components/common/HelpGuide';

interface Product {
  id: string;
  title: string;
  price: number;
  original_price: number | null;
  category: string;
  brand: string | null;
  cover_url: string | null;
  rating: number;
  stock: number;
  is_new: boolean;
  discount: number;
  status: string;
  created_at: string;
}

export default function BrandMarket() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('company_id', user.id)
      .order('created_at', { ascending: false });

    if (error) toast.error('Erro ao carregar produtos.');
    else setProducts((data || []) as unknown as Product[]);
    setLoading(false);
  };

  useEffect(() => { fetchProducts(); }, [user]);

  const handleDelete = async (id: string, title: string) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) toast.error('Erro ao excluir.');
    else { toast.success(`"${title}" excluído.`); fetchProducts(); }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    const { error } = await supabase.from('products').update({ status: newStatus }).eq('id', id);
    if (error) toast.error('Erro ao alterar status.');
    else { toast.success(`Status alterado para ${newStatus === 'active' ? 'ativo' : 'inativo'}.`); fetchProducts(); }
  };

  const activeProducts = products.filter(p => p.status === 'active');
  const inactiveProducts = products.filter(p => p.status !== 'active');

  const stats = [
    { icon: Package, label: 'Produtos Ativos', value: activeProducts.length.toString(), color: 'bg-primary/10 text-primary' },
    { icon: ShoppingCart, label: 'Total de Produtos', value: products.length.toString(), color: 'bg-blue-500/10 text-blue-500' },
    { icon: DollarSign, label: 'Inativos', value: inactiveProducts.length.toString(), color: 'bg-muted text-muted-foreground' },
  ];

  return (
    <>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Dashboard da Marca</h1>
            <p className="text-muted-foreground">Gerencie seus produtos no marketplace.</p>
          </div>
          <Button className="gap-2" onClick={() => toast.info('Formulário de novo produto em breve.')}>
            <Plus className="h-4 w-4" />Novo Produto
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {stats.map((stat, index) => (
                <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}>
                  <Card className="bg-card border-border/50">
                    <CardContent className="flex items-center gap-3 p-5">
                      <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                        <stat.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                        <p className="text-xl font-bold">{stat.value}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Products List */}
            {products.length === 0 ? (
              <div className="space-y-4">
                <Card className="bg-card border-border/50">
                  <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                    <Package className="h-12 w-12 text-muted-foreground/30 mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Nenhum produto cadastrado</h3>
                    <p className="text-sm text-muted-foreground max-w-md">
                      Cadastre seu primeiro produto para começar a vender no marketplace.
                    </p>
                    <Button className="mt-4 gap-2" onClick={() => toast.info('Formulário de novo produto em breve.')}>
                      <Plus className="h-4 w-4" />Cadastrar Produto
                    </Button>
                  </CardContent>
                </Card>
                <HelpGuide
                  title="Como vender no marketplace"
                  description="Guia passo a passo para cadastrar e vender produtos"
                  steps={[
                    { title: 'Complete seu perfil de empresa', description: 'Acesse suas configurações e preencha os dados da empresa: CNPJ, endereço e dados do responsável.' },
                    { title: 'Cadastre seus produtos', description: 'Clique em "Novo Produto" e preencha título, descrição, preço, categoria e foto de capa.' },
                    { title: 'Ative o produto', description: 'Produtos ativos ficam visíveis para todos os usuários no marketplace da plataforma.' },
                    { title: 'Acompanhe os resultados', description: 'Monitore o desempenho dos seus produtos neste dashboard.' },
                  ]}
                  tips={[
                    'Fotos de alta qualidade aumentam as vendas em até 40%.',
                    'Ofereça descontos iniciais para atrair os primeiros clientes.',
                    'Mantenha o estoque atualizado para evitar vendas sem produto.',
                  ]}
                />
              </div>
            ) : (
              <Card className="bg-card border-border/50">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">Meus Produtos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {products.map((product) => (
                      <div key={product.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          {product.cover_url ? (
                            <img src={product.cover_url} alt="" className="h-12 w-12 rounded-lg object-cover" />
                          ) : (
                            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Package className="h-5 w-5 text-primary" />
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-sm">{product.title}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>R$ {Number(product.price).toFixed(2)}</span>
                              <span>•</span>
                              <span>{product.stock} em estoque</span>
                              {product.rating > 0 && (
                                <>
                                  <span>•</span>
                                  <span className="flex items-center gap-0.5"><Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />{product.rating}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className={product.status === 'active' ? 'bg-green-500/10 text-green-500 border-green-500/30' : 'bg-muted text-muted-foreground'}>
                            {product.status === 'active' ? 'Ativo' : 'Inativo'}
                          </Badge>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleToggleStatus(product.id, product.status)}>
                                <Eye className="h-4 w-4 mr-2" />{product.status === 'active' ? 'Desativar' : 'Ativar'}
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(product.id, product.title)}>
                                <Trash2 className="h-4 w-4 mr-2" />Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </>
  );
}
