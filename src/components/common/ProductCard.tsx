import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Product {
  id: number;
  name: string;
  image: string;
  brand: string;
  price: string;
  originalPrice?: string;
  rating: number;
  isNew?: boolean;
  discount?: number;
}

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  return (
    <motion.div
      className="relative flex-shrink-0 w-[120px] sm:w-40 md:w-56 rounded-md cursor-pointer transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.05, zIndex: 10 }}
      transition={{ duration: 0.2 }}
    >
      <Link to="/auth">
        <div className="relative overflow-hidden rounded-md w-full aspect-[3/4]">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300"
            style={{ transform: isHovered ? 'scale(1.1)' : 'scale(1)' }}
          />

          {/* Gradient Overlay */}
          <div className={cn(
            'absolute inset-0 transition-opacity duration-300',
            isHovered
              ? 'bg-gradient-to-t from-background via-background/60 to-transparent opacity-100'
              : 'bg-gradient-to-t from-background/80 to-transparent opacity-60'
          )} />

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.isNew && (
              <span className="px-2 py-0.5 text-[10px] font-bold bg-primary text-primary-foreground rounded">
                NOVO
              </span>
            )}
            {product.discount ? (
              <span className="px-2 py-0.5 text-[10px] font-bold bg-destructive text-destructive-foreground rounded">
                -{product.discount}%
              </span>
            ) : null}
          </div>

          {/* Wishlist */}
          <button
            onClick={(e) => {
              e.preventDefault();
              setIsLiked(!isLiked);
            }}
            className="absolute top-2 right-2 p-1 rounded-full bg-background/60 backdrop-blur-sm hover:bg-background/80 transition-colors"
          >
            <Heart
              className={cn(
                'h-3.5 w-3.5 transition-colors',
                isLiked ? 'text-primary fill-primary' : 'text-muted-foreground'
              )}
            />
          </button>

          {/* Cart Button on Hover */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="h-12 w-12 rounded-full bg-primary/90 flex items-center justify-center backdrop-blur-sm">
              <ShoppingCart className="h-5 w-5 text-primary-foreground" />
            </div>
          </motion.div>

          {/* Content Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-3">
            <h3 className="text-sm font-semibold text-foreground line-clamp-2 mb-1">
              {product.name}
            </h3>

            {isHovered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <p className="text-xs text-muted-foreground mb-1">{product.brand}</p>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-foreground">{product.price}</span>
                  {product.originalPrice && (
                    <span className="text-[10px] text-muted-foreground line-through">{product.originalPrice}</span>
                  )}
                </div>
                {product.rating > 0 && (
                  <div className="flex items-center gap-0.5 mt-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          'h-2.5 w-2.5',
                          i < Math.floor(product.rating)
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-muted-foreground/30'
                        )}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
