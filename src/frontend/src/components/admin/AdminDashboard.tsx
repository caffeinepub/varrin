import { useGetAdminDashboard, useInitializeProductCatalog } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Loader2, Package, TrendingUp, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data: dashboard, isLoading } = useGetAdminDashboard();
  const initCatalog = useInitializeProductCatalog();

  const handleInitCatalog = async () => {
    try {
      await initCatalog.mutateAsync();
      toast.success('Product catalog initialized');
    } catch (error) {
      toast.error('Failed to initialize catalog');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const deliveryRate = dashboard?.todayOrders.length
    ? (dashboard.deliveredOrders.length / dashboard.todayOrders.length) * 100
    : 0;
  const cancelRate = dashboard?.todayOrders.length
    ? (dashboard.cancelledOrders.length / dashboard.todayOrders.length) * 100
    : 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage your water distribution business</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleInitCatalog} variant="outline" disabled={initCatalog.isPending}>
            Initialize Catalog
          </Button>
          <Button onClick={() => navigate({ to: '/admin/inventory' })} className="bg-varrin-blue hover:bg-varrin-blue/90">
            Manage Inventory
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardDescription>Today's Orders</CardDescription>
            <CardTitle className="text-3xl text-varrin-blue">{dashboard?.todayOrders.length || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Package className="h-4 w-4" />
              <span>Total orders</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Delivered</CardDescription>
            <CardTitle className="text-3xl text-green-600">{deliveryRate.toFixed(1)}%</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle className="h-4 w-4" />
              <span>{dashboard?.deliveredOrders.length || 0} orders</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Cancelled</CardDescription>
            <CardTitle className="text-3xl text-destructive">{cancelRate.toFixed(1)}%</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <XCircle className="h-4 w-4" />
              <span>{dashboard?.cancelledOrders.length || 0} orders</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Monthly Revenue</CardDescription>
            <CardTitle className="text-3xl text-varrin-yellow">₹{dashboard?.totalRevenue.toFixed(2) || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              <span>This month</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Inventory Health</CardTitle>
            <CardDescription>Current stock levels</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Bottle Stock</span>
              <span className="text-2xl font-bold text-varrin-blue">{dashboard?.bottleStock.toString() || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Can Stock</span>
              <span className="text-2xl font-bold text-varrin-yellow">{dashboard?.canStock.toString() || 0}</span>
            </div>
            {(Number(dashboard?.bottleStock || 0) < 100 || Number(dashboard?.canStock || 0) < 50) && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                <AlertCircle className="h-4 w-4" />
                <span>Low stock alert! Please add production.</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Products</CardTitle>
            <CardDescription>Best selling items</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {dashboard?.topProducts.slice(0, 5).map((product) => (
                <div key={product.id.toString()} className="flex justify-between items-center">
                  <span className="text-sm font-medium">{product.name}</span>
                  <span className="text-sm text-muted-foreground">₹{product.price}</span>
                </div>
              ))}
              {(!dashboard?.topProducts || dashboard.topProducts.length === 0) && (
                <p className="text-sm text-muted-foreground">No sales data yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
