import { useNavigate } from '@tanstack/react-router';
import { useGetAvailableOrders, useAcceptOrder } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Loader2, MapPin, Package, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

export default function AvailableOrders() {
  const navigate = useNavigate();
  const { data: orders, isLoading } = useGetAvailableOrders();
  const acceptOrder = useAcceptOrder();

  const handleAccept = async (orderId: bigint) => {
    try {
      await acceptOrder.mutateAsync(orderId);
      toast.success('Order accepted successfully!');
      navigate({ to: `/delivery/routing/${orderId.toString()}` });
    } catch (error) {
      toast.error('Failed to accept order');
      console.error(error);
    }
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Available Orders</h1>
        <p className="text-muted-foreground">Accept orders and start delivering</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {orders?.map((order) => {
          const crateCount = order.products.reduce((sum, [_, qty]) => sum + Number(qty), 0);
          const earnings = order.totalAmount * 0.1; // 10% commission

          return (
            <Card key={order.id.toString()}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle>Order #{order.id.toString()}</CardTitle>
                  <Badge className="bg-varrin-yellow text-varrin-blue">New</Badge>
                </div>
                <CardDescription>
                  {new Date(Number(order.createdAt) / 1000000).toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>Distance: ~2.5 km</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    <span>Crates: {crateCount}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span className="font-semibold text-varrin-blue">Earnings: ₹{earnings.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => handleAccept(order.id)}
                    disabled={acceptOrder.isPending}
                    className="flex-1 bg-varrin-blue hover:bg-varrin-blue/90"
                  >
                    Accept
                  </Button>
                  <Button variant="outline" className="flex-1">
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {(!orders || orders.length === 0) && (
          <div className="col-span-full text-center py-12">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">No orders available</h2>
            <p className="text-muted-foreground">Check back soon for new delivery opportunities</p>
          </div>
        )}
      </div>
    </div>
  );
}
