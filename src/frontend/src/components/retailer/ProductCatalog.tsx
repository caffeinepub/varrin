import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetProducts } from '../../hooks/useQueries';
import { useCart } from '../../hooks/useCart';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ShoppingCart, Plus, Minus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ProductCatalog() {
  const navigate = useNavigate();
  const { data: products, isLoading } = useGetProducts();
  const { cart, addToCart, getTotalItems } = useCart();
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const productImages: Record<string, string> = {
    bottle1L: '/assets/generated/product-1l-bottle.dim_800x800.png',
    bottle500ml: '/assets/generated/product-500ml-bottle.dim_800x800.png',
    bottle250ml: '/assets/generated/product-250ml-bottle.dim_800x800.png',
    can20L: '/assets/generated/product-20l-can.dim_800x800.png',
  };

  const handleQuantityChange = (productId: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[productId] || 0;
      const newValue = Math.max(0, current + delta);
      return { ...prev, [productId]: newValue };
    });
  };

  const handleAddToCart = (product: any) => {
    const quantity = quantities[product.id.toString()] || 0;
    if (quantity === 0) {
      toast.error('Please select quantity');
      return;
    }

    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity,
    });

    setQuantities((prev) => ({ ...prev, [product.id.toString()]: 0 }));
    toast.success(`${product.name} added to cart`);
  };

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Order Water</h1>
          <p className="text-muted-foreground">Select products and add to cart</p>
        </div>
        <Button
          onClick={() => navigate({ to: '/retailer/checkout' })}
          className="bg-varrin-blue hover:bg-varrin-blue/90"
          disabled={getTotalItems() === 0}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          Cart ({getTotalItems()})
        </Button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {products?.map((product) => {
          const quantity = quantities[product.id.toString()] || 0;
          return (
            <Card key={product.id.toString()} className="flex flex-col">
              <CardHeader>
                <div className="aspect-square bg-gradient-to-br from-varrin-blue/5 to-varrin-yellow/5 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                  <img
                    src={productImages[product.productType]}
                    alt={product.name}
                    className="h-full w-full object-contain p-4"
                  />
                </div>
                <CardTitle>{product.name}</CardTitle>
                <CardDescription>
                  <span className="text-2xl font-bold text-varrin-blue">₹{product.price}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex items-center justify-center gap-4">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleQuantityChange(product.id.toString(), -1)}
                    disabled={quantity === 0}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleQuantityChange(product.id.toString(), 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  onClick={() => handleAddToCart(product)}
                  disabled={quantity === 0}
                  className="w-full bg-varrin-yellow hover:bg-varrin-yellow/90 text-varrin-blue"
                >
                  Add to Cart
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
