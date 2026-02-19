import { useGetRetailerOrders } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Loader2, Package } from 'lucide-react';
import OrderStatusBar from '../shared/OrderStatusBar';
import type { OrderStatus } from '../../backend';

export default function MyOrders() {
  const { data: orders, isLoading } = useGetRetailerOrders();

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center max-w-md mx-auto">
          <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-2">No orders yet</h2>
          <p className="text-muted-foreground">Your orders will appear here once you place them</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">My Orders</h1>
        <p className="text-muted-foreground">Track your order status and history</p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id.toString()}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Order #{order.id.toString()}</CardTitle>
                  <CardDescription>
                    {new Date(Number(order.createdAt) / 1000000).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </CardDescription>
                </div>
                <Badge
                  variant={
                    order.status === 'delivered'
                      ? 'default'
                      : order.status === 'cancelled'
                      ? 'destructive'
                      : 'secondary'
                  }
                  className="capitalize"
                >
                  {order.status === 'outForDelivery' ? 'Out for Delivery' : order.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <OrderStatusBar status={order.status} />
              
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Amount</p>
                    <p className="text-2xl font-bold text-varrin-blue">₹{order.totalAmount.toFixed(2)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Items</p>
                    <p className="text-lg font-semibold">{order.products.length}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
