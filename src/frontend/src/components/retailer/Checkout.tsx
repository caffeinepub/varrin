import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCart } from '../../hooks/useCart';
import { useCreateOrder } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Separator } from '../ui/separator';
import { ArrowLeft, CreditCard, Smartphone, Building2, Wallet } from 'lucide-react';
import { toast } from 'sonner';

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, clearCart, getTotalAmount } = useCart();
  const createOrder = useCreateOrder();
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [acceptedPolicy, setAcceptedPolicy] = useState(false);

  const handlePlaceOrder = async () => {
    if (!acceptedPolicy) {
      toast.error('Please accept the no return policy');
      return;
    }

    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    try {
      const items: Array<[bigint, bigint]> = cart.map((item) => [
        item.productId,
        BigInt(item.quantity),
      ]);

      await createOrder.mutateAsync(items);
      clearCart();
      toast.success('Order placed successfully!');
      navigate({ to: '/retailer/orders' });
    } catch (error) {
      toast.error('Failed to place order');
      console.error(error);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-3xl font-bold text-foreground mb-4">Your cart is empty</h1>
          <p className="text-muted-foreground mb-6">Add some products to continue</p>
          <Button onClick={() => navigate({ to: '/retailer/products' })} className="bg-varrin-blue hover:bg-varrin-blue/90">
            Browse Products
          </Button>
        </div>
      </div>
    );
  }

  const paymentOptions = [
    { id: 'cod', label: 'Cash on Delivery', icon: Wallet },
    { id: 'upi', label: 'UPI', icon: Smartphone },
    { id: 'banking', label: 'Internet Banking', icon: Building2 },
    { id: 'credit', label: 'Credit', icon: CreditCard },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        variant="ghost"
        onClick={() => navigate({ to: '/retailer/products' })}
        className="mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Products
      </Button>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
              <CardDescription>Review your items</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.productId.toString()} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                    </div>
                    <p className="font-semibold">₹{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment Method</CardTitle>
              <CardDescription>Select your preferred payment option</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                <div className="space-y-3">
                  {paymentOptions.map((option) => {
                    const Icon = option.icon;
                    return (
                      <div key={option.id} className="flex items-center space-x-3 border rounded-lg p-4">
                        <RadioGroupItem value={option.id} id={option.id} />
                        <Label htmlFor={option.id} className="flex items-center gap-2 cursor-pointer flex-1">
                          <Icon className="h-5 w-5 text-varrin-blue" />
                          {option.label}
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          <Card className="border-varrin-yellow">
            <CardContent className="pt-6">
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="policy"
                  checked={acceptedPolicy}
                  onCheckedChange={(checked) => setAcceptedPolicy(checked as boolean)}
                />
                <Label htmlFor="policy" className="text-sm cursor-pointer">
                  I accept <span className="font-semibold text-varrin-blue">No Return & No Refund</span> once delivered.
                  This is a mandatory requirement to place your order.
                </Label>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Order Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>₹{getTotalAmount().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="text-green-600">Free</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-varrin-blue">₹{getTotalAmount().toFixed(2)}</span>
                </div>
              </div>

              <div className="bg-varrin-yellow/10 rounded-lg p-3">
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold">Estimated Delivery:</span> 2-4 hours
                </p>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                onClick={handlePlaceOrder}
                disabled={!acceptedPolicy || createOrder.isPending}
                className="w-full bg-varrin-blue hover:bg-varrin-blue/90"
              >
                {createOrder.isPending ? 'Placing Order...' : 'Place Order'}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
