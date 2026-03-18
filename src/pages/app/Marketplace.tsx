import { useState } from 'react';
import { motion } from 'framer-motion';
// Layout provided by SubscriberLayoutOutlet
import { useActiveProducts, Product } from '@/hooks/useProducts';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  ShoppingBag, Search, Star, Heart, Filter, Package, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const categoryOptions = [
  { value: 'all', label: 'Todas Categorias' },
  { value: 'cabelo', label: 'Cabelo' },
  { value: 'skincare', label: 'Skincare' },
  { value: 'maquiagem', label: 'Maquiagem' },
  { value: 'unhas', label: 'Unhas' },
  { value: 'corpo', label: 'Corpo' },
  { value: 'ferramentas', label: 'Ferramentas' },
  { value: 'geral', label: 'Geral' },
];

function ProductCard({ product }: { product: Product }) {
  const [isLiked, setIsLiked] = useState(false);

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ duration: 0.2 }}
      className="rounded-xl overflow-hidden bg-card border border-border/50 transition-all duration-300"
    >
      <div className="relative aspect-square overflow-hidden bg-muted/30">
        {product.cover_url ? (
          <img src={product.cover_url} alt={product.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
            <Package className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.is_new && (
            <Badge className="bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5">NOVO</Badge>
          )}
          {product.discount > 0 && (
            <Badge className="bg-destructive text-destructive-foreground text-[10px] font-bold px-2 py-0.5">
              -{product.discount}%
            </Badge>
          )}
        </div>
        <button
          onClick={() => setIsLiked(!isLiked)}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors"
        >
          <Heart className={cn('h-4 w-4 transition-colors', isLiked ? 'text-primary fill-primary' : 'text-muted-foreground')} />
        </button>
      </div>
      <div className="p-3">
        <p className="text-xs text-muted-foreground mb-1">{product.company_name || product.brand || 'Marca'}</p>
        <h3 className="text-sm font-medium text-foreground line-clamp-2 mb-2">{product.title}</h3>
        <div className="flex items-center gap-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={cn('h-3 w-3', i < Math.floor(product.rating) ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground/30')}
            />
          ))}
          <span className="text-xs text-muted-foreground ml-1">({product.rating})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-base font-bold text-foreground">
            R$ {Number(product.price).toFixed(2).replace('.', ',')}
          </span>
          {product.original_price && product.original_price > product.price && (
            <span className="text-xs text-muted-foreground line-through">
              R$ {Number(product.original_price).toFixed(2).replace('.', ',')}
            </span>
          )}
        </div>
        {product.stock > 0 && product.stock <= 10 && (
          <p className="text-xs text-destructive mt-1">Últimas {product.stock} unidades!</p>
        )}
      </div>
    </motion.div>
  );
}

export default function Marketplace() {
  const { data: products, isLoading } = useActiveProducts();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filtered = (products || []).filter((p) => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.brand || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.company_name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <div className="p-4 lg:p-6 space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-primary" />
            Marketplace
          </h1>
          <p className="text-muted-foreground mt-1">
            Descubra os melhores produtos de beleza oferecidos pelas nossas marcas parceiras.
          </p>
        </motion.div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar produtos, marcas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categoryOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <Card className="border-border/50">
            <CardContent className="py-16 text-center">
              <ShoppingBag className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Nenhum produto disponível</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                {searchTerm || selectedCategory !== 'all'
                  ? 'Nenhum produto encontrado com os filtros selecionados. Tente mudar a busca.'
                  : 'As marcas parceiras ainda não cadastraram produtos. Volte em breve!'}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
