import { useGetAdminDashboard } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { Loader2, AlertCircle } from 'lucide-react';

export default function PaymentLedger() {
  const { data: dashboard, isLoading } = useGetAdminDashboard();

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Group orders by retailer
  const retailerLedger = new Map<string, { totalSales: number; orderCount: number }>();
  
  dashboard?.todayOrders.forEach((order) => {
    const retailerId = order.retailerId.toString();
    const existing = retailerLedger.get(retailerId) || { totalSales: 0, orderCount: 0 };
    retailerLedger.set(retailerId, {
      totalSales: existing.totalSales + order.totalAmount,
      orderCount: existing.orderCount + 1,
    });
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Payment & Ledger</h1>
        <p className="text-muted-foreground">Track retailer payments and revenue</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardDescription>Total Revenue</CardDescription>
            <CardTitle className="text-3xl text-varrin-blue">₹{dashboard?.totalRevenue.toFixed(2) || 0}</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Active Retailers</CardDescription>
            <CardTitle className="text-3xl text-varrin-yellow">{retailerLedger.size}</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Pending Payments</CardDescription>
            <CardTitle className="text-3xl text-destructive">₹0.00</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Retailer Ledger</CardTitle>
          <CardDescription>Sales and payment tracking by retailer</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Retailer ID</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Total Sales</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>Pending</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from(retailerLedger.entries()).map(([retailerId, data]) => (
                <TableRow key={retailerId}>
                  <TableCell className="font-mono text-xs">{retailerId.slice(0, 8)}...</TableCell>
                  <TableCell>{data.orderCount}</TableCell>
                  <TableCell className="font-semibold">₹{data.totalSales.toFixed(2)}</TableCell>
                  <TableCell className="text-green-600">₹{data.totalSales.toFixed(2)}</TableCell>
                  <TableCell>₹0.00</TableCell>
                  <TableCell>
                    <Badge variant="default">Active</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {retailerLedger.size === 0 && (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No retailer data available</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
