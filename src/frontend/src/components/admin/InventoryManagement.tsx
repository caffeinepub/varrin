import { useState } from 'react';
import { useGetInventory, useAddDailyProduction } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Loader2, Package, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function InventoryManagement() {
  const { data: inventory, isLoading } = useGetInventory();
  const addProduction = useAddDailyProduction();
  const [bottles, setBottles] = useState('');
  const [cans, setCans] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const bottleCount = parseInt(bottles);
    const canCount = parseInt(cans);

    if (isNaN(bottleCount) || isNaN(canCount) || bottleCount < 0 || canCount < 0) {
      toast.error('Please enter valid quantities');
      return;
    }

    try {
      await addProduction.mutateAsync({
        bottles: BigInt(bottleCount),
        cans: BigInt(canCount),
      });
      toast.success('Production added successfully');
      setBottles('');
      setCans('');
    } catch (error) {
      toast.error('Failed to add production');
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

  const lowBottleStock = Number(inventory?.bottleStock || 0) < 100;
  const lowCanStock = Number(inventory?.canStock || 0) < 50;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Inventory Management</h1>
        <p className="text-muted-foreground">Manage production and stock levels</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Current Inventory</CardTitle>
            <CardDescription>Real-time stock levels</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="aspect-video bg-gradient-to-br from-varrin-blue/10 to-varrin-yellow/10 rounded-lg overflow-hidden">
              <img
                src="/assets/generated/warehouse-inventory.dim_1200x600.png"
                alt="Warehouse"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-4">
              <div className={`p-4 rounded-lg ${lowBottleStock ? 'bg-destructive/10' : 'bg-muted/50'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Bottle Stock</span>
                  {lowBottleStock && <AlertCircle className="h-4 w-4 text-destructive" />}
                </div>
                <p className="text-3xl font-bold text-varrin-blue">{inventory?.bottleStock.toString() || 0}</p>
                {lowBottleStock && (
                  <p className="text-xs text-destructive mt-1">Low stock - Add production</p>
                )}
              </div>

              <div className={`p-4 rounded-lg ${lowCanStock ? 'bg-destructive/10' : 'bg-muted/50'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Can Stock (20L)</span>
                  {lowCanStock && <AlertCircle className="h-4 w-4 text-destructive" />}
                </div>
                <p className="text-3xl font-bold text-varrin-yellow">{inventory?.canStock.toString() || 0}</p>
                {lowCanStock && (
                  <p className="text-xs text-destructive mt-1">Low stock - Add production</p>
                )}
              </div>

              <div className="p-4 rounded-lg bg-muted/50">
                <span className="text-sm font-medium">Daily Production</span>
                <p className="text-3xl font-bold text-foreground">{inventory?.dailyProduction.toString() || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Add Daily Production</CardTitle>
            <CardDescription>Update inventory with new production</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bottles">Bottles Produced</Label>
                <Input
                  id="bottles"
                  type="number"
                  min="0"
                  placeholder="Enter bottle count"
                  value={bottles}
                  onChange={(e) => setBottles(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Includes 1L, 500ml, and 250ml bottles
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cans">Cans Produced (20L)</Label>
                <Input
                  id="cans"
                  type="number"
                  min="0"
                  placeholder="Enter can count"
                  value={cans}
                  onChange={(e) => setCans(e.target.value)}
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={addProduction.isPending}
                className="w-full bg-varrin-blue hover:bg-varrin-blue/90"
              >
                <Package className="h-4 w-4 mr-2" />
                {addProduction.isPending ? 'Adding...' : 'Add Production'}
              </Button>
            </form>

            <div className="mt-6 p-4 bg-varrin-yellow/10 rounded-lg">
              <h3 className="font-semibold text-sm mb-2">Automatic Updates</h3>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Inventory reduces automatically on each order</li>
                <li>• Low stock alerts when bottles &lt; 100 or cans &lt; 50</li>
                <li>• Daily production tracked for analytics</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
