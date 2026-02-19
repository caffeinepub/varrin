import { useGetDeliveryPartnerOrders } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Loader2, DollarSign, Package, TrendingUp } from 'lucide-react';

export default function DeliveryEarnings() {
  const { data: orders, isLoading } = useGetDeliveryPartnerOrders();

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const deliveredOrders = orders?.filter((o) => o.status === 'delivered') || [];
  const todayOrders = deliveredOrders.filter((o) => {
    const orderDate = new Date(Number(o.createdAt) / 1000000);
    const today = new Date();
    return orderDate.toDateString() === today.toDateString();
  });

  const todayEarnings = todayOrders.reduce((sum, o) => sum + o.totalAmount * 0.1, 0);
  const weeklyEarnings = deliveredOrders.reduce((sum, o) => sum + o.totalAmount * 0.1, 0);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Earnings</h1>
        <p className="text-muted-foreground">Track your delivery income</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardDescription>Today's Income</CardDescription>
            <CardTitle className="text-3xl text-varrin-blue">₹{todayEarnings.toFixed(2)}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <DollarSign className="h-4 w-4" />
              <span>{todayOrders.length} deliveries</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Weekly Payout</CardDescription>
            <CardTitle className="text-3xl text-varrin-yellow">₹{weeklyEarnings.toFixed(2)}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              <span>{deliveredOrders.length} total deliveries</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Completed Deliveries</CardDescription>
            <CardTitle className="text-3xl text-varrin-blue">{deliveredOrders.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Package className="h-4 w-4" />
              <span>All time</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Deliveries</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {deliveredOrders.slice(0, 10).map((order) => (
              <div key={order.id.toString()} className="flex justify-between items-center border-b pb-3">
                <div>
                  <p className="font-medium">Order #{order.id.toString()}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(Number(order.createdAt) / 1000000).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <p className="font-semibold text-varrin-blue">₹{(order.totalAmount * 0.1).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
